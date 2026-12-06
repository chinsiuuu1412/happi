"""Serve the three-costume Opening and transition preview over loopback."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORKING = ROOT / "assets" / "working"
RENDERER = ROOT / "spikes" / "spike-03-animation-renderer" / "script.js"
CLIPS = {
    "viet-duc-v01": WORKING / "ch-an01-viet-duc" / "assembly" / "ch-an01-viet-duc-selection-idle-v01",
    "taekwondo-v01": WORKING / "ch-an01-taekwondo" / "assembly" / "ch-an01-taekwondo-selection-idle-v01",
    "red-dress-v02": WORKING / "ch-an01" / "assembly" / "ch-an01-red-dress-selection-idle-v02",
}
ROUTES = {
    "/assets/opening.png": (HERE / "opening-background-v01.png", "image/png"),
    "/": (HERE / "index.html", "text/html; charset=utf-8"),
    "/preview.js": (HERE / "preview.js", "text/javascript; charset=utf-8"),
    "/assets/s01.png": (WORKING / "spike-01" / "s01-char-01-base-working-v01.png", "image/png"),
    "/assets/s02.png": (WORKING / "spike-01" / "s02-char-01-taekwondo-working-v01.png", "image/png"),
    "/assets/s03.png": (WORKING / "spike-01" / "s03-char-01-viet-duc-working-v01.png", "image/png"),
    "/assets/s04.png": (WORKING / "spike-01" / "s04-mon-01-base-working-v01.png", "image/png"),
    "/assets/vinuni.png": (WORKING / "spike-01" / "s06-env-02-vinuni-working-v01.png", "image/png"),
    "/assets/dormitory.png": (WORKING / "spike-01" / "s05-env-01-dormitory-working-v01.png", "image/png"),
    **{
        f"/assets/{name}.{ext}": (stem.with_suffix(f".{ext}"), mime)
        for name, stem in CLIPS.items()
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
    allowed = " || ".join(f'manifest.image === "{stem.name}.png"' for stem in CLIPS.values())
    substitutions = {
        "manifest.image === SHEET_NAME": f"({allowed})",
        'if (typeof document !== "undefined") mount();': (
            "export { Playback, createRenderLoop, defaultActors, drawGuides, fixtureActor, "
            "frameAt, getResponse, paintScene, readPng, scanBounds, scenes, validateManifest };"
        ),
    }
    for match, replacement in substitutions.items():
        if source.count(match) != 1:
            raise ValueError("Unexpected SPIKE-03 integration point")
        source = source.replace(match, replacement, 1)
    return source.encode("utf-8")


def main():
    routes = {route: (local_read(path), mime) for route, (path, mime) in ROUTES.items()}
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

    with ThreadingHTTPServer(("127.0.0.1", 8068), PreviewHandler) as server:
        print("Opening and transition preview: http://127.0.0.1:8068/", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    main()
