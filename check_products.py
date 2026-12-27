#!/usr/bin/env python3
"""생활템연구소 구매 링크 허브 products.json 검사.

사용법:
    python3 check_products.py
    python3 check_products.py products.json
"""
import json
import re
import sys
from pathlib import Path

REQUIRED = [
    "id", "name", "option", "category", "addedAt", "summary",
    "points", "caution", "priceNote", "merchant", "url", "tags",
]
FORBIDDEN_KEYS = [
    "price", "salePrice", "originalPrice", "discount", "discountRate",
    "rating", "reviewCount", "reviews", "star",
]
PRICE_RE = re.compile(r"\d[\d,]*\s*원|\d+\s*%")


def main() -> int:
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).with_name("products.json")
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except Exception as exc:  # noqa: BLE001
        print(f"❌ JSON을 읽지 못했습니다: {path} — {exc}")
        return 1

    products = data.get("products") if isinstance(data, dict) else data
    errors: list[str] = []
    warnings: list[str] = []

    if not isinstance(products, list) or not products:
        print("❌ products 배열이 비어 있습니다.")
        return 1

    seen = set()
    for idx, product in enumerate(products):
        if not isinstance(product, dict):
            errors.append(f"[{idx}] 상품 항목이 객체가 아닙니다.")
            continue
        tag = f"[{idx}] #{product.get('id', '?')}"

        for key in REQUIRED:
            if key not in product or product[key] in (None, "", []):
                errors.append(f"{tag}: 필수 필드 누락 — {key}")

        pid = str(product.get("id", ""))
        if not re.fullmatch(r"\d{3,}", pid):
            errors.append(f'{tag}: id는 3자리 이상 숫자 문자열이어야 합니다 (예: "001").')
        if pid in seen:
            errors.append(f"{tag}: id가 중복됩니다.")
        seen.add(pid)

        if not isinstance(product.get("points", []), list):
            errors.append(f"{tag}: points는 문자열 배열이어야 합니다.")
        if not isinstance(product.get("tags", []), list):
            errors.append(f"{tag}: tags는 문자열 배열이어야 합니다.")
        if not str(product.get("url", "")).startswith("https://"):
            errors.append(f"{tag}: url은 https://로 시작해야 합니다.")
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(product.get("addedAt", ""))):
            errors.append(f"{tag}: addedAt은 YYYY-MM-DD 형식이어야 합니다.")

        for bad in FORBIDDEN_KEYS:
            if bad in product:
                warnings.append(f"{tag}: 가격·할인·평점 필드는 표시하지 않습니다 — {bad}")

        text_fields = [str(product.get(k, "")) for k in ("name", "summary", "caution")]
        text_fields += [str(x) for x in (product.get("points") or [])]
        for text in text_fields:
            if PRICE_RE.search(text):
                warnings.append(f"{tag}: 가격·할인율로 보이는 숫자가 들어 있습니다 — {text[:40]}")

    for warning in warnings:
        print("⚠️", warning)
    if errors:
        for error in errors:
            print("❌", error)
        print(f"실패: 오류 {len(errors)}건 / 상품 {len(products)}개")
        return 1

    print(f"✅ 통과: 상품 {len(products)}개, 경고 {len(warnings)}건")
    return 0


if __name__ == "__main__":
    sys.exit(main())
