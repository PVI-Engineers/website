"""Optimize project photos for the website and write a media manifest."""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageOps
from pillow_heif import register_heif_opener

register_heif_opener()

ROOT = Path(__file__).resolve().parents[2]
SOURCE_ROOT = ROOT / "Website Write ups"
OUTPUT_ROOT = Path(__file__).resolve().parents[1] / "public" / "project-media"
MANIFEST_PATH = Path(__file__).resolve().parents[1] / "src" / "data" / "projectMediaManifest.json"

PROJECT_FOLDERS = {
    "Onawa": "onawa",
    "George and Palmer": "george-and-palmer",
    "Garretson Flood Repairs": "garretson-flood-repairs",
    "Lateral H Const": "lateral-h",
    "Lateral S Farmers": "lateral-s",
    "McCandless Main Ditch Cleanout": "mccandless-main-ditch",
    "N of 240th St": "farmers-north-240th",
}

IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"}
MAX_EDGE = 1600
JPEG_QUALITY = 80


def optimize_image(source: Path, destination: Path) -> None:
    with Image.open(source) as image:
        image = ImageOps.exif_transpose(image)
        image = image.convert("RGB")
        image.thumbnail((MAX_EDGE, MAX_EDGE), Image.Resampling.LANCZOS)
        destination.parent.mkdir(parents=True, exist_ok=True)
        image.save(destination, format="JPEG", quality=JPEG_QUALITY, optimize=True, progressive=True)


def main() -> None:
    if OUTPUT_ROOT.exists():
        for stale in OUTPUT_ROOT.rglob("*"):
            if stale.is_file():
                stale.unlink()

    manifest: dict[str, list[str]] = {}

    for folder_name, slug in PROJECT_FOLDERS.items():
        source_dir = SOURCE_ROOT / folder_name
        if not source_dir.exists():
            raise FileNotFoundError(f"Missing project folder: {source_dir}")

        images = sorted(
            path
            for path in source_dir.iterdir()
            if path.is_file() and path.suffix.lower() in IMAGE_EXTENSIONS
        )
        exported: list[str] = []
        for index, source in enumerate(images, start=1):
            relative = f"{slug}/{index:02d}.jpg"
            destination = OUTPUT_ROOT / relative
            optimize_image(source, destination)
            exported.append(relative)
            print(f"{folder_name}: {source.name} -> {relative}")

        manifest[slug] = exported
        print(f"{folder_name}: {len(exported)} images")

    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {MANIFEST_PATH}")


if __name__ == "__main__":
    main()
