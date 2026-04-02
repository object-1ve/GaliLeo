import json
import re
from typing import Any
from core.config import client, OPENAI_API_KEY, OPENAI_MODEL_NAME, OPENAI_REASONING_EFFORT

def extract_key_info(text: str) -> dict[str, Any]:
    """
    利用 AI 模型从简历文本中提取关键信息
    """
    if not OPENAI_API_KEY or OPENAI_API_KEY == "your_api_key_here":
        return {
            "error": "未配置有效的 OPENAI_API_KEY，请检查 .env 文件",
            "basic_info": {"name": "", "phone": "", "email": "", "address": ""},
            "job_info": {"intention": "", "expected_salary": ""},
            "background_info": {"years_of_experience": "", "education": "", "projects": ""}
        }

    prompt = f"""
    你是一个专业的简历解析助手。请从以下简历文本中提取关键信息，并以 JSON 格式返回。
    如果某个字段在文本中未找到，请返回空字符串。

    提取字段如下：
    1. 基本信息 (basic_info): 姓名 (name), 电话 (phone), 邮箱 (email), 地址 (address)
    2. 求职信息 (job_info): 求职意向 (intention), 期望薪资 (expected_salary)
    3. 背景信息 (background_info): 工作年限 (years_of_experience), 学历背景 (education), 项目经历简述 (projects)

    简历文本内容如下：
    ---
    {text[:4000]}
    ---

    请仅返回 JSON 对象。
    JSON 结构示例：
    {{
      "basic_info": {{ "name": "张三", "phone": "13800138000", "email": "zhangsan@example.com", "address": "北京市朝阳区" }},
      "job_info": {{ "intention": "前端开发工程师", "expected_salary": "20k-30k" }},
      "background_info": {{ "years_of_experience": "5年", "education": "本科", "projects": "GaliLeo PDF解析器项目..." }}
    }}
    """

    # 构造请求参数
    request_params = {
        "model": OPENAI_MODEL_NAME,
        "messages": [
            {"role": "system", "content": "你是一个精确的信息提取助手，严格按照 JSON 格式输出。"},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.1,
    }

    # 如果是 GPT-4o/GPT-3.5-Turbo，支持 json_object
    if "gpt-4" in OPENAI_MODEL_NAME or "gpt-3.5" in OPENAI_MODEL_NAME:
        request_params["response_format"] = {"type": "json_object"}

    if OPENAI_REASONING_EFFORT:
        request_params["reasoning_effort"] = OPENAI_REASONING_EFFORT

    try:
        response = client.chat.completions.create(**request_params)
        content = response.choices[0].message.content
        
        # 稳健的 JSON 提取
        if "```json" in content:
            content = re.search(r"```json\s*(.*?)\s*```", content, re.DOTALL).group(1)
        elif "```" in content:
            content = re.search(r"```\s*(.*?)\s*```", content, re.DOTALL).group(1)
        
        return json.loads(content.strip())
    except Exception as exc:
        print(f"AI extraction error: {exc}")
        return {
            "error": f"AI 提取失败: {str(exc)}",
            "basic_info": {"name": "", "phone": "", "email": "", "address": ""},
            "job_info": {"intention": "", "expected_salary": ""},
            "background_info": {"years_of_experience": "", "education": "", "projects": ""}
        }

def match_resume_with_job(resume_data: dict[str, Any], job_description: str) -> dict[str, Any]:
    """
    利用 AI 模型将简历数据与岗位需求进行匹配和评分
    """
    if not OPENAI_API_KEY or OPENAI_API_KEY == "your_api_key_here":
        return {
            "error": "未配置有效的 OPENAI_API_KEY，请检查 .env 文件",
            "overall_score": 0,
            "skill_score": 0,
            "experience_score": 0,
            "education_score": 0,
            "match_details": {"job_keywords": [], "match_summary": "API Key 未配置"}
        }

    resume_summary = f"""
    姓名: {resume_data.get('key_info', {}).get('basic_info', {}).get('name', '没有提及')}
    求职意向: {resume_data.get('key_info', {}).get('job_info', {}).get('intention', '没有提及')}
    工作年限: {resume_data.get('key_info', {}).get('background_info', {}).get('years_of_experience', '没有提及')}
    学历背景: {resume_data.get('key_info', {}).get('background_info', {}).get('education', '没有提及')}
    核心项目: {resume_data.get('key_info', {}).get('background_info', {}).get('projects', '没有提及')}
    
    简历详细分段内容：
    {json.dumps(resume_data.get('structured', {}).get('sections', {}), ensure_ascii=False)}
    """

    prompt = f"""
    你是一个专业的招聘专家。请根据以下提供的岗位需求和简历信息，进行匹配度评分。
    
    岗位需求内容：
    ---
    {job_description[:2000]}
    ---
    
    简历信息摘要：
    ---
    {resume_summary[:4000]}
    ---
    
    请按以下维度进行评分（0-100分）并给出详细反馈，以 JSON 格式返回：
    1. 总体匹配得分 (overall_score)
    2. 技能匹配得分 (skill_score)
    3. 经验匹配得分 (experience_score)
    4. 学历匹配得分 (education_score)
    5. 匹配详情 (match_details)：提取岗位需求的关键词，并简述匹配情况。

    请仅返回 JSON 对象。
    JSON 结构示例：
    {{
      "overall_score": 85,
      "skill_score": 90,
      "experience_score": 80,
      "education_score": 100,
      "match_details": {{
        "job_keywords": ["Python", "FastAPI", "5年经验"],
        "match_summary": "候选人技能栈与岗位高度契合。"
      }}
    }}
    """

    request_params = {
        "model": OPENAI_MODEL_NAME,
        "messages": [
            {"role": "system", "content": "你是一个资深的 HR 专家，负责岗位与简历的精准匹配分析。"},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.2,
    }

    if "gpt-4" in OPENAI_MODEL_NAME or "gpt-3.5" in OPENAI_MODEL_NAME:
        request_params["response_format"] = {"type": "json_object"}

    if OPENAI_REASONING_EFFORT:
        request_params["reasoning_effort"] = OPENAI_REASONING_EFFORT

    try:
        response = client.chat.completions.create(**request_params)
        content = response.choices[0].message.content
        
        if "```json" in content:
            content = re.search(r"```json\s*(.*?)\s*```", content, re.DOTALL).group(1)
        elif "```" in content:
            content = re.search(r"```\s*(.*?)\s*```", content, re.DOTALL).group(1)
            
        return json.loads(content.strip())
    except Exception as exc:
        print(f"AI matching error: {exc}")
        return {
            "error": f"AI 匹配失败: {str(exc)}",
            "overall_score": 0,
            "skill_score": 0,
            "experience_score": 0,
            "education_score": 0,
            "match_details": {"job_keywords": [], "match_summary": "计算出错"}
        }
