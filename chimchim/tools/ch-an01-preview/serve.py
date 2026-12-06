"""Serve the CH-AN01 review assets over loopback only."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORKING = ROOT / "assets" / "working"
ASSEMBLY = WORKING / "ch-an01" / "assembly"
STEM = "ch-an01-red-dress-selection-idle"
VERSIONS = ("v01", "v02")
RENDERER = ROOT / "spikes" / "spike-03-animation-renderer" / "script.js"
ROUTES = {
    "/": (HERE / "index.html", "text/html; charset=utf-8"),
    "/preview.js": (HERE / "preview.js", "text/javascript; charset=utf-8"),
    "/assets/s01.png": (WORKING / "spike-01" / "s01-char-01-base-working-v01.png", "image/png"),
    "/assets/dormitory.png": (WORKING / "spike-01" / "s05-env-01-dormitory-working-v01.png", "image/png"),
    **{
        f"/assets/ch-an01-{version}.{ext}": (ASSEMBLY / f"{STEM}-{version}.{ext}", mime)
        for version in VERSIONS
        for ext, mime in (("png", "image/png"), ("json", "application/json"))
    },
}


def local_read(path):
    resolved = path.resolve(strict=True)
    if not resolved.is_relative_to(ROOT):
        raise ValueError("Preview asset resolves outside the project")
    return resolved.read_bytes()


def renderer_module():
    source = local_read(RENDERER).decode("utf-8-sig")
    patterns = {
        "manifest.image === SHEET_NAME": "(" + " || ".join(
            f'manifest.image === "{STEM}-{version}.png"' for version in VERSIONS
        ) + ")",
        'if (typeof document !== "undefined") mount();': (
            "export { Playback, createRenderLoop, defaultActors, drawGuides, fixtureActor, "
            "frameAt, getResponse, paintScene, readPng, scanBounds, scenes, validateManifest };"
        ),
    }
    for match, replacement in patterns.items():
        if source.count(match) != 1:
            raise ValueError("SPIKE-03 integration point changed")
        source = source.replace(match, replacement, 1)
    return source.encode("utf-8")


def main():
    routes = {
        route: (local_read(path), mime) for route, (path, mime) in ROUTES.items()
    }
    routes["/renderer.js"] = (renderer_module(), "text/javascript; charset=utf-8")

    class PreviewHandler(BaseHTTPRequestHandler):
        def do_GET(self):
            if self.path not in routes:
                self.send_error(404)
                return
            body, mime = routes[self.path]
            self.send_response(200)
            self.send_header("Content-Type", mime)
            self.send_header("Content-Length", len(body))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.end_headers()
            self.wfile.write(body)

    with ThreadingHTTPServer(("127.0.0.1", 8061), PreviewHandler) as server:
        print("CH-AN01 preview: http://127.0.0.1:8061/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
