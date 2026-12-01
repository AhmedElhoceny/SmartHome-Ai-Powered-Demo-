"""
SmartHome AI Agent — Google Gemini + LangChain @tool

Watches smarthome-data.jsonl. Each new record is sent to Gemini for analysis.
Tools execute AC and light changes directly in the 3D browser app.

Requires: GOOGLE_API_KEY  (put it in a .env file next to this script, or set
it as an env var). Free key from https://aistudio.google.com

Usage:
  echo GOOGLE_API_KEY=AIza... > .env
  python ai_agent.py
"""

import json
import os
import sys
import time
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from dotenv import load_dotenv
from langchain_core.tools import tool
from langchain_core.messages import HumanMessage, SystemMessage

sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)

# Load GOOGLE_API_KEY (and any other settings) from a .env file if present.
load_dotenv(Path(__file__).parent / ".env")

# ── Config ─────────────────────────────────────────────────────────────────────
JSONL_FILE = Path(os.environ.get("JSONL_FILE", Path(__file__).parent / "smarthome-data.jsonl"))
SERVER_URL = os.environ.get("SERVER_URL", "http://localhost:5500").rstrip("/")
POLL_SEC   = int(os.environ.get("POLL_SEC", 3))

# ── Server helper ──────────────────────────────────────────────────────────────
def _post(path: str, payload: dict):
    data = json.dumps(payload).encode()
    req  = urllib.request.Request(
        f"{SERVER_URL}{path}", data=data,
        headers={"Content-Type": "application/json"}, method="POST",
    )
    try:
        urllib.request.urlopen(req, timeout=4)
    except Exception as exc:
        print(f"  [WARN] POST {path}: {exc}")

# ── LangChain tools ─────────────────────────────────────────────────────────────
@tool
def ac_power(zone_id: str, turn_on: bool) -> str:
    """Turn the air conditioning in a zone ON or OFF.
    zone_id: 'living' (only zone with AC). turn_on: True=ON, False=OFF."""
    _post("/api/action", {"type": "ac_power", "zone": zone_id, "on": turn_on})
    return f"AC '{zone_id}' {'ON' if turn_on else 'OFF'}."

@tool
def ac_temperature(zone_id: str, target_celsius: int) -> str:
    """Set the AC target temperature (16-30 C).
    zone_id: 'living'. target_celsius: desired setpoint."""
    t = max(16, min(30, int(target_celsius)))
    _post("/api/action", {"type": "ac_temperature", "zone": zone_id, "target": t})
    return f"AC '{zone_id}' setpoint -> {t} C."

@tool
def light_power(fixture_id: str, turn_on: bool) -> str:
    """Turn a ceiling fixture ON or OFF.
    fixture_id: bathroom | shower | kitchen | kitchen-island | dining | hallway | living | living-tv."""
    _post("/api/action", {"type": "light_power", "fixture": fixture_id, "on": turn_on})
    return f"Light '{fixture_id}' {'ON' if turn_on else 'OFF'}."

TOOLS         = [ac_power, ac_temperature, light_power]
TOOLS_BY_NAME = {t.name: t for t in TOOLS}

# ── Gemini LLM ─────────────────────────────────────────────────────────────────
from langchain_google_genai import ChatGoogleGenerativeAI

_key = os.environ.get("GOOGLE_API_KEY", "")
MODEL = os.environ.get("GEMINI_MODEL", "gemini-3.6-flash")

if _key:
    llm = ChatGoogleGenerativeAI(model=MODEL, temperature=0, google_api_key=_key)
    llm_with_tools = llm.bind_tools(TOOLS)
    print(f"  [AI] Connected to Gemini ({MODEL})")
else:
    llm = None
    llm_with_tools = None
    print("  [INFO] GOOGLE_API_KEY not set. Running in Automated BMS & Predictive AI Mode")
    print("         (Thermal Load Formula + Safety Net + Rule Engine fully active).")

