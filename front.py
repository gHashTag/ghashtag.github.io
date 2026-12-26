#!/usr/bin/env python3
"""The front pages of t27.ai: English at /, Russian at /ru/, the game at /game.html.

The pages themselves are hud/en.html and hud/ru.html, written from a .t27 spec in trinity
(apps/website/specs/site/landing_ru.t27). A publish from trinity copies its own index.html
over ours, and build-landing.py writes ru/index.html; this runs after both and puts the
front pages back. Running it twice changes nothing.

    python3 front.py            # place the pages
    python3 front.py --check    # exit 1 when they are not in place
"""
import os
import re
import sys

MARK = "<!-- front page of t27.ai; the game is /game.html, its entry: "


def read(path):
    with open(path, encoding="utf-8") as fh:
        return fh.read()


def write(path, text):
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    if not os.path.isfile(path) or read(path) != text:
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(text)


def place(check=False):
    if not (os.path.isfile("hud/en.html") and os.path.isfile("hud/ru.html")):
        return False
    root = read("index.html")
    game = root if MARK not in root else read("game.html")
    entry = re.search(r"assets/index-[A-Za-z0-9_-]*\.js", game)
    if not entry:
        sys.exit("front.py: the game page names no entry bundle")
    # publish-website.yml and verify-site.sh read the entry bundle out of index.html
    head = "</title>"
    front = read("hud/en.html").replace(head, f"{head}\n{MARK}{entry.group(0)} -->", 1)
    want = {"game.html": game, "index.html": front, "en/index.html": read("hud/en.html"), "ru/index.html": read("hud/ru.html")}
    if check:
        wrong = [p for p, t in want.items() if not os.path.isfile(p) or read(p) != t]
        if wrong:
            sys.exit("front.py: not in place: " + ", ".join(wrong))
        return True
    for path, text in want.items():
        write(path, text)
    print("front.py: / is English, /ru/ is Russian, the game is /game.html")
    return True


if __name__ == "__main__":
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    place("--check" in sys.argv[1:])
