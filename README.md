# GaliLeo AI Resume Analyzer

GaliLeo 是一个集成 AI 赋能的智能简历深度解析与岗位匹配系统。它结合了 FastAPI 后端的高效处理能力和 React 前端的可视化交互体验。

## 项目架构
本项目采用前后端分离架构：
- **[Backend](file:///d:/0_project/GaliLeo/backend)**: 基于 FastAPI，负责 PDF 解析、AI 信息提取、岗位匹配计算及多级缓存管理。
- **[Frontend](file:///d:/0_project/GaliLeo/frontend)**: 基于 React + Vite + TypeScript，提供现代化、响应式的用户操作界面。

## 核心功能
- **深度解析**: 自动解析 PDF 简历，支持多页提取、文本清洗与结构化分段。
- **AI 信息提取**: 智能提取基本信息、求职意向、教育背景及项目经验总结。
- **岗位匹配**: 输入岗位描述 (JD)，AI 自动计算匹配得分并提供详细的匹配分析。
- **高效缓存**: 集成 Redis 缓存（支持本地文件系统备份），大幅缩短重复请求响应时间。
- **响应式 UI**: 使用 shadcn/ui 和 Tailwind CSS 构建，支持拖拽上传与实时分析进度展示。

## 快速开始

### 1. 克隆项目
```bash
git clone <repository-url>
cd GaliLeo
```

### 2. 后端配置与启动
详细说明请参考 [Backend README](file:///d:/0_project/GaliLeo/backend/README.md)。
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env  # 并填写您的 API Key
python start.py
```

### 3. 前端配置与启动
详细说明请参考 [Frontend README](file:///d:/0_project/GaliLeo/frontend/README.md)。
```bash
cd frontend
npm install
npm run dev
```

## 技术栈概览
- **后端**: FastAPI, OpenAI SDK, pypdf, Redis, Uvicorn.
- **前端**: React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, Lucide React, Axios.

## 许可证
© 2026 GaliLeo AI. All rights reserved.

test
