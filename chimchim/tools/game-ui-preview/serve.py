"""CHIMCHIM loopback preview. Serve only the explicitly listed resources."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from runpy import run_path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SPIKES = ROOT / "spikes"
OPENING = run_path(str(HERE.parent / "opening-transition-preview/serve.py"))
LIBRARIES = {
    "audio": "spike-05a-recording-feasibility/audio-controller.js",
    "recording": "spike-05a-recording-feasibility/recording-controller.js",
    "resources": "spike-05b-recording-lifecycle/resource-manager.js",
    "lifecycle": "spike-05b-recording-lifecycle/lifecycle-controller.js",
    "clock": "spike-05b-recording-lifecycle/game-adapter.js",
}
REGISTRY = ROOT / "assets/manifests/art-registry.json"
ART_REGISTRY = json.loads(REGISTRY.read_text(encoding="utf-8"))
ASSETS = ART_REGISTRY["assets"]
PRODUCTION = ROOT / "assets/production"
RUNTIME_ASSETS = {}
for asset in ASSETS.values():
    for key, mime in (("image", "image/png"), ("manifest", "application/json")):
        if key not in asset:
            continue
        url = asset[key]
        path = (ROOT / url.lstrip("/")).resolve(strict=True)
        if not url.startswith("/assets/production/") or not path.is_relative_to(PRODUCTION):
            raise ValueError("Art registry entry outside the production asset directory")
        RUNTIME_ASSETS[url] = (path, mime)

for path in ART_REGISTRY["audio"].values():
    resource = (ROOT / path).resolve()
    audio_root = PRODUCTION / "audio"
    if not resource.is_relative_to(audio_root):
        raise ValueError("Audio registry entry outside production audio")
    mime = {".mp3": "audio/mpeg", ".wav": "audio/wav"}[resource.suffix]
    RUNTIME_ASSETS["/" + path] = (resource, mime)

for name, mime in (
    ("noto-serif-regular.ttf", "font/ttf"),
    ("noto-serif-italic.ttf", "font/ttf"),
    ("OFL.txt", "text/plain; charset=utf-8"),
):
    RUNTIME_ASSETS[f"/assets/production/fonts/{name}"] = (PRODUCTION / "fonts" / name, mime)


def renderer_module():
    source = OPENING["renderer_module"]().decode("utf-8")
    allowed = [Path(asset["image"]).name for asset in ASSETS.values() if "manifest" in asset]
    old = '(manifest.image === "'
    if source.count(old) != 1:
        raise ValueError("Unexpected validator allowlist")
    extra = " || ".join(f"manifest.image === {json.dumps(name)}" for name in allowed)
    return source.replace(old, f'({extra} || manifest.image === "', 1).encode("utf-8")

ROUTES = {
    **RUNTIME_ASSETS,
    "/assets/art-registry.json": (REGISTRY, "application/json"),
    "/": (HERE / "index.html", "text/html; charset=utf-8"),
    "/ui.css": (HERE / "ui.css", "text/css; charset=utf-8"),
    **{f"/{name}.js": (HERE / f"{name}.js", "text/javascript; charset=utf-8")
       for name in ("ui", "preview-adapter", "vfx", "birthday-card", "battle-presentation", "game-audio")},
    **{f"/lib/{name}.js": (SPIKES / source, "text/javascript; charset=utf-8")
       for name, source in LIBRARIES.items()},
}


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/renderer.js":
            body, mime = renderer_module(), "text/javascript; charset=utf-8"
        elif self.path in ROUTES:
            source, mime = ROUTES[self.path]
            try:
                body = OPENING["local_read"](source)
            except FileNotFoundError:
                self.send_error(404)
                return
        else:
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", len(body))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy",
                         "default-src 'self'; style-src 'self' 'unsafe-inline'; "
                         "img-src 'self' blob:; media-src blob:; object-src 'none'; "
                         "base-uri 'none'; frame-ancestors 'none'; form-action 'self'")
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 8069), Handler) as server:
        print("CHIMCHIM art integration preview: http://127.0.0.1:8069/", flush=True)
        server.serve_forever()
