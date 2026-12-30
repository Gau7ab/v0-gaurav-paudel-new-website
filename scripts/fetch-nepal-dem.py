import io
import json
import math
import os
import struct
import urllib.request
from PIL import Image

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "public", "data")
os.makedirs(OUT_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "omgaurav-3d-terrain-builder/1.0 (https://omgaurav.com.np)"
}

REGIONS = {
    "annapurna": {
        "name": "Annapurna Massif, Nepal",
        "minLat": 28.34,
        "maxLat": 28.74,
        "minLng": 83.62,
        "maxLng": 84.04,
        "demZoom": 11,
        "satZoom": 11,
        "gridSize": 192,
        "satSize": 1024,
        "checkPoints": [
            ("Annapurna I", 28.5961, 83.8203),
            ("Machhapuchhre", 28.4950, 83.9492),
            ("Tilicho Lake", 28.6836, 83.8548),
            ("Annapurna North BC", 28.6410, 83.8165),
            ("Annapurna Base Camp", 28.5304, 83.8780),
            ("Mardi Himal", 28.4685, 83.9316),
            ("Khumai Danda", 28.4045, 83.9720),
            ("Poon Hill", 28.4002, 83.6889),
        ],
    },
    "langtang": {
        "name": "Langtang & Gosainkunda, Nepal",
        "minLat": 27.98,
        "maxLat": 28.26,
        "minLng": 85.26,
        "maxLng": 85.56,
        "demZoom": 11,
        "satZoom": 11,
        "gridSize": 160,
        "satSize": 1024,
        "checkPoints": [
            ("Gosainkunda", 28.0822, 85.4148),
            ("Langtang Lirung", 28.2572, 85.5158),
        ],
    },
}


def lat_lng_to_tile_xy_float(lat: float, lng: float, z: int):
    n = 2.0 ** z
    x = (lng + 180.0) / 360.0 * n
    lat_rad = math.radians(lat)
    y = (1.0 - math.asinh(math.tan(lat_rad)) / math.pi) / 2.0 * n
    return x, y


def fetch_tile(url: str) -> Image.Image:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        return Image.open(io.BytesIO(resp.read())).convert("RGB")


def stitch_and_crop(url_fn, min_lat, max_lat, min_lng, max_lng, z):
    x0f, y0f = lat_lng_to_tile_xy_float(max_lat, min_lng, z)  # north-west
    x1f, y1f = lat_lng_to_tile_xy_float(min_lat, max_lng, z)  # south-east

    tx0, tx1 = int(math.floor(x0f)), int(math.floor(x1f))
    ty0, ty1 = int(math.floor(y0f)), int(math.floor(y1f))

    cols = tx1 - tx0 + 1
    rows = ty1 - ty0 + 1
    tile_size = 256
    canvas = Image.new("RGB", (cols * tile_size, rows * tile_size))

    print(f"  Fetching {cols}x{rows} = {cols * rows} tiles at z={z}...")
    for ty in range(ty0, ty1 + 1):
        for tx in range(tx0, tx1 + 1):
            url = url_fn(z, tx, ty)
            tile = fetch_tile(url)
            canvas.paste(tile, ((tx - tx0) * tile_size, (ty - ty0) * tile_size))

    left = int(round((x0f - tx0) * tile_size))
    top = int(round((y0f - ty0) * tile_size))
    right = int(round((x1f - tx0) * tile_size))
    bottom = int(round((y1f - ty0) * tile_size))
    return canvas.crop((left, top, right, bottom))


