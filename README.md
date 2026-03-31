# 中日自动实时翻译网页（Vercel 版）

这是一个适合直接部署到 Vercel 的版本。

## 这个版本做了什么

- 自动识别中文或日语
- 自动翻译成另一种语言
- 使用 Realtime API 做低延迟语音交互
- 使用 `gpt-4o-transcribe` 做输入转写，提升中日语识别准确度
- 显示当前原文、翻译结果、历史记录
- 页面访问后直接可用，不需要手动切换语言

## 项目结构

- `public/index.html`：前端页面
- `api/session.js`：Vercel Serverless Function，用来向 OpenAI 创建 Realtime 会话
- `.env.example`：环境变量示例

## 部署到 Vercel

### 方法一：GitHub 导入

1. 把这个文件夹上传到 GitHub 仓库
2. 在 Vercel 里点击 **Add New → Project**
3. 导入这个仓库
4. 在项目的 **Settings → Environment Variables** 中添加：
   - `OPENAI_API_KEY`
   - 可选：`OPENAI_REALTIME_MODEL`
   - 可选：`OPENAI_TRANSCRIBE_MODEL`
   - 可选：`OPENAI_VOICE`
5. 重新部署
6. 打开生成的网址，允许麦克风权限

### 方法二：本地用 Vercel CLI

```bash
npm i -g vercel
vercel
```

本地调试：

```bash
vercel dev
```

## 推荐环境变量

```text
OPENAI_API_KEY=你的密钥
OPENAI_REALTIME_MODEL=gpt-realtime
OPENAI_TRANSCRIBE_MODEL=gpt-4o-transcribe
OPENAI_VOICE=marin
SILENCE_DURATION_MS=350
PREFIX_PADDING_MS=300
VAD_THRESHOLD=0.35
MAX_OUTPUT_TOKENS=300
```

## 可调建议

如果你想更快一点：
- 把 `SILENCE_DURATION_MS` 调低到 `250 ~ 300`

如果你想更稳一点：
- 把 `SILENCE_DURATION_MS` 调高到 `400 ~ 500`
- 把 `VAD_THRESHOLD` 调高到 `0.4`

## 使用说明

1. 打开部署好的网址
2. 点击“开始”
3. 直接说中文或日语
4. 说完自然停顿一下
5. 页面会显示原文、翻译，并保留历史记录

## 说明

- 麦克风权限需要 HTTPS 或 localhost
- Vercel 部署后默认是 HTTPS
- 如果你修改了 Vercel 环境变量，需要重新部署，新的变量才会应用到新部署
