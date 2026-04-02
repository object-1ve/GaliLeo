from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.v1.endpoints import router as api_v1_router

app = FastAPI(
    title="AI Resume Analyzer API",
    version="0.2.0",
    description="基于 AI 的智能简历解析与岗位匹配 API"
)

# 配置 CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
app.include_router(api_v1_router)

@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
