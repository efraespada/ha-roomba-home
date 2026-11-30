"""Serve only the synthetic UI fixture and public frontend assets on loopback."""

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FRONTEND = ROOT / "custom_components/roomba_home/frontend"


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        route = self.path.split("?", 1)[0]
        if route == "/":
            path = ROOT / "tests/frontend/browser-fixture.html"
        elif route == "/fixture.js":
            path = ROOT / "tests/frontend/browser-fixture.js"
        elif route.startswith("/frontend/"):
            path = (FRONTEND / route.removeprefix("/frontend/")).resolve()
            if not path.is_relative_to(FRONTEND) or path.suffix not in {".js", ".json"}:
                self.send_error(404)
                return
        else:
            self.send_error(404)
            return
        if not path.is_file():
            self.send_error(404)
            return
        content = path.read_bytes()
        self.send_response(200)
        self.send_header(
            "Content-Type",
            {".js": "text/javascript", ".json": "application/json"}.get(path.suffix, "text/html"),
        )
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(content)


if __name__ == "__main__":
    print("Synthetic UI fixture: http://127.0.0.1:8766", flush=True)
    ThreadingHTTPServer(("127.0.0.1", 8766), Handler).serve_forever()
