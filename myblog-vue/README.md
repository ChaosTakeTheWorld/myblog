# 个人博客（Vue 3 前端）启动说明

由原 ASP.NET WebForms 博客系统重构而来的 Vue 3 + Vite 前端，已对接后端服务 `myblog-server`（Node.js + Express + SQLite）。
页面数据通过 `/api/**` 从后端读取与写入，登录态由 HttpOnly Cookie（`myblog_sid`）维护。

## 一、环境要求

- Node.js **22.5 及以上**（推荐 22 LTS；后端使用内置 `node:sqlite`，需 Node ≥ 22.5 才能运行）
- npm 9 及以上
- 现代浏览器（Chrome / Edge / Firefox / Safari）

检查是否已安装：

```
node -v
npm -v
```

## 二、首次运行（只需做一次）

**1. 启动后端（必须）**

后端源码位于本仓库根目录下的 `myblog-server/`（原仓库：`https://github.com/sent77/myblog-server`）。

```
# 在仓库根目录下
cd myblog-server
npm install --registry=https://registry.npmjs.org
npm start
```

终端出现监听 `http://127.0.0.1:3001` 即成功（可用 `http://127.0.0.1:3001/api/health` 检查）。
首次启动会自动建库并写入与前端一致的种子数据。

**2. 安装前端依赖**

```
# 在仓库根目录下
cd myblog-vue
npm install
```

## 三、每次启动

先保持后端窗口运行，再启动前端：

**方式一：双击 `start.bat`**（推荐）

脚本会自动进入项目目录、检测依赖是否已安装，然后启动 Vite。

**方式二：命令行**

```
# 在仓库根目录下
cd myblog-vue
npm run dev
```

启动后终端会显示：

```
  ➜  Local:   http://localhost:5173/
```

用浏览器打开 http://localhost:5173/ 。开发服务器会把 `/api`、`/uploads` 同源代理到
`http://127.0.0.1:3001`（见 `vite.config.js`），Cookie 无需跨域配置。

> 两个终端窗口都要保持开着；修改前端代码后页面会自动热更新。

## 四、环境配置

仓库根目录的 `.env`（已被 `.gitignore` 忽略，可参考 `.env.example`）：

```
VITE_API_BASE=/api
API_PROXY_TARGET=http://127.0.0.1:3001
```

| 变量 | 作用 | 默认值 |
|---|---|---|
| `VITE_API_BASE` | 前端请求前缀（打包进浏览器代码） | `/api` |
| `API_PROXY_TARGET` | Vite 开发 / 预览代理的后端地址（仅 Node 端使用） | `http://127.0.0.1:3001` |

不创建 `.env` 时代码内也使用上述默认值；后端端口变了只改 `API_PROXY_TARGET` 即可。

## 五、访问地址

| 页面 | 地址 |
|---|---|
| 首页 | http://localhost:5173/ |
| 文章详情 | http://localhost:5173/article/1 |
| 分类筛选 | http://localhost:5173/category/1 |
| 留言板 | http://localhost:5173/messages |
| 相册 | http://localhost:5173/album |
| 登录 | http://localhost:5173/login |
| 注册 | http://localhost:5173/register |
| 博客后台 | http://localhost:5173/admin/dashboard |
| 系统后台 | http://localhost:5173/sys/blogs |

## 六、演示账号（来自后端种子数据）

| 身份 | 用户名 | 密码 | 登录后进入 |
|---|---|---|---|
| 博主 | `mingrifdw` | `123456` | 博客后台 `/admin/dashboard` |
| 系统管理员 | `admin` | `admin` | 系统后台 `/sys/blogs` |

未登录直接访问后台会跳转到登录页，登录成功后回到原页面。

## 七、常用命令

| 命令 | 作用 |
|---|---|
| `npm run dev` | 启动开发服务器（默认端口 5173，含 `/api`、`/uploads` 代理） |
| `npm run build` | 打包生产版本到 `dist/` |
| `npm run preview` | 预览打包结果（默认端口 4173，同样带代理） |
| `npm install` | 安装依赖（首次或新增依赖后） |

后端命令见 `myblog-server/README.md`：`npm start` 启动、`npm test` 冒烟测试、`npm run seed` 重建种子库。

## 八、常见问题

**页面提示「无法连接后端服务」**

先确认后端已启动：浏览器打开 `http://127.0.0.1:3001/api/health` 应返回 `{"code":0,...}`。
若后端端口不同，请修改 `.env` 中的 `API_PROXY_TARGET` 后重启前端。

