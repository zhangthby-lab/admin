"""Print one PRD with stable source locations. PDF extraction requires pypdf."""

import argparse
import sys
from pathlib import Path


def read_pdf(path: Path) -> None:
    try:
        from pypdf import PdfReader
    except ImportError:
        sys.exit("读取 PDF 需要 pypdf，请在临时虚拟环境中安装。")

    reader = PdfReader(path)
    if reader.is_encrypted and not reader.decrypt(""):
        sys.exit("PDF 已加密，请提供解密后的文件。")
    if not reader.pages:
        sys.exit("PDF 没有页面。")
    for number, page in enumerate(reader.pages, start=1):
        print(f"\n--- PDF p.{number}/{len(reader.pages)} ---")
        content = page.extract_text() or ""
        print(content if content.strip() else "[无可提取文字，需查看原页或 OCR]")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    path = parser.parse_args().source
    if not path.is_file():
        parser.error("源文件不存在或不是普通文件。")
    suffix = path.suffix.lower()
    if suffix == ".pdf":
        read_pdf(path)
    elif suffix in {".md", ".markdown"}:
        content = path.read_text(encoding="utf-8-sig")
        if not content.strip():
            parser.error("Markdown 文件为空。")
        for number, line in enumerate(content.splitlines(), start=1):
            print(f"L{number}: {line}")
    else:
        parser.error("仅支持 .md、.markdown 和 .pdf。")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        sys.exit(f"读取失败：{error}")
