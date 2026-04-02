import io
import re
from collections import OrderedDict
from typing import Any

SECTION_PATTERNS = OrderedDict(
    {
        "basic_info": r"(个人信息|基本信息|联系方式)",
        "education": r"(教育背景|教育经历|学历)",
        "work_experience": r"(工作经历|实习经历|职业经历)",
        "projects": r"(项目经历|项目经验)",
        "skills": r"(技能|专业技能|技能清单)",
        "certificates": r"(证书|资格证|荣誉)",
        "self_evaluation": r"(自我评价|个人总结)",
    }
)

def clean_resume_text(text: str) -> str:
    text = text.replace("\u3000", " ").replace("\x00", "")
    text = re.sub(r"[\r\t]+", " ", text)
    text = re.sub(r"[ ]{2,}", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = re.sub(r"[^\S\n]+$", "", text, flags=re.MULTILINE)
    return text.strip()

def detect_section(line: str) -> str | None:
    for key, pattern in SECTION_PATTERNS.items():
        if re.search(pattern, line, flags=re.IGNORECASE):
            return key
    return None

def structure_resume_text(text: str) -> dict[str, Any]:
    paragraphs = [p.strip() for p in re.split(r"\n{2,}", text) if p.strip()]
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    sections: dict[str, list[str]] = {k: [] for k in SECTION_PATTERNS}
    current_section = "basic_info"

    for line in lines:
        section = detect_section(line)
        if section:
            current_section = section
            continue
        sections[current_section].append(line)

    compact_sections = {k: " ".join(v).strip() for k, v in sections.items() if v}
    return {"paragraphs": paragraphs, "sections": compact_sections}

def parse_pdf_bytes(file_bytes: bytes) -> dict[str, Any]:
    try:
        from pypdf import PdfReader
    except Exception as exc:
        raise RuntimeError("缺少PDF解析依赖，请先安装requirements.txt") from exc

    reader = PdfReader(io.BytesIO(file_bytes))
    page_texts: list[str] = []
    for page in reader.pages:
        page_texts.append((page.extract_text() or "").strip())

    raw_text = "\n\n".join(page_texts)
    cleaned_text = clean_resume_text(raw_text)
    structured = structure_resume_text(cleaned_text)

    return {
        "pages": len(reader.pages),
        "raw_text_length": len(raw_text),
        "cleaned_text_length": len(cleaned_text),
        "raw_text": raw_text,
        "cleaned_text": cleaned_text,
        "structured": structured,
    }