# ── System prompt ──────────────────────────────────────────────────────────────
SYSTEM = """You are a smart home AI controller integrating IoT, BIM, and BMS.
Analyse the sensor snapshot using the thermal load equation and call the appropriate tools.

Thermal parameters:
- Sensible heat emission: Q_person = 120 W per person (~0.65 C temp rise per person).
- Total Heat Load = sum(people) * 120 W.
- Comfort targets: 22-24 C, 40-60 % humidity. Normal CO2: 400-800 ppm.

Rules (apply ALL that match):
  1. Occupancy Surge (Total people >= 5, e.g. 6 persons = 720W heat load):
     -> PREDICTIVE COOLING: ac_power(living, turn_on=True) + ac_temperature(living, 21)
        before temperature overshoots.
  2. AC OFF + people present + temp > 25.5 C -> ac_power(turn_on=True) + ac_temperature(22)
  3. Energy Optimization: when occupancy drops to <= 2 persons and temp <= 23.5 C:
     -> ac_temperature(living, 24) to save energy while maintaining comfort.
  4. AC ON + temp < target - 2 C -> ac_power(turn_on=False) [overcooling prevention]
  5. Zone empty (0 people) -> light_power(fixture, off)
  6. High CO2 (> 1000 ppm) -> report air quality warning and recommend ventilation.

After calling tools, describe any issue you cannot fix in plain text for the user."""

# ── Safety net (fires instantly before LLM responds) ──────────────────────────
def _safety_actions(record: dict) -> list:
    """Deterministic rules that guarantee critical actions regardless of LLM output,
    implementing the IoT + BIM + BMS + AI occupancy and thermal load equation:
    Heat Load = total_people * 120 W.
    """
    done = []
    zones = record.get("zones", [])
    total_people = sum(z.get("people", 0) for z in zones)
    heat_load_watts = total_people * 120

    living_zone = next((z for z in zones if z["id"] == "living"), None)
    living_ac = living_zone.get("ac") if living_zone else None

    # Rule 1: High Occupancy Surge (>= 5 people, e.g. 6 people = 720W heat load)
    # Predictive cooling: turn on AC-01 immediately and set to 21°C before temp overshoots.
    if total_people >= 5 and living_ac:
        if not living_ac.get("on"):
            r = ac_power.invoke({"zone_id": "living", "turn_on": True})
            done.append({"name": "ac_power", "args": {"zone_id": "living", "turn_on": True},
                         "result": f"Predictive Cooling: {total_people} persons ({heat_load_watts}W Heat Load) detected. AC-01 started."})
        if living_ac.get("target", 24) > 21:
            r = ac_temperature.invoke({"zone_id": "living", "target_celsius": 21})
            done.append({"name": "ac_temperature", "args": {"zone_id": "living", "target_celsius": 21},
                         "result": f"Thermal Load Adjustment: Setpoint -> 21°C for {heat_load_watts}W load."})

    # Rule 2: Normal cooling for any zone with people & temp > 25.5°C
    for z in zones:
        ac, zid = z.get("ac"), z["id"]
        if z.get("people", 0) > 0 and z.get("temp", 0) > 25.5 and ac and not ac.get("on"):
            r = ac_power.invoke({"zone_id": zid, "turn_on": True})
            done.append({"name": "ac_power", "args": {"zone_id": zid, "turn_on": True}, "result": r})
            if ac.get("target", 24) > 23:
                r = ac_temperature.invoke({"zone_id": zid, "target_celsius": 22})
                done.append({"name": "ac_temperature", "args": {"zone_id": zid, "target_celsius": 22}, "result": r})

        # Overcooling protection: if temp is well below target, turn off
        if ac and ac.get("on") and total_people < 4 and z.get("temp", 0) < ac.get("target", 22) - 1.5:
            r = ac_power.invoke({"zone_id": zid, "turn_on": False})
            done.append({"name": "ac_power", "args": {"zone_id": zid, "turn_on": False}, "result": r})

    # Rule 3: Energy optimization when occupants leave (drop to <= 2 persons)
    if total_people <= 2 and living_ac and living_ac.get("on") and living_ac.get("target", 21) < 24:
        if living_zone and living_zone.get("temp", 24) <= 23.5:
            r = ac_temperature.invoke({"zone_id": "living", "target_celsius": 24})
            done.append({"name": "ac_temperature", "args": {"zone_id": "living", "target_celsius": 24},
                         "result": f"Energy Optimization: Occupancy dropped to {total_people} persons. Setpoint relaxed to 24°C."})

    # Rule 4: Lighting degradation health alert (fixture power <= 50%)
    for f in record.get("fixtures", []):
        if f.get("on") and f.get("level", 100) <= 50:
            done.append({
                "name": "light_power",
                "args": {"fixture_id": f.get("id")},
                "result": f"Lighting Health Alert: Fixture '{f.get('label')}' ({f.get('code', f.get('id'))}) power dropped to {f.get('level')}%. Recommend inspection/replacement."
            })

    return done

