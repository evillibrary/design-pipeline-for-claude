"""Inspiration library: capture, classify and catalogue.

    python library/classify.py            screenshot new URLs from urls.md, classify everything in inbox/
    python library/classify.py --redo ID  classify one item again (keeps its image)
    python library/classify.py --remove ID
    python library/classify.py --list     families and item counts
    python library/classify.py --tidy     regroup the whole library into 5-8 broader families
                                          (--tidy 6 for an exact number); run after big batches

Each screenshot goes to `claude -p` (your Claude plan's allowance, no API key), which files it under an aesthetic
family (reusing an existing one where it fits) and writes the description, vocabulary, palette,
image prompt and brief material. Results live in catalogue.json; catalogue.js is the same data for
index.html, which opens straight from disk.

A note on why you saved something helps the classifier: put it in a .txt file with the same name
as the screenshot (shot.png -> shot.txt), or after " — " on the line in urls.md.

No `claude` command on this computer (common with the desktop app)? Then the script writes each
question to library/.work/ask/<n>.prompt.md and stops. Claude, in the chat session, answers each one
by writing <n>.answer.json beside it (only the JSON the prompt asks for), then runs the script
again, which picks the answers up.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
from datetime import date
from pathlib import Path

LIB = Path(__file__).resolve().parent
ROOT = LIB.parent
INBOX = LIB / "inbox"
IMAGES = LIB / "images"
WORK = LIB / ".work"
CATALOGUE = LIB / "catalogue.json"
CATALOGUE_JS = LIB / "catalogue.js"
URLS = LIB / "urls.md"
IMAGE_EXT = {".png", ".jpg", ".jpeg", ".webp", ".gif"}
MODEL = "sonnet"

PROMPT = """You are cataloguing a design inspiration library for someone building their taste in UI design.

Read the image at: {image}
{context}
Existing aesthetic families in the library (slug: name: description):
{families}

