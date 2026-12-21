#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Convert sandoogh/hafez-fal.ir markdown into ghazals.json.

Usage:
  python convert_hafez.py <input_dir> <output_json>

Example:
  python convert_hafez.py ..\hafez-src\content\ghazal src\data\hafez\ghazals.json
"""
import json
import os
import re
import sys


def read_file(path):
    with open(path, "r", encoding="utf-8") as f:
        return f.read()


def parse_file(text):
    """Parse one markdown file into a ghazal dict."""
    text = text.lstrip("\ufeff")  # remove BOM

    if not text.startswith("---"):
        return None

    parts = text.split("---", 2)
    if len(parts) < 3:
        return None

    frontmatter, body = parts[1], parts[2]
    interpretation = body.strip()

    # parse frontmatter
    meta = {}
    mesra = []
    in_mesra = False

    for raw_line in frontmatter.splitlines():
        line = raw_line.rstrip()
        if not line.strip():
            continue

        # list item under "mesra:"
        if in_mesra and line.strip().startswith("- "):
            mesra.append(line.strip()[2:].strip())
            continue

        # key: value
        if ":" in line and not line.startswith(" "):
            key, _, val = line.partition(":")
            key = key.strip()
            val = val.strip()
            in_mesra = (key == "mesra")
            if key != "mesra":
                meta[key] = val
        else:
            in_mesra = False

    if not mesra:
        return None

    # combine every 2 hemistiches into one verse (بیت)
    verses = []
    for i in range(0, len(mesra), 2):
        if i + 1 < len(mesra):
            verses.append(mesra[i] + " / " + mesra[i + 1])
        else:
            verses.append(mesra[i])

    # id from _index (like "001") or utid
    raw_index = meta.get("_index") or meta.get("utid", "")
    m = re.search(r"(\d+)", str(raw_index))
    ghazal_id = int(m.group(1)) if m else 0

    # title: use real title if it's not the generic "غزل شماره X"
    title = meta.get("title", "").strip()
    if not title or title.startswith("غزل شماره"):
        title = f"غزل شماره {ghazal_id}"

    return {
        "id": ghazal_id,
        "title": title,
        "verses": verses,
        "interpretation": interpretation or "تفسیری ثبت نشده است.",
    }


def main():
    if len(sys.argv) != 3:
        print("Usage: convert_hafez.py <input_dir> <output_json>")
        sys.exit(1)

    input_dir, output_json = sys.argv[1], sys.argv[2]
    if not os.path.isdir(input_dir):
        print(f"Input dir not found: {input_dir}")
        sys.exit(1)

    files = sorted(f for f in os.listdir(input_dir) if f.endswith(".md"))
    print(f"Found {len(files)} markdown files")

    ghazals = []
    skipped = 0
    for fname in files:
        path = os.path.join(input_dir, fname)
        try:
            text = read_file(path)
            g = parse_file(text)
            if g is None:
                print(f"  [skip] {fname}: could not parse")
                skipped += 1
                continue
            ghazals.append(g)
        except Exception as e:
            print(f"  [error] {fname}: {e}")
            skipped += 1

    ghazals.sort(key=lambda g: g["id"])

    os.makedirs(os.path.dirname(output_json) or ".", exist_ok=True)
    with open(output_json, "w", encoding="utf-8") as f:
        json.dump({"ghazals": ghazals}, f, ensure_ascii=False, indent=2)

    print(f"✅ Wrote {len(ghazals)} ghazals to {output_json}")
    if skipped:
        print(f"⚠️  Skipped {skipped} files")

    # preview
    if ghazals:
        first = ghazals[0]
        print(f"\nPreview of ghazal #{first['id']}:")
        print(f"  title: {first['title']}")
        print(f"  verses: {len(first['verses'])}")
        print(f"  interpretation length: {len(first['interpretation'])} chars")


if __name__ == "__main__":
    main()