# AcceptOrders — 开发环境启动指南

## 前置条件

- **Go** 1.22+ (`go version`)
- **Node.js** 18+ (`node -v`)
- **Docker** + Docker Compose (`docker compose version`)
- **golang-migrate CLI** (`go install -tags 'postgres' github.com/golang-migrate/migrate/v4/cmd/migrate@latest`)

## 1. 启动基础设施（PostgreSQL + Redis）

```bash
# 在项目根目录
docker compose up -d

# 等待 PostgreSQL 就绪（约 10 秒）
docker compose ps
```

## 2. 运行数据库迁移

```bash
cd backend

migrate -path migrations \
  -database "postgres://acceptorders:acceptorders_dev@localhost:5432/acceptorders?sslmode=disable" \
  up
```

## 3. 启动 Go 后端

```bash
cd backend
go run ./cmd/server/

# 输出:
# [Server] Starting on :8080
# [DB] PostgreSQL connected successfully
```

### 验证 API

```bash
# Health check
curl http://localhost:8080/health

# 注册
curl -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"account_type":"FREELANCER","email":"test@example.com","password":"Test1234"}'

# 登录
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test1234"}'

# 获取用户信息（用返回的 access_token 替换）
curl http://localhost:8080/api/v1/users/me \
  -H "Authorization: Bearer <access_token>"
```

## 4. 启动前端

```bash
cd web
npm install   # 首次运行
npm run dev

# 输出:
# Local: http://localhost:3000
```

## 5. 端到端验证流程

1. 打开 `http://localhost:3000`
2. 点击 **Sign Up** → 选择角色 → 填写邮箱密码 → 提交
3. 自动跳转到 Dashboard（Navbar 显示用户头像 + 登出按钮）
4. 点击 **Log Out** → 回到首页
5. 点击 **Log In** → 用刚才的账号登录 → 自动跳转到 Dashboard

## 目录结构

```
AcceptOrders/
├── docker-compose.yml          # PG 16 + Redis 7
├── backend/
│   ├── cmd/server/main.go      # Go 入口
│   ├── internal/               # DDD 分层代码
│   ├── migrations/             # SQL 迁移
│   └── .env                    # 环境变量
├── web/
│   ├── app/[locale]/           # Next.js App Router (i18n)
│   ├── components/             # 共享 UI 组件
│   ├── lib/api/                # API 客户端 + Query hooks
│   ├── stores/                 # Zustand stores
│   └── messages/               # i18n 翻译文件
└── docs/                       # 产品 + 技术文档
```

## 常见问题

### PostgreSQL 连接失败
确保 Docker 容器运行中：`docker compose ps`
检查密码：`acceptorders_dev`

### Go 编译错误
```bash
cd backend
GOPROXY=https://goproxy.cn,direct go mod tidy
```

### 前端 API 请求失败
检查 `web/lib/api/client.ts` 中 `BASE_URL` 是否正确（默认 `http://localhost:8080/api/v1`）
