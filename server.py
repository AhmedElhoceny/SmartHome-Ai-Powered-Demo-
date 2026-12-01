"""SmartHome 3D dev server.

Serves static files on port 5500 and accepts POST /api/log to append
each JSON record as a line to smarthome-data.jsonl in this directory.
"""

import json
import os
import sys
import time as _time
import urllib.parse
from http.server import HTTPServer, SimpleHTTPRequestHandler
from socketserver import ThreadingMixIn

if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

# Unique token that changes on every server restart — browser reloads when it detects a change.
_START_TOKEN = str(int(_time.time()))

PORT     = int(os.environ.get("PORT", 5500))
LOG_FILE = os.environ.get("LOG_FILE", os.path.join(os.path.dirname(os.path.abspath(__file__)), "smarthome-data.jsonl"))

# Latest AI recommendations stored in memory (replaced on each agent POST).
_latest_recommendations = None
# Pending actions for the browser to consume and clear.
_action_queue = []
# Latest prose report from the agent.
_report       = {}
# Chat conversation history and pending user message.
_chat_messages = []   # [{role, content, ts}]
_chat_pending  = []   # at most one pending user message


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        # Prevent browser caching of JS/CSS so code changes are always picked up.
        if any(self.path.endswith(ext) for ext in ('.js', '.css', '.html')):
            self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
            self.send_header("Pragma", "no-cache")
            self.send_header("Expires", "0")
        super().end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        clean_path = parsed.path
        query = urllib.parse.parse_qs(parsed.query)

        if clean_path == "/api/recommendations":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(json.dumps(_latest_recommendations or {}).encode())

        elif clean_path == "/api/actions":
            # Return the queue then clear it so actions are applied once.
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(json.dumps(_action_queue[:]).encode())
            _action_queue.clear()

        elif clean_path == "/api/report":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(json.dumps(_report or {}).encode())

        elif clean_path == "/api/ping":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(json.dumps({"v": _START_TOKEN}).encode())

        elif clean_path == "/api/chat":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(json.dumps({"messages": _chat_messages}).encode())

        elif clean_path == "/api/chat/pending":
            # Agent polls this to get the next unprocessed user message.
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            msg = _chat_pending.pop(0) if _chat_pending else None
            self.wfile.write(json.dumps({"message": msg}).encode())

        elif clean_path in ("/api/log", "/api/data", "/api/log-data"):
            # Return all logged records from smarthome-data.jsonl (and data/ directory if present)
            raw_mode = query.get("raw", ["false"])[0].lower() in ("true", "1") or query.get("format", [""])[0].lower() == "raw"
            download_mode = query.get("download", ["false"])[0].lower() in ("true", "1")

            records = []
            raw_lines = []
            base_dir = os.path.dirname(os.path.abspath(__file__))
            candidate_paths = [
                LOG_FILE,
                os.path.join(base_dir, "smarthome-data.jsonl"),
                os.path.join(base_dir, "data", "smarthome-data.jsonl"),
                os.path.join(base_dir, "data", "data.json"),
                os.path.join(base_dir, "data.json"),
            ]
            seen_files = set()
            found_paths = []
            for p in candidate_paths:
                norm = os.path.normpath(p)
                if norm not in seen_files and os.path.exists(norm):
                    seen_files.add(norm)
                    found_paths.append(norm)

            for p in found_paths:
                try:
                    with open(p, "r", encoding="utf-8") as fh:
                        for line in fh:
                            s = line.strip()
                            if not s:
                                continue
                            raw_lines.append(s)
                            try:
                                records.append(json.loads(s))
                            except Exception:
                                pass
                except Exception as exc:
                    print(f"  [WARN] Failed to read log file {p}: {exc}")

            if raw_mode:
                self.send_response(200)
                self.send_header("Content-Type", "text/plain; charset=utf-8")
                self.send_header("Access-Control-Allow-Origin", "*")
                if download_mode:
                    self.send_header("Content-Disposition", 'attachment; filename="smarthome-data.jsonl"')
                self.end_headers()
                self.wfile.write("\n".join(raw_lines).encode("utf-8"))
                return

            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Access-Control-Allow-Origin", "*")
            if download_mode:
                self.send_header("Content-Disposition", 'attachment; filename="smarthome-data.json"')
            self.end_headers()
            payload = {
                "success": True,
                "total": len(records),
                "files": [os.path.relpath(p, base_dir) for p in found_paths],
                "records": records
            }
            self.wfile.write(json.dumps(payload).encode("utf-8"))

        else:
            super().do_GET()

    def do_POST(self):
        global _latest_recommendations, _report
        parsed = urllib.parse.urlparse(self.path)
        clean_path = parsed.path

        if clean_path == "/api/chat":
            length = int(self.headers.get("Content-Length", 0))
            body   = self.rfile.read(length)
            try:
                data = json.loads(body)
                msg  = {"role": "user", "content": data.get("content", ""),
                        "ts": __import__('datetime').datetime.utcnow().isoformat() + "Z"}
                _chat_messages.append(msg)
                _chat_pending.append(msg["content"])
            except json.JSONDecodeError:
                pass
            self.send_response(204)
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            return

        if clean_path == "/api/chat/response":
            length = int(self.headers.get("Content-Length", 0))
            body   = self.rfile.read(length)
            try:
                data = json.loads(body)
                msg  = {"role": "assistant", "content": data.get("content", ""),
                        "ts": __import__('datetime').datetime.utcnow().isoformat() + "Z"}
                _chat_messages.append(msg)
            except json.JSONDecodeError:
                pass
            self.send_response(204)
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            return

        if clean_path == "/api/recommendations":
            length = int(self.headers.get("Content-Length", 0))
            body   = self.rfile.read(length)
            try:
                _latest_recommendations = json.loads(body)
            except json.JSONDecodeError:
                pass
            self.send_response(204)
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            return

        if clean_path == "/api/action":
            length = int(self.headers.get("Content-Length", 0))
            body   = self.rfile.read(length)
            try:
                _action_queue.append(json.loads(body))
            except json.JSONDecodeError:
                pass
            self.send_response(204)
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            return

        if clean_path == "/api/report":
            length = int(self.headers.get("Content-Length", 0))
            body   = self.rfile.read(length)
            try:
                _report = json.loads(body)
            except json.JSONDecodeError:
                pass
            self.send_response(204)
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            return

        if clean_path != "/api/log":
            self.send_response(404)
            self.end_headers()
            return

        length = int(self.headers.get("Content-Length", 0))
        body   = self.rfile.read(length)

        try:
            json.loads(body)  # validate before writing
        except json.JSONDecodeError as exc:
            self.send_response(400)
            self.end_headers()
            self.wfile.write(str(exc).encode())
            return

        with open(LOG_FILE, "ab") as fh:
            fh.write(body)
            if not body.endswith(b"\n"):
                fh.write(b"\n")

        self.send_response(204)
        # Allow the browser app served from the same origin to POST freely.
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()

    def do_OPTIONS(self):
        # Pre-flight for any browser that sends CORS preflight.
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def log_message(self, fmt, *args):
        # Suppress noisy 200/304 static-file hits; keep errors visible.
        if args and str(args[1]) not in ("200", "304"):
            super().log_message(fmt, *args)


if __name__ == "__main__":
    os.chdir(os.path.dirname(os.path.abspath(__file__)))

    class ThreadedHTTPServer(ThreadingMixIn, HTTPServer):
        """Handle each request in its own thread to prevent blocking."""
        daemon_threads = True

    print(f"SmartHome 3D  ->  http://localhost:{PORT}")
    print(f"Log file      ->  {LOG_FILE}")
    ThreadedHTTPServer(("", PORT), Handler).serve_forever()
