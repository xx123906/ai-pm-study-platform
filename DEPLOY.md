# 部署指南 - AI产品经理8周学习打卡平台

## 快速部署到 Vercel（推荐）

### 前置准备
- GitHub 账号 ✅
- Supabase 项目（已创建）✅

### 步骤 1：推送代码到 GitHub

```bash
# 1. 初始化 git（如果还没有）
cd /path/to/your/project
git init
git add .
git commit -m "Initial commit: AI PM 8-week study platform"

# 2. 在 GitHub 创建新仓库（不要勾选 README/gitignore）
# 3. 推送代码
git remote add origin https://github.com/你的用户名/ai-pm-study-platform.git
git branch -M main
git push -u origin main
```

### 步骤 2：部署到 Vercel

1. **访问 Vercel**
   - 打开 https://vercel.com
   - 点击 "Sign Up" → 选择 "Continue with GitHub"

2. **导入项目**
   - 点击 "Add New..." → "Project"
   - 选择你的仓库 `ai-pm-study-platform`
   - 点击 "Import"

3. **配置环境变量**（重要！）
   
   在 "Environment Variables" 部分添加：

   | 变量名 | 值 | 说明 |
   |--------|-----|------|
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://br-xxx.supabase2.aidap-global.cn-beijing.volces.com` | Supabase 项目 URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGc...` | Supabase anon/public key |
   | `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGc...` | Supabase service role key（ secret）|

   > 💡 这些值可以在 Supabase 控制台的 Settings → API 页面找到

4. **部署**
   - 点击 "Deploy"
   - 等待 2-3 分钟
   - 部署完成后会显示网址，如：`https://ai-pm-study.vercel.app`

### 步骤 3：验证部署

1. 打开部署后的网址
2. 注册一个新账号
3. 测试以下功能：
   - 查看课程列表
   - 进入 Day 1 学习
   - 完成打卡
   - 查看学习日历

---

## 获取 Supabase 密钥

1. 登录 Supabase 控制台
2. 进入你的项目
3. 点击左侧 "Settings" → "API"
4. 复制以下值：
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** (secret) → `SUPABASE_SERVICE_ROLE_KEY`

> ⚠️ `service_role` key 是 secret，不要泄露给他人！

---

## 自定义域名（可选）

部署完成后，你可以绑定自己的域名：

1. 在 Vercel 项目页面 → "Settings" → "Domains"
2. 添加你的域名，如 `study.yourdomain.com`
3. 按提示配置 DNS 记录

---

## 常见问题

### Q: 部署后页面空白？
A: 检查环境变量是否正确配置，特别是 `NEXT_PUBLIC_SUPABASE_URL`

### Q: 打卡功能不工作？
A: 检查 `SUPABASE_SERVICE_ROLE_KEY` 是否正确，这个 key 用于后端 API

### Q: 如何更新代码？
A: 推送新代码到 GitHub，Vercel 会自动重新部署

### Q: 数据库数据会丢失吗？
A: 不会，数据存储在 Supabase，与部署平台无关

---

## 技术栈

- **前端**: Next.js 16 + React 19 + TypeScript
- **样式**: Tailwind CSS 4
- **数据库**: Supabase (PostgreSQL)
- **部署**: Vercel

---

## 支持

如有问题，请检查：
1. Vercel 部署日志
2. 浏览器控制台错误
3. Supabase 连接状态