# ── Formatting helpers ─────────────────────────────────────────────────────────
def _fmt(record: dict) -> str:
    lines = []
    total_people = sum(z.get("people", 0) for z in record.get("zones", []))
    heat_watts = total_people * 120
    lines.append(f"  [Studio Overview] Total Occupancy: {total_people} | Thermal Load: {heat_watts} W")
    for z in record.get("zones", []):
        ac   = z.get("ac")
        co2  = z.get("co2", 420)
        line = (f"  {z['name']:<10}| {z['temp']:.1f} C | {z['humidity']:>2}% RH | "
                f"{z['people']} person(s) | CO2: {co2} ppm | lights {'ON' if z.get('light') else 'OFF'}")
        if ac:
            line += f" | AC {'ON' if ac['on'] else 'OFF'} -> {ac['target']} C"
        lines.append(line)
    fixtures = record.get("fixtures", [])
    degraded = [f"{f.get('label')} ({f.get('level')}%)" for f in fixtures if f.get("on") and f.get("level", 100) <= 50]
    if degraded:
        lines.append(f"  [Lighting Alert] Degraded fixtures: {', '.join(degraded)}")
    return "\n".join(lines)

def _push_recommendations(record: dict, calls: list, user_text: str):
    actions = []
    for c in calls:
        n, a = c["name"], c["args"]
        if n == "ac_power":
            actions.append({"zone": a.get("zone_id", ""), "value": None,
                             "action": "turn_on_ac" if a.get("turn_on") else "turn_off_ac",
                             "reason": c["result"]})
        elif n == "ac_temperature":
            actions.append({"zone": a.get("zone_id", ""), "action": "set_ac_temp",
                             "value": a.get("target_celsius"), "reason": c["result"]})
        elif n == "light_power":
            actions.append({"zone": a.get("fixture_id", ""), "value": None,
                             "action": "turn_on_lights" if a.get("turn_on") else "turn_off_lights",
                             "reason": c["result"]})
    if user_text:
        actions.append({"zone": "manual", "action": "no_action",
                         "value": None, "reason": user_text[:150]})
    _post("/api/recommendations", {"ts": record.get("ts"), "model": MODEL, "actions": actions})

def _push_report(record: dict, calls: list, user_text: str):
    ts, zones = record.get("ts", ""), record.get("zones", [])
    lines = [f"SmartHome Report  --  {ts}", ""]
    for z in zones:
        ac      = z.get("ac")
        comfort = "OK" if 22 <= z["temp"] <= 24 else ("TOO WARM" if z["temp"] > 24 else "TOO COOL")
        line    = f"  {z['name']:<10} {z['temp']:.1f} C ({comfort}) | {z['humidity']}% RH | {z['people']} person(s)"
        if ac:
            line += f" | AC {'ON' if ac['on'] else 'OFF'} @ {ac['target']} C"
        lines.append(line)
    lines.append("")
    if calls:
        lines += [f"Actions ({len(calls)}):"] + [f"  * {c['result']}" for c in calls]
    else:
        lines.append("Actions: None required.")
    if user_text:
        lines += ["", f"Manual: {user_text}"]
    occupied = [z["name"] for z in zones if z["people"] > 0]
    empty    = [z["name"] for z in zones if z["people"] == 0]
    lines.append("")
    if occupied: lines.append(f"Occupied: {', '.join(occupied)}")
    if empty:    lines.append(f"Empty:    {', '.join(empty)}")
    _post("/api/report", {"ts": ts, "text": "\n".join(lines)})

