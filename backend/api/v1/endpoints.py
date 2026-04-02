from fastapi import APIRouter, File, HTTPException, UploadFile
from models.schemas import MatchRequest, APIResponse
from services.pdf_service import parse_pdf_bytes
from services.ai_service import extract_key_info, match_resume_with_job
from services.cache_service import get_hash, get_cache, set_cache

router = APIRouter(prefix="/api/v1/resumes", tags=["resumes"])

@router.post("/parse", response_model=APIResponse)
async def parse_resume(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="文件名不能为空")

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="仅支持PDF格式文件")

    file_content = await file.read()
    
    # 检查缓存
    file_hash = get_hash(file_content)
    cached_data = get_cache(f"parse_{file_hash}")
    if cached_data:
        return APIResponse(
            message="简历解析成功 (来自缓存)",
            data=cached_data,
            cached=True
        )

    try:
        # 解析 PDF
        parsed = parse_pdf_bytes(file_content)
        
        # 提取关键信息
        key_info = extract_key_info(parsed["cleaned_text"])
        
        # 组装结果
        result_data = {
            "filename": file.filename,
            "pages": parsed["pages"],
            "raw_text_length": parsed["raw_text_length"],
            "cleaned_text_length": parsed["cleaned_text_length"],
            "cleaned_text": parsed["cleaned_text"],
            "structured": parsed["structured"],
            "key_info": key_info,
        }
        
        # 存入缓存
        set_cache(f"parse_{file_hash}", result_data)
        
        return APIResponse(
            message="简历解析成功",
            data=result_data,
            cached=False
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"解析失败: {exc}") from exc

@router.post("/match", response_model=APIResponse)
async def match_resume(request: MatchRequest):
    if not request.job_description.strip():
        raise HTTPException(status_code=400, detail="岗位需求描述不能为空")

    # 检查缓存
    resume_text = request.resume_data.get("cleaned_text", "")
    match_input = f"{resume_text}|||{request.job_description}"
    match_hash = get_hash(match_input)
    
    cached_match = get_cache(f"match_{match_hash}")
    if cached_match:
        return APIResponse(
            message="简历匹配成功 (来自缓存)",
            data=cached_match,
            cached=True
        )

    try:
        match_result = match_resume_with_job(request.resume_data, request.job_description)
        
        # 存入缓存
        set_cache(f"match_{match_hash}", match_result)
        
        return APIResponse(
            message="简历匹配成功",
            data=match_result,
            cached=False
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"匹配失败: {exc}") from exc