**登录后刷新页面仍保持登录，但重启后端后需要重新登录？**

会话保存在后端的 `session` 表中（SQLite 文件持久化），Cookie 有效期 7 天；清除 Cookie 或后端重置数据库后需重新登录。

**端口被占用**

Vite 会自动换用下一个可用端口，以终端显示的地址为准；也可指定端口：

```
npm run dev -- --port 5200
```

前端换了端口不影响代理（代理在服务端转发）。

**数据被改乱了**

进入「博客后台 → 个人资料 → 重置为初始数据」，会调用后端 `POST /api/admin/reset` 还原业务数据
（后端在 `NODE_ENV=production` 时禁用该接口）。也可以在 `myblog-server` 中执行 `npm run seed` 重建数据库。

**图片上传后不显示**

上传接口返回 `/uploads/xxx`，由后端静态托管并经 Vite 代理转发；确认后端 `public/uploads` 目录可写、`/uploads` 代理正常。

**哪些数据仍然存在浏览器本地？**

仅主题偏好、文章点赞 / 收藏 / 正文高亮（后端未提供对应接口）以及旧版遗留的 `myblog-vue:*` 本地存储键；
文章、评论、留言、分类、友链、联系人、图片、账号等业务数据全部保存在后端 SQLite 数据库中。

**换电脑后数据不同步**

现在不会出现：所有业务数据都在后端数据库中，多设备访问同一后端即可看到同一份数据。

## 九、目录结构

```
myblog-vue/
├── index.html            页面入口
├── package.json          依赖与脚本
├── vite.config.js        Vite 配置（@ 指向 src；/api、/uploads 代理到后端）
├── .env / .env.example   前端请求前缀与代理目标配置
├── start.bat             一键启动脚本（需先启动后端）
├── docs/                 前后端对接文档（接口契约、数据模型、联调清单）
├── public/images/        原项目的图片资源
└── src/
    ├── main.js           应用入口（先恢复会话、加载数据，再挂载应用）
    ├── App.vue           根组件
    ├── api/
    │   ├── http.js       fetch 封装：统一响应包、ApiError、401 跳转登录
    │   └── blog.js       后端接口清单（认证、文章、分类、留言、上传、系统管理等）
    ├── router/           路由表与登录守卫（含全局 401 处理）
    ├── layouts/          前台 / 后台两套布局
    ├── views/            页面（admin/ 下为后台页面）
    ├── components/
    │   ├── blog/         博客业务组件
    │   └── lucian/       移植的 UI 组件
    ├── composables/      主题、提示、作用域、点赞收藏等
    ├── data/
    │   ├── store.js      API 驱动的响应式数据缓存（查询同步读取，写操作走后端并回写缓存）
    │   └── seed.js       初始示例数据（与后端种子数据一致，仅作数据形状参考）
    ├── styles/           主题令牌与通用样式
    └── utils/            展示层工具函数
```

## 十、数据层接入说明（给后续维护者）

- **读**：页面仍同步调用 `store.js` 的查询函数（`listArticles`、`getArticle`、`listCategories`、`getStats` 等）
  或直接读响应式 `db`，数据来自后端缓存；启动时 `main.js` 先 `await boot()`（`GET /api/auth/me` + 拉取 9 张表数据）再挂载，首屏即有数据。
- **写**：所有增删改都调用 `src/api/blog.js` 的对应接口；成功后用返回记录更新 `db` 缓存，并按后端规则做本地同步
  （删除文章/博客的级联、删除分类文章归入未分类、评论增删重算 `n_re` 等）。
- **报错**：`http.js` 统一抛出带后端 `message` 的 `ApiError`，页面按场景用表单内联提示或 Toast 展示。
- **401**：除登录态恢复接口外，任何请求返回 401/40100 都会清空会话并跳转 `/login?redirect=...`。
- **分页**：首页文章列表已改为服务端分页（`HomeView.vue` 携带 `page`、`pageSize`、`cId`、`keyword`、`date`、`sort` 请求 `GET /api/articles`，根据返回的 `{ list, total }` 渲染列表与分页器）；侧栏等轻量同步读取仍走缓存。
- **点赞 / 收藏**：`useReactions` 调用 `reactionApi`（`GET` / `PUT /api/articles/:id/reactions`）读写后端 SQLite，访客身份由后端签发的 HttpOnly Cookie `myblog_vid` 自动维护。
- **撤销**：后端没有软删除，删除确认弹窗与 Toast 已去掉「撤销」入口。