# ── Core analysis ──────────────────────────────────────────────────────────────
def analyze(record: dict):
    ts = record.get("ts", datetime.now(timezone.utc).isoformat())

    # Step 1: instant safety rules — fire before LLM responds.
    forced  = _safety_actions(record)
    handled = {(c["name"],
                (c["args"].get("zone_id") or c["args"].get("fixture_id") or "").lower(),
                c["args"].get("turn_on"))
               for c in forced}
    for c in forced:
        print(f"  [RULE] {c['name']}({c['args']}) -> {c['result']}")

    # Step 2: LLM for additional intelligence (or rule-based fallback).
    llm_calls, user_text = [], ""
    if llm_with_tools:
        print(f"  Calling {MODEL} ...")
        try:
            response  = llm_with_tools.invoke([
                SystemMessage(content=SYSTEM),
                HumanMessage(content=f"Snapshot -- {ts}\n\n{_fmt(record)}"),
            ])
            content   = response.content
            user_text = ((" ".join(p if isinstance(p, str) else p.get("text", "") for p in content)
                          if isinstance(content, list) else content or "")).strip()
            for tc in (response.tool_calls or []):
                name, args = tc["name"], tc["args"]
                key = (name, (args.get("zone_id") or args.get("fixture_id") or "").lower(),
                       args.get("turn_on"))
                if name not in TOOLS_BY_NAME or key in handled:
                    continue
                result = TOOLS_BY_NAME[name].invoke(args)
                print(f"  [TOOL] {name}({args}) -> {result}")
                llm_calls.append({"name": name, "args": args, "result": result})
        except Exception as exc:
            print(f"  [ERR]  {exc}")
    else:
        # Automated BMS & Predictive AI mode (runs locally without cloud API key)
        total_p = sum(z.get("people", 0) for z in record.get("zones", []))
        watts   = total_p * 120
        if total_p >= 5:
            user_text = f"BMS Predictive AI: Surge occupancy ({total_p} occupants, {watts}W heat load). Predictive cooling active."
        elif forced:
            user_text = f"BMS Active: Executed {len(forced)} thermal and comfort actions."

    all_calls = forced + llm_calls
    if user_text:
        print(f"\n  [USER ORDER] {user_text}")

    _push_recommendations(record, all_calls, user_text)
    _push_report(record, all_calls, user_text)

    # Summary
    bar = "-" * 60
    print(f"\n{bar}")
    print(f"  {ts}")
    print(bar)
    for z in record.get("zones", []):
        ac   = z.get("ac")
        line = (f"  {z['name']:<10} {z['temp']:.1f} C | {z['humidity']}% RH | "
                f"{z['people']} person(s) | lights {'ON' if z.get('light') else 'OFF'}")
        if ac:
            line += f" | AC {'ON' if ac['on'] else 'OFF'} ({ac['target']} C)"
        print(line)
    print()
    if all_calls:
        print(f"  Actions ({len(all_calls)}):")
        for c in all_calls: print(f"    * {c['result']}")
    else:
        print("  No actions required.")
    if user_text:
        print(f"\n  User order: {user_text}")
    print(bar)

# ── Chat processing ────────────────────────────────────────────────────────────
CHAT_SYSTEM = """You are a smart home AI assistant with tools to control AC and lights.
The user sends direct commands. Execute their requests using tools.
Respond briefly and naturally — confirm what you did or explain limitations."""

