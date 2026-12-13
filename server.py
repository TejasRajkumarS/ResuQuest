"""Static server for the built React app (dist/).

Usage:
    npm run build
    python server.py            # http://localhost:8000
    python server.py 3000       # custom port

Serves the Vite production build with SPA fallback to index.html.
Standard library only — no dependencies.
"""

import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"


class SPAHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST), **kwargs)

    def do_GET(self):
        # SPA fallback: unknown paths without a file extension serve index.html
        url_path = self.path.split("?")[0]
        target = DIST / url_path.lstrip("/")
        if not target.exists() and not Path(url_path).suffix:
            self.path = "/index.html"
        super().do_GET()


def main():
    if not (DIST / "index.html").exists():
        print("dist/index.html not found. Run `npm run build` first.")
        sys.exit(1)
    port = int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get("PORT", "8000"))
    server = ThreadingHTTPServer(("0.0.0.0", port), SPAHandler)
    print(f"Serving ResuQuest (React build) at http://localhost:{port}/")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
