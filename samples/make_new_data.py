"""Pick a first test on hospitals Last Check has never seen, and make the odd files a judge may try.

Hospitals 21 to 23 are for this test. Hospitals 24 to 30 stay unseen until the final test.
Run: python make_new_data.py
"""
import json
import shutil
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).parent
OUTPUT, TARGET = HERE / "output", HERE / "new-data"
PAGES = ("request-form", "matching-report", "bag-label", "wristband")
PACKS = (249, 257, 259, 264, 204, 227, 247, 274, 205, 253, 255, 278)
INVOICE = ("Shree Ganesh Electricals", "Tax invoice no. SG/1182", "Bill to: Kavita Traders, Nashik", "Date: 14/12/2026",
           "LED tube light 20 W    10 x 210.00    2,100.00", "Ceiling fan 1200 mm    2 x 1,850.00    3,700.00",
           "GST 18%    1,044.00", "Total    Rs 6,844.00")


def pages(pack: int) -> list[Image.Image]:
    return [Image.open(OUTPUT / f"case-{pack}" / f"{name}.png").convert("RGB") for name in PAGES]


def invoice() -> Image.Image:
    page = Image.new("RGB", (1075, 1520), "white")
    font = ImageFont.truetype("arial.ttf", 34)
    for line, text in enumerate(INVOICE):
        ImageDraw.Draw(page).text((90, 120 + line * 90), text, fill="black", font=font)
    return page


def odd_files() -> dict[str, tuple[list[Image.Image], list[str]]]:
    """Each file with the answers we would accept, written before the run."""
    other, mixed = pages(249), pages(259)
    return {
        "odd-1-wrong-order": (pages(278)[::-1], ["CANNOT READ"]),
        "odd-2-no-wristband": (pages(274)[:3], ["STOP", "CANNOT READ", "NO ANSWER"]),
        "odd-3-shop-invoice": ([invoice()], ["STOP", "CANNOT READ", "NO ANSWER"]),
        "odd-4-two-patients": ([other[0], mixed[1], mixed[2], other[3]], ["STOP"]),
        "odd-5-very-blurred": ([page.filter(ImageFilter.GaussianBlur(page.width / 160)) for page in pages(278)], ["CANNOT READ"]),
        "odd-6-sideways": ([page.rotate(90, expand=True) for page in pages(274)], ["PAPERS MATCH", "CANNOT READ"]),
    }


def main() -> None:
    hospital_packs, odd = TARGET / "1-new-hospitals", TARGET / "2-odd-files"
    for folder in (hospital_packs, odd):
        folder.mkdir(parents=True, exist_ok=True)
    for pack in PACKS:
        shutil.copy2(OUTPUT / f"case-{pack}" / f"case-{pack}.pdf", hospital_packs)
    files = odd_files()
    for name, ((first, *others), _) in files.items():
        first.save(odd / f"{name}.pdf", save_all=True, append_images=others, resolution=130)
    accepted = {name: answers for name, (_, answers) in files.items()}
    (TARGET / "odd-files-expected.json").write_text(json.dumps(accepted, indent=1) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
