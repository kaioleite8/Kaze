"""Local preview; no network exposure beyond this computer."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from functools import partial
ROOT = Path(__file__).resolve().parents[1] / 'src'
class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.split('?')[0] == '/js/config.local.js' and not (ROOT / 'js/config.local.js').exists():
            self.send_response(200)
            self.send_header('Content-Type', 'application/javascript')
            self.end_headers()
            self.wfile.write(b'window.LAUNCHER_LOCAL = {};')
        else:
            super().do_GET()
print('Kaze: http://127.0.0.1:8080', flush=True)
ThreadingHTTPServer(('127.0.0.1', 8080), partial(Handler, directory=str(ROOT))).serve_forever()