def main():
    meta_out = {}

    for key, cfg in REGIONS.items():
        print(f"=== Processing {cfg['name']} ===")
        # 1. Real NASA/SRTM/Copernicus Terrarium Elevation Tiles (AWS Open Data)
        dem_img = stitch_and_crop(
            lambda z, x, y: f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",
            cfg["minLat"],
            cfg["maxLat"],
            cfg["minLng"],
            cfg["maxLng"],
            cfg["demZoom"],
        )

        # Decode full cropped resolution to float meters first, then bilinear-sample onto exact grid
        w_src, h_src = dem_img.size
        src_px = dem_img.load()
        grid = cfg["gridSize"]

        elevs = []
        min_m = 1e9
        max_m = -1e9

        for gy in range(grid):
            sy = min(h_src - 1, max(0.0, (gy / (grid - 1)) * (h_src - 1)))
            y0 = int(math.floor(sy))
            y1 = min(h_src - 1, y0 + 1)
            fy = sy - y0
            for gx in range(grid):
                sx = min(w_src - 1, max(0.0, (gx / (grid - 1)) * (w_src - 1)))
                x0 = int(math.floor(sx))
                x1 = min(w_src - 1, x0 + 1)
                fx = sx - x0

                def dec(px_x, px_y):
                    r, g, b = src_px[px_x, px_y]
                    return (r * 256.0 + g + b / 256.0) - 32768.0

                e00 = dec(x0, y0)
                e10 = dec(x1, y0)
                e01 = dec(x0, y1)
                e11 = dec(x1, y1)
                e = (e00 * (1 - fx) + e10 * fx) * (1 - fy) + (e01 * (1 - fx) + e11 * fx) * fy
                elevs.append(e)
                if e < min_m:
                    min_m = e
                if e > max_m:
                    max_m = e

        # Pack as Uint16 little-endian (0..65535 -> exact 0.1m precision via minMeters/maxMeters!)
        span = max(1.0, max_m - min_m)
        packed = bytearray(grid * grid * 2)
        for i, e in enumerate(elevs):
            norm = max(0.0, min(1.0, (e - min_m) / span))
            val = int(round(norm * 65535))
            struct.pack_into("<H", packed, i * 2, val)

        dem_path = os.path.join(OUT_DIR, f"nepal-{key}.dem.bin")
        with open(dem_path, "wb") as f:
            f.write(packed)

        print(f"  DEM saved: {dem_path} ({len(packed)} bytes) | Range: {min_m:.0f}m -> {max_m:.0f}m")

        # Verify checkpoints against real elevations!
        for label, lat, lng in cfg["checkPoints"]:
            u = (lng - cfg["minLng"]) / (cfg["maxLng"] - cfg["minLng"])
            v = (cfg["maxLat"] - lat) / (cfg["maxLat"] - cfg["minLat"])
            gx = min(grid - 1, max(0, int(round(u * (grid - 1)))))
            gy = min(grid - 1, max(0, int(round(v * (grid - 1)))))
            sampled = elevs[gy * grid + gx]
            print(f"    [GPS Check] {label:22s}: {sampled:6.0f}m")

        # 2. Real Satellite Imagery Texture (Esri World Imagery open tiles)
        sat_img = stitch_and_crop(
            lambda z, x, y: f"https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
            cfg["minLat"],
            cfg["maxLat"],
            cfg["minLng"],
            cfg["maxLng"],
            cfg["satZoom"],
        )
        sat_resized = sat_img.resize((cfg["satSize"], cfg["satSize"]), Image.Resampling.LANCZOS)
        sat_path = os.path.join(OUT_DIR, f"nepal-{key}-sat.jpg")
        sat_resized.save(sat_path, "JPEG", quality=82, optimize=True)
        print(f"  Satellite imagery saved: {sat_path} ({os.path.getsize(sat_path)} bytes)")

        meta_out[key] = {
            "name": cfg["name"],
            "minLat": cfg["minLat"],
            "maxLat": cfg["maxLat"],
            "minLng": cfg["minLng"],
            "maxLng": cfg["maxLng"],
            "minMeters": round(min_m, 1),
            "maxMeters": round(max_m, 1),
            "gridSize": grid,
            "demUrl": f"/data/nepal-{key}.dem.bin",
            "satelliteUrl": f"/data/nepal-{key}-sat.jpg",
            "source": "AWS Open Elevation Tiles (SRTM/Copernicus DEM) + Esri World Imagery",
        }

    meta_path = os.path.join(OUT_DIR, "nepal-dem-meta.json")
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(meta_out, f, indent=2)
    print(f"Metadata written to {meta_path}")


if __name__ == "__main__":
    main()