File this image under ONE aesthetic family. A family is a broad visual language (e.g. "print-tech
paper", "dither mono", "vast quiet cinematic", "brutalist grid", "soft editorial"), not a product
category, a colour or a single example. A healthy library has 6-12 families, each holding many
examples, so reuse an existing family whenever this image shares its overall visual language, even if
details differ. Make a new family only when the image clearly belongs to none of them. Name families
the way a designer would: evocative but broad enough to hold many examples, two or three words.

Reply with ONLY a JSON object, no prose, no code fence:
{{
  "family": "<existing slug, or a new kebab-case slug>",
  "new_family": null or {{"name": "<Display Name>", "description": "<2 sentences: what defines this family visually and the feeling it gives>", "vocabulary": ["<6-10 terms a designer uses for this style>"]}},
  "title": "<short name for this example, 2-5 words>",
  "kind": "<one of: landing page, app screen, dashboard, mobile app, component, editorial, portfolio, other>",
  "description": "<2-3 sentences: what makes THIS example work, concretely (type, layout, colour, imagery, density)>",
  "vocabulary": ["<5-8 precise design terms that describe this example>"],
  "keywords": ["<6-10 short keywords for searching>"],
  "palette": ["<4-6 hex colours actually used, dominant first>"],
  "type": "<the typography: likely typefaces or classes (e.g. high-contrast didone display + grotesk body), sizes, case, tracking>",
  "layout": "<one sentence on composition, grid, spacing and density>",
  "image_prompt": "<a prompt for an image generator to make a background or hero image in this exact visual style, 40-80 words, describing medium, composition, light, palette, texture; no text in the image>",
  "aesthetic_brief": "<3-4 sentences a developer could follow to build in this style: type, colour, layout, imagery, motion, details>",
  "never": ["<4-6 things that would break this style, e.g. 'rounded pill buttons', 'purple gradients'>"]
}}
Use British spelling."""


def load_catalogue() -> dict:
    if CATALOGUE.exists():
        return json.loads(CATALOGUE.read_text(encoding="utf-8"))
    return {"families": {}, "items": []}


def save_catalogue(cat: dict) -> None:
    text = json.dumps(cat, indent=2, ensure_ascii=False)
    CATALOGUE.write_text(text + "\n", encoding="utf-8")
    CATALOGUE_JS.write_text("window.CATALOGUE = " + text + ";\n", encoding="utf-8")


def file_id(path: Path) -> str:
    return hashlib.sha1(path.read_bytes()).hexdigest()[:10]


def find_claude() -> str | None:
    return shutil.which("claude")


ASK = WORK / "ask"


def ask_in_session(prompt: str) -> dict:
    """Without the claude command: leave the question for Claude in the chat, or read its answer."""
    ASK.mkdir(parents=True, exist_ok=True)
    key = hashlib.sha1(prompt.encode("utf-8")).hexdigest()[:10]
    answer = ASK / f"{key}.answer.json"
    if answer.exists():
        reply = answer.read_text(encoding="utf-8")
        match = re.search(r"\{.*\}", reply, re.S)
        if not match:
            raise RuntimeError(f"No JSON in {answer.name}")
        return json.loads(match.group(0))
    (ASK / f"{key}.prompt.md").write_text(prompt, encoding="utf-8")
    raise RuntimeError(f"waiting for an answer: Claude, answer {ASK / (key + '.prompt.md')} "
                       f"in {answer.name}, then run this again")


def ask_claude(image: Path, note: str, url: str, cat: dict) -> dict:
    families = "\n".join(
        f"- {slug}: {f['name']}: {f['description']}" for slug, f in cat["families"].items()
    ) or "(none yet)"
    context = ""
    if url:
        context += f"\nThis is a screenshot of {url}.\n"
    if note:
        context += f"\nThe collector's note on why they saved it: {note}\n"
    prompt = PROMPT.format(image=image.as_posix(), context=context, families=families)
    return run_claude(prompt, ["Read"])


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:60] or "item"


def capture_urls(cat: dict) -> None:
    if not URLS.exists():
        return
    known = {i.get("url") for i in cat["items"]}
    for meta in INBOX.glob("*.json"):
        known.add(json.loads(meta.read_text(encoding="utf-8")).get("url"))
    for line in URLS.read_text(encoding="utf-8").splitlines():
        line = line.strip().lstrip("-* ").strip()
        if not re.match(r"https?://\S", line):
            continue
        parts = re.split(r"\s+[—–-]\s+", line, maxsplit=1)
        url, note = parts[0].strip(), (parts[1].strip() if len(parts) > 1 else "")
        if url in known:
            continue
        name = slugify(re.sub(r"^https?://(www\.)?", "", url))
        out = INBOX / f"{name}.png"
        print(f"Capturing {url}")
        snap = subprocess.run(["node", str(LIB / "snap.mjs"), url, str(out)],
                              capture_output=True, text=True, cwd=ROOT, timeout=120)
        if snap.returncode != 0 or not out.exists():
            print(f"  failed: {snap.stderr.strip()[:300]}")
            continue
        (INBOX / f"{name}.json").write_text(json.dumps({"url": url, "note": note}), encoding="utf-8")
        known.add(url)


def add_item(cat: dict, data: dict, *, item_id: str, image_name: str, source: str, url: str, note: str) -> dict:
    slug = slugify(data.get("family", "unsorted"))
    if slug not in cat["families"]:
        nf = data.get("new_family") or {}
        cat["families"][slug] = {
            "name": nf.get("name") or slug.replace("-", " ").title(),
            "description": nf.get("description", ""),
            "vocabulary": nf.get("vocabulary", []),
        }
    item = {
        "id": item_id,
        "image": f"images/{image_name}",
        "source": source,
        "url": url,
        "note": note,
        "added": date.today().isoformat(),
        "family": slug,
    }
    for key in ("title", "kind", "description", "vocabulary", "keywords", "palette", "type",
                "layout", "image_prompt", "aesthetic_brief", "never"):
        item[key] = data.get(key)
    return item


def classify_inbox(cat: dict) -> None:
    IMAGES.mkdir(exist_ok=True)
    known = {i["id"] for i in cat["items"]}
    files = sorted(p for p in INBOX.iterdir() if p.suffix.lower() in IMAGE_EXT)
    if not files:
        print("Inbox is empty.")
    for path in files:
        item_id = file_id(path)
        meta_path, note_path = path.with_suffix(".json"), path.with_suffix(".txt")
        meta = json.loads(meta_path.read_text(encoding="utf-8")) if meta_path.exists() else {}
        note = meta.get("note") or (note_path.read_text(encoding="utf-8").strip() if note_path.exists() else "")
        url = meta.get("url", "")
        if item_id in known:
            print(f"Already in the library, removing from inbox: {path.name}")
        else:
            print(f"Classifying {path.name} ...", end=" ", flush=True)
            try:
                data = ask_claude(path, note, url, cat)
            except Exception as exc:  # leave it in the inbox for next time
                print(f"failed: {exc}")
                continue
            image_name = f"{item_id}{path.suffix.lower()}"
            shutil.copy2(path, IMAGES / image_name)
            item = add_item(cat, data, item_id=item_id, image_name=image_name,
                            source=path.name, url=url, note=note)
            cat["items"].append(item)
            known.add(item_id)
            save_catalogue(cat)
            print(f"{cat['families'][item['family']]['name']}: {item['title']}")
        for p in (path, meta_path, note_path):
            p.unlink(missing_ok=True)


def redo(cat: dict, item_id: str) -> None:
    item = next((i for i in cat["items"] if i["id"] == item_id), None)
    if not item:
        sys.exit(f"No item {item_id}")
    data = ask_claude(LIB / item["image"], item.get("note", ""), item.get("url", ""), cat)
    new = add_item(cat, data, item_id=item_id, image_name=Path(item["image"]).name,
                   source=item["source"], url=item.get("url", ""), note=item.get("note", ""))
    new["added"] = item["added"]
    cat["items"][cat["items"].index(item)] = new
    prune_families(cat)
    save_catalogue(cat)
    print(f"{cat['families'][new['family']]['name']}: {new['title']}")


TIDY_PROMPT = """You are organising a design inspiration library. Each item below was filed one at a time,
so the families have drifted: too many, too narrow. Regroup the WHOLE library into {target} aesthetic
families. A family is a broad visual language (colour mood, type character, surface treatment,
density, shape language) shared by several items, not a product category and not one example.
Every family should hold at least two items unless an item truly fits nowhere. Name families the way a
designer would: evocative, two or three words.

Items (id | current family | title | kind | palette | description | vocabulary):
{items}

Reply with ONLY a JSON object, no prose, no code fence:
{{
  "families": {{
    "<kebab-case-slug>": {{"name": "<Display Name>", "description": "<2 sentences: what defines this family visually and the feeling it gives>", "vocabulary": ["<6-10 terms a designer uses for this style>"]}}
  }},
  "assign": {{"<item id>": "<family slug>"}}
}}
Every item id must appear in "assign". Use British spelling."""


def run_claude(prompt: str, tools: list[str] | None = None) -> dict:
    exe = find_claude()
    if not exe:
        return ask_in_session(prompt)
    cmd = [exe, "-p", "--model", MODEL, "--output-format", "json", "--no-session-persistence"]
    if tools:
        cmd += ["--allowedTools", *tools]
    result = subprocess.run(cmd, input=prompt, capture_output=True, text=True, encoding="utf-8",
                            cwd=LIB, timeout=600)
    if result.returncode != 0:
        raise RuntimeError(f"claude -p failed: {result.stderr.strip() or result.stdout.strip()}")
    reply = json.loads(result.stdout).get("result", "")
    match = re.search(r"\{.*\}", reply, re.S)
    if not match:
        raise RuntimeError(f"No JSON in reply: {reply[:300]}")
    return json.loads(match.group(0))


def tidy(cat: dict, target: str) -> None:
    if not cat["items"]:
        sys.exit("Library is empty.")
    lines = "\n".join(
        f"{i['id']} | {i['family']} | {i['title']} | {i['kind']} | {' '.join(i.get('palette') or [])} | "
        f"{i.get('description', '')} | {', '.join(i.get('vocabulary') or [])}"
        for i in cat["items"]
    )
    print(f"Regrouping {len(cat['items'])} items ...", flush=True)
    try:
        data = run_claude(TIDY_PROMPT.format(target=target, items=lines))
    except RuntimeError as exc:
        sys.exit(str(exc))
    families, assign = data.get("families", {}), data.get("assign", {})
    missing = [i["id"] for i in cat["items"] if assign.get(i["id"]) not in families]
    if missing:
        sys.exit(f"Reply left items unassigned or pointed at unknown families: {missing}. Nothing changed.")
    cat["families"] = {slugify(k): v for k, v in families.items()}
    for item in cat["items"]:
        item["family"] = slugify(assign[item["id"]])
    prune_families(cat)
    save_catalogue(cat)
    for slug, fam in cat["families"].items():
        members = [i["title"] for i in cat["items"] if i["family"] == slug]
        print(f"\n{fam['name']} ({len(members)})\n  " + "\n  ".join(members))


def remove(cat: dict, item_id: str) -> None:
    item = next((i for i in cat["items"] if i["id"] == item_id), None)
    if not item:
        sys.exit(f"No item {item_id}")
    cat["items"].remove(item)
    (LIB / item["image"]).unlink(missing_ok=True)
    prune_families(cat)
    save_catalogue(cat)
    print(f"Removed {item['title']}")


def prune_families(cat: dict) -> None:
    used = {i["family"] for i in cat["items"]}
    for slug in list(cat["families"]):
        if slug not in used:
            del cat["families"][slug]


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--redo", metavar="ID")
    ap.add_argument("--remove", metavar="ID")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--tidy", nargs="?", const="5 to 8", metavar="N",
                    help="regroup the whole library into N families (default '5 to 8')")
    args = ap.parse_args()
    INBOX.mkdir(exist_ok=True)
    cat = load_catalogue()
    if args.tidy:
        tidy(cat, args.tidy)
    elif args.redo:
        redo(cat, args.redo)
    elif args.remove:
        remove(cat, args.remove)
    elif args.list:
        for slug, fam in cat["families"].items():
            n = sum(i["family"] == slug for i in cat["items"])
            print(f"{fam['name']} ({n})")
    else:
        capture_urls(cat)
        classify_inbox(cat)
        save_catalogue(cat)
        print(f"Library: {len(cat['items'])} items in {len(cat['families'])} families. Open library/index.html")


if __name__ == "__main__":
    main()
