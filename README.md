# 个人博客系统（前端 + 后端整合版）

由原 ASP.NET WebForms 博客系统重构而来的前后端分离个人博客：**Vue 3 + Vite 前端** 对接 **Node.js + Express 5 + SQLite 后端**，包含前台展示、评论留言、相册、博主后台与系统管理后台。

| 模块 | 目录 | 技术栈 |
|---|---|---|
| 前端 | [`myblog-vue/`](./myblog-vue/) | Vue 3、Vue Router 4、Vite 6 |
| 后端 | [`myblog-server/`](./myblog-server/) | Node.js ≥ 22.5、Express 5、内置 `node:sqlite`、bcryptjs、multer |

- 前端仓库（单独）：`https://github.com/ChaosTakeTheWorld/myblog-vue`
- 后端仓库（单独）：`https://github.com/sent77/myblog-server`
- 前后端接口契约与数据模型：[`myblog-vue/docs/前后端对接文档.md`](./myblog-vue/docs/前后端对接文档.md)

## 功能概览

- **前台**：首页文章列表（关键词搜索、分类 / 日期筛选、按最新 / 阅读量 / 评论数排序、分页）、文章详情（阅读量 +1、上下篇、评论、点赞 / 收藏落库 / 本地句子高亮）、留言板、相册灯箱、侧栏（博主信息、统计、分类、推荐、最新评论、日历标点、友链）。
- **博主后台**（`/admin/*`）：概览看板、文章管理（新增 / 编辑 / 单删 / 批量删）、分类管理、评论管理、留言管理（回复限 20 字）、联系人管理、友链管理、图片上传与相册管理、个人资料与改密、演示用重置数据。
- **系统管理**（`/sys/*`，仅管理员）：博客管理（查看文章数 / 阅读量、级联删除）、管理员管理（新增 / 删除）。
- **认证**：博主与管理员两套账号；HttpOnly + SameSite=Lax Cookie 会话（`myblog_sid`），密码 bcrypt 哈希存储，任何接口不返回密码。

## 快速开始

环境要求：**Node.js ≥ 22.5**（后端使用内置 `node:sqlite`）、npm 9+、现代浏览器。

```bash
# 1. 启动后端（终端 1）
cd myblog-server
npm install --registry=https://registry.npmjs.org
npm start                 # http://127.0.0.1:3001 ，首次启动自动建库并写入种子数据

# 2. 启动前端（终端 2）
cd myblog-vue
npm install
npm run dev               # http://localhost:5173 ，/api 与 /uploads 已代理到后端
```

Windows 下也可在仓库根目录双击 `start-all.bat`，自动打开两个窗口分别启动后端与前端。

前端配置见 [`myblog-vue/.env.example`](./myblog-vue/.env.example)（复制为 `.env` 使用）：
默认 `VITE_API_BASE=/api`、`API_PROXY_TARGET=http://127.0.0.1:3001`；后端端口变更时修改 `API_PROXY_TARGET` 即可。

## 演示账号（种子数据）

| 身份 | 用户名 | 密码 | 说明 |
|---|---|---|---|
| 博主 | `mingrifdw` | `123456` | `BlogID = 1`，演示数据主要归属博客 |
| 博主 | `wjn` / `zfq` / `hsm` | `123456` | `BlogID = 2 / 3 / 4` |
| 系统管理员 | `admin` | `admin` | 超级管理员 |
| 系统管理员 | `mingrisoft` | `123456` | 普通管理员 |

## 目录结构

```
myblog/
├── README.md                  整合说明（本文件）
├── start-all.bat              Windows 一键启动前后端（可选）
├── myblog-vue/                前端（Vue 3 + Vite）
│   ├── docs/前后端对接文档.md  接口 / 数据模型 / 联调清单
│   ├── src/api/               fetch 封装与后端接口清单
│   ├── src/data/store.js      API 驱动的响应式数据缓存
│   ├── src/views/             前台与后台页面
│   └── ...
└── myblog-server/             后端（Express 5 + SQLite）
    ├── database/              SQLite 建表脚本与 MySQL 参考 DDL
    ├── scripts/               重置数据库与冒烟测试
    ├── src/routes/            认证、博客、文章、评论、分类、留言、友链、图片、上传、管理、系统
    └── ...
```

## 数据层设计说明

- 页面保留同步 `computed` 读取方式；`myblog-vue/src/data/store.js` 维护由后端驱动的响应式缓存。
- 应用启动时先 `GET /api/auth/me` 恢复 Cookie 会话，再拉取业务表数据后挂载（`src/main.js`）；写操作调用对应 `/api/**` 接口，成功后用返回记录更新缓存并做与后端一致的级联同步。
- `myblog-vue/src/api/http.js` 统一处理响应包 `{ code, message, data }`、业务错误提示与 401 跳转登录。
- 后端没有软删除，后台删除操作不提供「撤销」；点赞 / 收藏已持久化到后端 `article_reaction` 表（按匿名访客 Cookie `myblog_vid` 隔离，句子高亮仍存浏览器本地）；首页文章列表已改为服务端分页（后台管理表格分页仍在前端完成）。

## 常用命令

| 位置 | 命令 | 说明 |
|---|---|---|
| `myblog-server` | `npm start` | 启动后端（127.0.0.1:3001） |
| `myblog-server` | `npm run dev` | 开发模式（文件变更自动重启） |
| `myblog-server` | `npm test` | 接口冒烟测试（独立临时库，217 项断言） |
| `myblog-server` | `npm run seed` | 重建数据库并写入种子数据 |
| `myblog-vue` | `npm run dev` | 启动前端开发服务器（5173） |
| `myblog-vue` | `npm run build` | 构建生产包到 `dist/` |
| `myblog-vue` | `npm run preview` | 预览生产构建（4173，带代理） |

## 注意事项

- 业务数据（文章、评论、留言、分类、友链、联系人、图片、账号）全部保存在后端 SQLite（`myblog-server/data/myblog.db`，首次启动自动生成，不提交到仓库）；上传图片保存在 `myblog-server/public/uploads/`（不提交到仓库）。
- 「个人资料 → 重置为初始数据」调用 `POST /api/admin/reset`，仅在非生产环境开放。
- 后端默认监听 `127.0.0.1:3001`，仅供本地开发联调；如需部署请自行调整 `HOST` / `PORT`、Cookie 安全选项与生产环境配置。
