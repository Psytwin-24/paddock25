#!/usr/bin/env python3
"""paddock25 working site: optional local development server.

Serves the static site and accepts demo form submissions at
POST /api/preview-signup, appending them to preview-submissions.jsonl
next to this file. Standard library only.

Run:
    python3 server.py            # http://127.0.0.1:8000
    python3 server.py 8080       # custom port

This is a development aid, not a production receiving system. It has no
authentication, no rate limiting and no delivery. See README.md.
"""

import json
import os
import sys
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
STORE = os.path.join(ROOT, "preview-submissions.jsonl")
MAX_BODY = 8192


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_POST(self):
        if self.path.split("?")[0] != "/api/preview-signup":
            self.send_error(404, "Not found")
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0

        if length <= 0 or length > MAX_BODY:
            self._json(413, {"ok": False, "error": "Body missing or too large"})
            return

        raw = self.rfile.read(length)
        try:
            record = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            self._json(400, {"ok": False, "error": "Invalid JSON"})
            return

        if not isinstance(record, dict):
            self._json(400, {"ok": False, "error": "Invalid record"})
            return

        name = str(record.get("name", "")).strip()
        email = str(record.get("email", "")).strip()
        interest = str(record.get("interest", "")).strip()

        if len(name) < 2 or "@" not in email or not interest:
            self._json(422, {"ok": False, "error": "Required fields missing"})
            return

        stored = {
            "receivedAt": datetime.now(timezone.utc).isoformat(),
            "reference": str(record.get("reference", ""))[:24],
            "name": name[:80],
            "email": email[:160],
            "interest": interest[:80],
            "intent": str(record.get("intent", ""))[:80],
            "page": str(record.get("page", ""))[:80],
            "previewOnly": True,
        }

        try:
            with open(STORE, "a", encoding="utf-8") as fh:
                fh.write(json.dumps(stored, ensure_ascii=False) + "\n")
        except OSError as err:
            self._json(500, {"ok": False, "error": "Could not write: %s" % err})
            return

        self._json(200, {"ok": True, "reference": stored["reference"]})

    def _json(self, status, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        if self.path.endswith((".html", ".css", ".js")):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):
        sys.stderr.write("%s %s\n" % (self.address_string(), fmt % args))


def main():
    port = 8000
    if len(sys.argv) > 1:
        try:
            port = int(sys.argv[1])
        except ValueError:
            print("Port must be a number")
            return 1

    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print("paddock25 site: http://127.0.0.1:%d" % port)
    print("Submissions append to %s" % STORE)
    print("Press Control C to stop.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
    return 0


if __name__ == "__main__":
    sys.exit(main())