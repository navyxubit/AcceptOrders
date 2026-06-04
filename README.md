# AcceptOrders — 跨境接单平台

> **"全球智慧，随需连接"** — *Global Talent, On Demand*

全栈跨境众包/外包服务平台 — 雇主发布任务、威客投标、Escrow 资金托管、分阶段验收付款、双向评价的完整闭环。

---

## 📌 项目状态

```
阶段：        需求定义 ████████████████████ 100%
技术设计：    █████████████████░░░░░  85%
代码实现：    ██████████████████░░░░  90%
```

| 维度 | 现状 |
|------|------|
| **后端** | Go + Gin · 24 API 端点 · 7 张表 · Wire DI · JWT 鉴权 |
| **前端** | Next.js 14 · 16 路由 · i18n 双语 · TanStack Query · Zustand |
| **数据库** | PostgreSQL 16 + Redis 7 · Docker Compose |
| **CI/CD** | GitHub Actions · Dockerfile × 2 |

---

## 🚀 快速启动

```bash
# 1. 启动基础设施
docker compose up -d

# 2. 数据库迁移
cd backend
go run github.com/golang-migrate/migrate/v4/cmd/migrate@latest \
  -path migrations -database "postgres://acceptorders:acceptorders_dev@localhost:5432/acceptorders?sslmode=disable" up

# 3. 演示数据
go run ./cmd/seed/

# 4. 启动后端
go run ./cmd/server/          # → http://localhost:8080

# 5. 启动前端
cd ../web && npm install && npm run dev   # → http://localhost:3000
```

> 详细说明见 [SETUP.md](./SETUP.md)

---

## 🏗️ 技术栈

| 层 | 技术 |
|------|------|
| 后端语言 | Go 1.23 |
| HTTP 框架 | Gin |
| 数据库 | PostgreSQL 16 + sqlx |
| 缓存 | Redis 7 |
| 鉴权 | JWT (Access 15m + Refresh 7d) |
| DI | Google Wire (编译时) |
| 前端框架 | Next.js 14 (App Router) |
| UI | Tailwind CSS + Heroicons |
| 状态管理 | TanStack Query + Zustand |
| 国际化 | next-intl (en-US / zh-CN) |
| 部署 | Docker + Docker Compose |

---

## 📡 API 端点 (24)

| # | 方法 | 路径 | 鉴权 |
|---|------|------|------|
| 1 | POST | `/api/v1/auth/register` | — |
| 2 | POST | `/api/v1/auth/login` | — |
| 3 | POST | `/api/v1/auth/refresh` | — |
| 4 | GET | `/api/v1/users/me` | JWT |
| 5 | GET | `/api/v1/tasks` | — |
| 6 | GET | `/api/v1/tasks/:id` | — |
| 7 | POST | `/api/v1/tasks` | JWT |
| 8 | GET | `/api/v1/tasks/my` | JWT |
| 9 | GET | `/api/v1/categories` | — |
| 10 | POST | `/api/v1/tasks/:id/bids` | JWT |
| 11 | GET | `/api/v1/tasks/:id/bids` | — |
| 12 | GET | `/api/v1/bids/my` | JWT |
| 13 | PUT | `/api/v1/bids/:id/accept` | JWT |
| 14 | POST | `/api/v1/escrows` | JWT |
| 15 | GET | `/api/v1/escrows/:taskId` | JWT |
| 16 | POST | `/api/v1/escrows/:id/release` | JWT |
| 17 | POST | `/api/v1/escrows/:id/refund` | JWT |
| 18 | POST | `/api/v1/reviews` | JWT |
| 19 | GET | `/api/v1/reviews/:userId` | — |
| 20 | GET | `/api/v1/notifications` | JWT |
| 21 | GET | `/api/v1/notifications/unread-count` | JWT |
| 22 | PATCH | `/api/v1/notifications/:id/read` | JWT |
| 23 | GET | `/api/v1/health` | — |

---

## 🔗 交易闭环

```
注册 → 登录 → 浏览任务 → 投标(5%保证金) → 雇主选标
→ Escrow 自动创建(4321分阶段) → 逐阶段验收释放资金
→ 全额释放 → 双向评价 → 信誉分更新
```

---

## 📂 项目结构

```
AcceptOrders/
├── .github/workflows/ci.yml       # CI/CD
├── docker-compose.yml             # PG 16 + Redis 7
├── SETUP.md                       # 启动指南
├── docs/                          # 21 份产品/技术文档
├── backend/
│   ├── cmd/server/main.go         # 服务入口
│   ├── cmd/seed/main.go           # 演示数据
│   ├── internal/
│   │   ├── domain/                # 7 个领域实体
│   │   ├── application/           # 6 个应用服务
│   │   ├── infrastructure/        # PG 仓库 + JWT
│   │   └── interfaces/rest/       # Gin 路由 + 中间件
│   ├── migrations/                # 7 个 up + 7 down
│   └── Dockerfile
└── web/
    ├── app/[locale]/              # 16 条 i18n 路由
    ├── components/ui/             # 6 个共享组件
    ├── lib/api/                   # 客户端 + hooks
    ├── stores/                    # Zustand
    ├── messages/                  # en-US + zh-CN
    └── Dockerfile
```

---

## 📄 文档

21 份完整的产品与技术文档位于 `docs/` 目录，覆盖产品愿景、订单类型、保证金体系、Escrow 托管、会员体系、信誉体系、支付结算、通知体系、用户认证、API 设计、数据库设计、前端架构、部署运维等全部模块。

---

## 📊 构建

```bash
go build ./cmd/server/   # ✅ 后端
npm run build            # ✅ 前端 (16 routes)
```

## 📄 许可

待定
