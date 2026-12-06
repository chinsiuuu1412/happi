"""Build the allowlisted CHIMCHIM static site for local release verification."""
import json
import re
from pathlib import Path
from runpy import run_path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def remove_section(source, start, end):
    if source.count(start) != 1 or source.count(end) != 1:
        raise ValueError(f"Unexpected runtime source: {start} … {end}")
    first = source.index(start)
    last = source.index(end, first)
    return source[:first] + source[last:]


def release_renderer(preview):
    source = preview["renderer_module"]().decode("utf-8")
    for start, end in (
        ("const colors =", "function playerDefaults("),
        ("function drawBox(", "const MAX_LOOPS_PER_UPDATE"),
        ("function retimeConstantClip(", "function validateManifest("),
        ("function runDeterministicTests(", "function scanBounds("),
    ):
        source = remove_section(source, start, end)
    end = "async function runCanvasTests("
    if source.count(end) != 1:
        raise ValueError("Unexpected renderer diagnostic boundary")
    return source[:source.index(end)] + (
        "export { Playback, createRenderLoop, defaultActors, fixtureActor, frameAt, "
        "getResponse, paintScene, readPng, scanBounds, validateManifest };\n"
    )


def build():
    output = ROOT / "dist" / "chimchim"
    if output.resolve() != output:
        raise ValueError("Release path must resolve inside this workspace")
    preview = run_path(str(HERE / "serve.py"))
    routes = preview["ROUTES"]
    registry = preview["ART_REGISTRY"]
    files = {}
    for url, (path, _) in preview["RUNTIME_ASSETS"].items():
        files[url[1:]] = path.read_bytes()
    for record in registry["assets"].values():
        for field in ("image", "manifest"):
            if field in record:
                record[field] = record[field].lstrip("/")
    files["assets/art-registry.json"] = (
        json.dumps(registry, ensure_ascii=False, indent=2) + "\n"
    ).encode("utf-8")

    for url in (
        "/", "/ui.css", "/ui.js", "/preview-adapter.js", "/battle-presentation.js",
        "/vfx.js", "/game-audio.js", "/birthday-card.js",
        "/lib/recording.js", "/lib/resources.js", "/lib/lifecycle.js", "/lib/clock.js",
    ):
        source = routes[url][0].read_text(encoding="utf-8-sig")
        if url == "/":
            source = re.sub(r'^<script defer src="/lib/audio\.js"></script>\n', "", source, flags=re.M)
            source = re.sub(r'((?:src|href)=")/(?!/)', r'\1./', source)
            source = source.replace('<meta charset="utf-8">', """<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob:; media-src blob:; object-src 'none'; base-uri 'none'; form-action 'self'">""", 1)
        elif url == "/ui.css":
            source = source.replace('url("/assets/', 'url("./assets/')
        elif url == "/lib/clock.js":
            clock = re.search(r"(?ms)^  function createClock\(read\) \{.*?^  \}", source)
            if not clock:
                raise ValueError("Missing runtime clock")
            source = f'"use strict";\nconst Spike05BGame = (() => {{\n{clock[0]}\n  return {{ createClock }};\n}})();\n'
        else:
            source = re.sub(r'(\bfrom\s+["\'])/(?!/)', r'\1./', source)
        files[url[1:] or "index.html"] = source.encode("utf-8")
    files["renderer.js"] = release_renderer(preview).encode("utf-8")

    if output.exists():
        for path in output.rglob("*"):
            if path.resolve() != path or (path.is_file() and path.relative_to(output).as_posix() not in files):
                raise ValueError(f"Unexpected release path: {path.relative_to(ROOT)}")
    for name, data in files.items():
        path = output / name
        if path.resolve() != path or not path.is_relative_to(output):
            raise ValueError(f"Invalid release destination: {name}")
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    print(f"Built {len(files)} files in {output.relative_to(ROOT)}")


if __name__ == "__main__":
    build()
