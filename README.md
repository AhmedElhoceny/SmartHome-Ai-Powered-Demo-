# SmartHome 3D — AI-Powered Interactive Floor Plan

A browser-based 3D smart home simulator powered by **Google Gemini AI**. The AI monitors live sensor data every minute, executes automated actions (AC, lights), and responds to natural-language commands via a built-in chatbot.

---

## Features

- **3D Floor Plan** — Interactive Three.js scene (rotate, pan, zoom) with Bathroom & Shower, Open Kitchen, Dining, and Living zones
- **Live Sensors** — Simulated temperature, humidity, and occupancy per zone, updated every 2 seconds
- **Temperature Heatmap** — Floor overlay that shifts blue → red with temperature
- **Ceiling Lights** — 8 individually switchable fixtures
- **Air Conditioning** — Wall-mounted split unit in the Living room with animated airflow particles
- **Data Logger** — Background job records sensor snapshots to `smarthome-data.jsonl` every minute
- **Gemini AI Agent** — Analyses each log record, executes tools (ac\_power, ac\_temperature, light\_power), and updates the 3D scene automatically
- **AI Advisor** — Side panel card shows latest AI analysis and actions taken
- **Smart Assistant** — Chatbot panel: type commands in plain English, Gemini responds and executes
- **Status Report** — On-demand report summarising zone comfort, actions taken, and occupancy

---

## Project Structure

```
SmartHome/
├── index.html          # App shell + import map
├── server.py           # Dev server (static files + REST API)
├── ai_agent.py         # Gemini AI agent (file watcher + chatbot)
├── smarthome-data.jsonl  # Auto-generated sensor log
├── css/
│   └── styles.css
└── js/
    ├── main.js         # App entry — scene, camera, action polling
    ├── config.js       # Camera / renderer / grid constants
    ├── layout.js       # Single source of truth: room geometry, zones, lights
    ├── room.js         # Wall, door, window, balcony builder
    ├── furniture.js    # Kitchen, dining, living furniture
    ├── ac.js           # AC unit 3D model + animation
    ├── lights.js       # Ceiling fixtures + PointLights
    ├── sensors.js      # Sensor simulation (ticks every 2 s)
    ├── zones.js        # Clickable floor overlays + heatmap
    ├── people.js       # Capsule figures per zone
    ├── collector.js    # Background 1-min JSONL logger
    └── ui.js           # Control panel (zones, AC, lights, logger, advisor, chat)
```

---

## Quick Start

### Option A: Run with Docker Compose (Recommended)

1. **Configure API key**: Copy `.env.example` to `.env` (or set `GOOGLE_API_KEY` in your environment):
   ```bash
   cp .env.example .env
   # Edit .env and insert your Gemini API key
   ```
2. **Start the solution**:
   ```bash
   docker compose up --build
   ```
   This automatically builds the image, starts the `server` on **http://localhost:5500**, verifies its health, and starts the `ai-agent` connected to the server.
3. **Open the browser**:
   Navigate to **http://localhost:5500** and click **Start Logging** in the Data Logger card.

To stop the services:
```bash
docker compose down
```

---

### Option B: Run with Local Python

#### 1. Prerequisites

- Python 3.9+
- A Google Gemini API key — free at **https://aistudio.google.com/app/apikey**

#### 2. Install Python dependencies

```powershell
pip install -r requirements.txt
```

#### 3. Start the server

```powershell
python server.py
```

Server runs on **http://localhost:5500**

#### 4. Start the AI agent

Open a second terminal, set your API key, then run:

```powershell
$env:GOOGLE_API_KEY = "AIza_your_key_here"
$env:PYTHONWARNINGS = "ignore"
python -u ai_agent.py
```

Expected banner:
```
============================================================
  SmartHome AI Agent  |  Gemini / gemini-3.6-flash
============================================================
  File  : ...\smarthome-data.jsonl
  Tools : ac_power, ac_temperature, light_power
  Poll  : every 3 s
```

#### 5. Open the browser

Navigate to **http://localhost:5500**, click **Start Logging** in the Data Logger card.

---

## How It Works

```
Browser (3D Scene)
    │  every 60 s: POST /api/log  ──────────────────┐
    │                                               ▼
    │                                     smarthome-data.jsonl
    │                                               │
    │                              ai_agent.py watches file
    │                                               │
    │                              Gemini analyses snapshot
    │                                               │
    │              ┌──────────────── POST /api/action (ac, lights)
    │              │                POST /api/recommendations (advisor)
    │              │                POST /api/report  (report button)
    │              │                POST /api/chat/response (chatbot)
    │              ▼
    │   Browser polls GET /api/actions  (every 3 s)
    └── _applyAction() → updates 3D scene + panel UI
```

---

