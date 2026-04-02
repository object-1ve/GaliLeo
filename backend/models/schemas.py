from pydantic import BaseModel
from typing import Any, Optional

class MatchRequest(BaseModel):
    resume_data: dict[str, Any]
    job_description: str

class MatchResult(BaseModel):
    overall_score: int
    skill_score: int
    experience_score: int
    education_score: int
    match_details: dict[str, Any]
    error: Optional[str] = None

class ParseResultData(BaseModel):
    filename: str
    pages: int
    raw_text_length: int
    cleaned_text_length: int
    cleaned_text: str
    structured: dict[str, Any]
    key_info: dict[str, Any]

class APIResponse(BaseModel):
    message: str
    data: Any
    cached: bool = False
