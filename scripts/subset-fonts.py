"""Rebuilds the web fonts in src/assets/fonts from the variable originals.

Only needed when a weight, a width or the character set changes. The originals
come from https://github.com/google/fonts (ofl/archivo and ofl/martianmono). Requires
`pip install fonttools brotli`.

Usage: python3 scripts/subset-fonts.py folder/with/Archivo.ttf/and/MartianMono.ttf
"""

import sys
from pathlib import Path
from tempfile import NamedTemporaryFile

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

OUTPUT = Path(__file__).parent.parent / "src/assets/fonts"

# Latin letters for English, Portuguese and Spanish, plus the punctuation we use.
LATIN = [*range(0x20, 0x7F), *range(0xA0, 0x100), 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026]
FEATURES = ["kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk", "tnum"]

# What is written with the letters of a machine: plain ASCII, and the accents of Portuguese and Spanish.
CODE = [*range(0x20, 0x7F), *map(ord, "\u00a0áàâãçéêíóôõúüñÁÀÂÃÇÉÊÍÓÔÕÚÜÑ¿¡")]

CUTS = {
    "archivo-body": ("Archivo", {"wght": (400, 600), "wdth": 100}, LATIN),
    "archivo-heading": ("Archivo", {"wght": 600, "wdth": 112}, LATIN),
    "archivo-name": ("Archivo", {"wght": 700, "wdth": 125}, LATIN),
    "martian-mono": ("MartianMono", {"wght": (300, 800), "wdth": 75}, CODE),
}


def cut(source: Path, name: str, limits: dict, characters) -> None:
    font = instancer.instantiateVariableFont(TTFont(source), limits)
    # Saving and reopening drops leftovers of the removed axes that break the subsetter.
    with NamedTemporaryFile(suffix=".ttf") as temporary:
        font.save(temporary.name)
        font = TTFont(temporary.name)
        options = subset.Options(layout_features=FEATURES, flavor="woff2")
        subsetter = subset.Subsetter(options)
        subsetter.populate(unicodes=characters)
        subsetter.subset(font)
        font.flavor = "woff2"
        target = OUTPUT / f"{name}.woff2"
        font.save(target)
    print(f"{target.name}: {target.stat().st_size / 1024:.1f} KB")


for name, (family, limits, characters) in CUTS.items():
    cut(Path(sys.argv[1]) / f"{family}.ttf", name, limits, characters)