## REST API

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/log` | Browser → server: append sensor snapshot to JSONL |
| `POST` | `/api/action` | Agent → server: queue an AC/light action |
| `GET`  | `/api/actions` | Browser → server: consume and clear action queue |
| `POST` | `/api/recommendations` | Agent → server: update AI Advisor card |
| `GET`  | `/api/recommendations` | Browser → server: poll for latest analysis |
| `POST` | `/api/report` | Agent → server: store prose report |
| `GET`  | `/api/report` | Browser → server: fetch report for the button |
| `POST` | `/api/chat` | Browser → server: send a user chat message |
| `GET`  | `/api/chat` | Browser → server: fetch conversation history |
| `GET`  | `/api/chat/pending` | Agent → server: pick up next unprocessed message |
| `POST` | `/api/chat/response` | Agent → server: post AI reply |
| `GET`  | `/api/ping` | Browser → server: version check (triggers auto-reload on restart) |

---

## AI Tools

The agent has three LangChain `@tool` functions:

| Tool | Parameters | Effect |
|------|-----------|--------|
| `ac_power` | `zone_id`, `turn_on` | Turn AC on or off |
| `ac_temperature` | `zone_id`, `target_celsius` | Set AC setpoint (16–30 °C) |
| `light_power` | `fixture_id`, `turn_on` | Toggle any of the 8 ceiling fixtures |

A **safety net** also fires instantly (before the LLM responds) to guarantee the AC always turns on when temperature > 26 °C with occupants present.

---

## Chatbot Commands (examples)

Type in the **Smart Assistant** card in the browser panel:

- *"Turn off all the lights"*
- *"Set AC to 20 degrees"*
- *"Turn on the kitchen light"*
- *"What's the temperature in the living room?"*
- *"Turn off the AC, it's too cold"*

---

## JSONL Log Format

Each line in `smarthome-data.jsonl`:

```json
{
  "ts": "2026-08-22T18:00:00.000Z",
  "zones": [
    { "id": "bathroom", "name": "Bathroom", "temp": 24.0, "humidity": 60, "people": 0, "light": true },
    { "id": "kitchen",  "name": "Kitchen",  "temp": 26.5, "humidity": 52, "people": 1, "light": true },
    { "id": "dining",   "name": "Dining",   "temp": 25.5, "humidity": 48, "people": 2, "light": true },
    { "id": "living",   "name": "Living",   "temp": 24.5, "humidity": 45, "people": 2, "light": true,
      "ac": { "on": true, "target": 22 } }
  ],
  "fixtures": [
    { "id": "bathroom", "label": "Bathroom", "on": true },
    { "id": "shower", "label": "Shower Stall", "on": true },
    { "id": "kitchen", "label": "Kitchen Counter", "on": true },
    { "id": "kitchen-island", "label": "Kitchen Island", "on": true },
    { "id": "dining", "label": "Dining Table", "on": true },
    { "id": "hallway", "label": "Entrance Hall", "on": true },
    { "id": "living", "label": "Living Seating", "on": true },
    { "id": "living-tv", "label": "TV Accent", "on": true }
  ]
}
```

---

## Room Layout

```
                  North (-Z)
       ┌──────────────────────┐
 [Win] │   Toilet   │ Shower  │  ← Bathroom & Shower Stall (Green)
       ├────────────┴─────────┤
 [Win] │   Open Kitchen       │  ← Counter + Island / Breakfast Bar
       ├──────────────────────┤  [Main Door] (Swinging inward on East wall)
 [Win] │   Dining Area        │  ← Red Table with 4 Chairs
       ├──────────────────────┤
 [Win] │   Living Area        │  [TV Unit & AC] (Purple console, East wall)
       │ (Orange Corner Sofa) │
       └──────────┬───────────┘
               [Balcony Door]
                  South (+Z)
```

- **6.8 m × 14.6 m × 3 m** room, centered on origin
- Bathroom & Shower (North): toilet, vanity & mirror, green shower stall, toilet window
- Open Kitchen (Upper-Mid): back counter, 4 burners, sink, refrigerator, island bar, kitchen window
- Dining (Mid): red table with 4 chairs, dining window, main entrance door on East wall
- Living (South): orange L-shaped corner sofa, coffee table, purple TV console, wall-mounted TV, AC unit, living window
- Balcony: sliding glass door on South wall leading to outdoor balcony with glass railings

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `GOOGLE_API_KEY` | *(required)* | Gemini API key |
| `GEMINI_MODEL` | `gemini-3.6-flash` | Override the Gemini model |
| `SERVER_URL` | `http://localhost:5500` | URL of the backend server used by `ai_agent.py` (`http://server:5500` in Docker Compose) |
| `PORT` | `5500` | Port for `server.py` to listen on |
| `LOG_FILE` | `smarthome-data.jsonl` | Path to sensor JSONL log file for `server.py` |
| `JSONL_FILE` | `smarthome-data.jsonl` | Path to sensor JSONL log file for `ai_agent.py` |
| `POLL_SEC` | `3` | Polling interval in seconds for `ai_agent.py` |

---

## Notes

- The server auto-reloads the browser when it restarts (via `/api/ping` polling)
- `server.py` is multi-threaded to handle simultaneous browser + agent requests
- All JS files are served with `Cache-Control: no-cache` to prevent stale module issues
- The agent's `smarthome-data.jsonl` grows indefinitely — clear it manually if needed
