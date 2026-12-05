"""Rebuild the eight same-origin, linear lens-normal RGB image slices."""

from math import asin, atan, hypot, pi, sin, tan
from pathlib import Path
from struct import pack
from zlib import compress, crc32

DESTINATION = Path(__file__).resolve().parents[1] / "assets" / "optics"
SAMPLES = 28
REFRACTIVE_INDEX = 1.48


def smoothstep(value):
    value = max(0, min(1, value))
    return value * value * (3 - 2 * value)


def displacement(depth):
    if not 0 < depth < 1:
        return 0
    # Snell's law approximation for a curved bevel transitioning into a flat core.
    incidence = atan(1.85 * (1 - depth) ** 1.9)
    transmitted = asin(sin(incidence) / REFRACTIVE_INDEX)
    guard = smoothstep(depth / 0.18)
    return 0.58 * guard * tan(incidence - transmitted) / tan(pi / 8)


def rgb(depth, normal_x, normal_y):
    shift = displacement(depth)
    channels = [round(127.5 + 255 * shift * normal) for normal in (normal_x, normal_y)]
    return bytes((max(0, min(255, channels[0])), max(0, min(255, channels[1])), 128))


def png_chunk(tag, data):
    return pack(">I", len(data)) + tag + data + pack(">I", crc32(tag + data))


def png(name, width, height, sampler):
    rows = [
        b"".join(sampler((column + 0.5) / width, (row + 0.5) / height) for column in range(width))
        for row in range(height)
    ]
    # PNG's Sub and Up byte predictors preserve the rendered color field.
    left = (bytes((value - (row[i - 3] if i >= 3 else 0)) % 256 for i, value in enumerate(row)) for row in rows)
    above = [bytes(width * 3), *rows[:-1]]
    up = (bytes((value - previous) % 256 for value, previous in zip(row, prior)) for row, prior in zip(rows, above))
    payload = min(
        (compress(b"".join(bytes((kind,)) + line for line in encoded), level=9)
         for kind, encoded in enumerate((rows, left, up))),
        key=len,
    )
    image = b"\x89PNG\r\n\x1a\n"
    image += png_chunk(b"IHDR", pack(">2I5B", width, height, 8, 2, 0, 0, 0))
    image += png_chunk(b"IDAT", payload)
    image += png_chunk(b"IEND", b"")
    (DESTINATION / (name + ".png")).write_bytes(image)


def corner(x, y, x_sign, y_sign):
    dx = 1 - x if x_sign > 0 else x
    dy = 1 - y if y_sign > 0 else y
    normal_length = hypot(dx, dy)
    return rgb(1 - normal_length, dx * x_sign / normal_length, dy * y_sign / normal_length)


def main():
    DESTINATION.mkdir(parents=True, exist_ok=True)
    png("top", 2, SAMPLES, lambda _x, y: rgb(y, 0, 1))
    png("bottom", 2, SAMPLES, lambda _x, y: rgb(1 - y, 0, -1))
    png("left", SAMPLES, 2, lambda x, _y: rgb(x, 1, 0))
    png("right", SAMPLES, 2, lambda x, _y: rgb(1 - x, -1, 0))
    for name, x_sign, y_sign in (
        ("top-left", 1, 1), ("top-right", -1, 1),
        ("bottom-left", 1, -1), ("bottom-right", -1, -1),
    ):
        png(name, SAMPLES, SAMPLES, lambda x, y: corner(x, y, x_sign, y_sign))


if __name__ == "__main__":
    main()