def process_chat(msg: str, last_record: dict):
    context = _fmt(last_record) if last_record.get("zones") else "No sensor data yet."
    print(f"\n  [CHAT] User: {msg}")
    llm_calls, reply = [], ""
    if llm_with_tools:
        try:
            response = llm_with_tools.invoke([
                SystemMessage(content=CHAT_SYSTEM),
                HumanMessage(content=f"Current apartment:\n{context}\n\nUser: {msg}"),
            ])
            content = response.content
            reply   = ((" ".join(p if isinstance(p, str) else p.get("text", "") for p in content)
                        if isinstance(content, list) else content or "")).strip()
            for tc in (response.tool_calls or []):
                name, args = tc["name"], tc["args"]
                if name in TOOLS_BY_NAME:
                    result = TOOLS_BY_NAME[name].invoke(args)
                    print(f"  [CHAT TOOL] {name}({args}) -> {result}")
                    llm_calls.append(result)
        except Exception as exc:
            reply = f"Sorry, something went wrong: {exc}"
        if not reply and llm_calls:
            reply = "Done: " + "; ".join(llm_calls)
        elif not reply:
            reply = "I could not determine what to do. Please be more specific."
    else:
        m = msg.lower()
        if "ac" in m or "تكييف" in m:
            if "on" in m or "شغل" in m or "افتح" in m or "start" in m:
                r = ac_power.invoke({"zone_id": "living", "turn_on": True})
                reply = f"BMS Action: {r}"
            elif "off" in m or "اطفي" in m or "اقفل" in m or "stop" in m:
                r = ac_power.invoke({"zone_id": "living", "turn_on": False})
                reply = f"BMS Action: {r}"
            else:
                reply = "AC-01 control available. You can say 'turn on ac' or 'turn off ac'."
        else:
            reply = f"BMS received: '{msg}'. (Provide GOOGLE_API_KEY in .env for full Gemini conversational responses)."
    print(f"  [CHAT] Agent: {reply}")
    _post("/api/chat/response", {"content": reply})

# ── File watcher ───────────────────────────────────────────────────────────────
def watch():
    print("=" * 60)
    print(f"  SmartHome AI Agent  |  Gemini / {MODEL}")
    print("=" * 60)
    print(f"  File  : {JSONL_FILE}")
    print(f"  Tools : {', '.join(TOOLS_BY_NAME)}")
    print(f"  Poll  : every {POLL_SEC} s\n")

    last_pos    = JSONL_FILE.stat().st_size if JSONL_FILE.exists() else 0
    last_record = {}   # latest sensor snapshot for chat context

    while True:
        time.sleep(POLL_SEC)

        # ── Chat messages (check every poll cycle) ────────────────────────────
        try:
            res = urllib.request.urlopen(f"{SERVER_URL}/api/chat/pending", timeout=3)
            data = json.loads(res.read())
            if data.get("message"):
                process_chat(data["message"], last_record)
        except Exception:
            pass

        # ── JSONL sensor records ──────────────────────────────────────────────
        if not JSONL_FILE.exists():
            continue
        size = JSONL_FILE.stat().st_size
        if size <= last_pos:
            continue
        with open(JSONL_FILE, "r", encoding="utf-8") as fh:
            fh.seek(last_pos)
            chunk    = fh.read()
            last_pos = fh.tell()
        for raw in chunk.splitlines():
            raw = raw.strip()
            if not raw:
                continue
            try:
                record = json.loads(raw)
            except json.JSONDecodeError:
                continue
            last_record = record
            print(f"\n  [NEW] {record.get('ts', '?')}")
            try:
                analyze(record)
            except Exception as exc:
                print(f"  [ERR] {exc}")

if __name__ == "__main__":
    try:
        watch()
    except KeyboardInterrupt:
        print("\n  Agent stopped.")
