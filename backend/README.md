# AI 赋能的智能简历分析系统（模块一）

## 项目简介

本项目提供一个基于 FastAPI 的后端服务，用于在招聘场景中快速处理 PDF 简历。当前已完成模块一能力：

- 单个 PDF 简历上传
- 多页 PDF 文本解析
- 文本清洗（冗余字符与空白处理）
- 文本结构化（段落切分与常见简历章节识别）

## 技术栈

- Python 3.10+
- FastAPI
- pypdf
- Uvicorn

## 目录结构

```text
GaliLeo/
├── app.py              # API 路由与请求处理
├── main.py             # ASGI 入口（from app import app）
├── start.py            # 本地启动文件
├── resume_service.py   # PDF 解析、清洗、结构化逻辑
├── requirements.txt    # 依赖清单
└── git_logs.md         # 变更记录
```

## 安装依赖

```bash
python -m pip install -r requirements.txt
```

## 本地启动

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

或使用启动文件：

```bash
python start.py
```

服务启动后可访问：

- 健康检查：`GET /health`
- 简历解析：`POST /api/v1/resumes/parse`

## API 说明

### 1) 健康检查

- **Method**: `GET`
- **Path**: `/health`

示例响应：

```json
{
  "status": "ok"
}
```

### 2) 简历上传与解析（单文件 PDF）

- **Method**: `POST`
- **Path**: `/api/v1/resumes/parse`
- **Content-Type**: `multipart/form-data`
- **字段**: `file`（仅支持 `.pdf`）

`curl` 调用示例：

```bash
curl -X POST "http://127.0.0.1:8000/api/v1/resumes/parse" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@./example_resume.pdf;type=application/pdf"
```

成功响应示例：

```json
{
  "message": "简历解析成功",
  "data": {
    "filename": "example_resume.pdf",
    "pages": 2,
    "raw_text_length": 3120,
    "cleaned_text_length": 2986,
    "cleaned_text": "......",
    "structured": {
      "paragraphs": [
        "......"
      ],
      "sections": {
        "basic_info": "......",
        "education": "......",
        "work_experience": "......",
        "projects": "......",
        "skills": "......"
      }
    }
  }
}
```

常见失败响应：

- 非 PDF：`400`，`仅支持PDF格式文件`
- 空文件：`400`，`上传文件为空`
- 解析失败或缺少解析依赖：`400`，`PDF解析失败: ...`

## 阿里云 Serverless（FC）部署建议

- 入口可直接使用 `main:app`（ASGI 应用对象为 `app`）
- 在函数计算的 Python Runtime 中安装 `requirements.txt`
- 通过 API 网关或函数 URL 暴露 RESTful 接口

## 当前状态

- 已完成：模块一（简历上传与解析）
- 待扩展：AI 评分、关键词匹配、岗位 JD 对齐与排序能力
