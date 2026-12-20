"""Le studio des voix : sert la page d'enregistrement et range les prises dans sons/prises/. Accessible seulement depuis cet ordinateur."""
import json, re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

PORT, ICI = 8770, Path(__file__).resolve().parent
PRISES = ICI.parent / "sons" / "prises"
HOTES = {f"localhost:{PORT}", f"127.0.0.1:{PORT}"}
NOM = re.compile(r"/prises/([a-z0-9-]{1,40}\.(?:brut|voix))\.wav")

class Studio(BaseHTTPRequestHandler):
    def repondre(self, code, corps=b"", genre="text/plain; charset=utf-8"):
        self.send_response(code); self.send_header("Content-Type", genre); self.send_header("Content-Length", str(len(corps)))
        self.send_header("Cache-Control", "no-store"); self.end_headers(); self.wfile.write(corps)
    def permis(self):
        o = self.headers.get("Origin")
        return self.headers.get("Host") in HOTES and (o is None or urlparse(o).netloc in HOTES)
    def do_GET(self):
        if not self.permis(): return self.repondre(403)
        chemin = urlparse(self.path).path; m = NOM.fullmatch(chemin)
        if chemin == "/": return self.repondre(200, (ICI / "index.html").read_bytes(), "text/html; charset=utf-8")
        if chemin == "/prises": return self.repondre(200, json.dumps(sorted(f.stem for f in PRISES.glob("*.wav"))).encode(), "application/json")
        if m and (f := PRISES / f"{m[1]}.wav").is_file(): return self.repondre(200, f.read_bytes(), "audio/wav")
        a = re.fullmatch(r"/actuelles/([a-z-]{1,40})\.wav", chemin)          # les voix déjà dans le jeu, pour comparer
        if a and (f := ICI.parent / "sons" / f"{a[1]}.wav").is_file(): return self.repondre(200, f.read_bytes(), "audio/wav")
        self.repondre(404)
    def do_PUT(self):
        m, n = NOM.fullmatch(urlparse(self.path).path), int(self.headers.get("Content-Length") or 0)
        if not self.permis() or not m: return self.repondre(403)
        if not 44 < n < 12_000_000: return self.repondre(413)
        d = self.rfile.read(n)
        if d[:4] != b"RIFF": return self.repondre(400)
        PRISES.mkdir(parents=True, exist_ok=True); (PRISES / f"{m[1]}.wav").write_bytes(d); self.repondre(200, b"ok")
    def log_message(self, *a): pass

if __name__ == "__main__":
    print(f"Studio ouvert : http://localhost:{PORT}", flush=True)
    ThreadingHTTPServer(("127.0.0.1", PORT), Studio).serve_forever()
