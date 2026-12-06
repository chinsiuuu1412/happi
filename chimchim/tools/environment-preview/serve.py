"""Serve the environment preview and its approved inputs over loopback."""
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ASSETS = ROOT / "assets" / "working" / "spike-01"
ROUTES = {
    "/": (HERE / "index.html", "text/html; charset=utf-8"),
    "/preview.js": (HERE / "preview.js", "text/javascript; charset=utf-8"),
    "/assets/s01.png": (ASSETS / "s01-char-01-base-working-v01.png", "image/png"),
    "/assets/s04.png": (ASSETS / "s04-mon-01-base-working-v01.png", "image/png"),
    "/assets/dormitory.png": (ASSETS / "s05-env-01-dormitory-working-v01.png", "image/png"),
    "/assets/vinuni.png": (ASSETS / "s06-env-02-vinuni-working-v01.png", "image/png"),
}


def local_read(path):
    resolved = path.resolve(strict=True)
    if not resolved.is_relative_to(ROOT):
        raise ValueError("Asset outside chimchim")
    return resolved.read_bytes()


def main():
    routes = {url: (local_read(path), mime) for url, (path, mime) in ROUTES.items()}
    source = local_read(ROOT / "spikes/spike-03-animation-renderer/script.js").decode("utf-8-sig")
    mount = 'if (typeof document !== "undefined") mount();'
    if source.count(mount) != 1:
        raise ValueError("Unexpected renderer entry point")
    module = source.replace(mount, "export { createRenderLoop, defaultActors, drawGuides, paintScene, readPng };")
    routes["/renderer.js"] = (module.encode(), "text/javascript; charset=utf-8")

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            asset = routes.get(self.path)
            if asset is None:
                self.send_error(404)
                return
            data, mime = asset
            self.send_response(200)
            self.send_header("Content-Type", mime)
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.end_headers()
            self.wfile.write(data)

    with ThreadingHTTPServer(("127.0.0.1", 8067), Handler) as server:
        print("Environment preview: http://127.0.0.1:8067/", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    main()
