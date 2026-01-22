GitHub mirror for code review and project showcase (primary development on GitLab).

# IELTEA - 雅思学习平台
基于荣誉证书配色主题的现代化雅思学习平台，支持听力、阅读、写作、口语四大模块的系统化学习。

## 功能特性

### 用户端
- 🔐 **用户认证系统** - 注册、登录功能
- 📅 **学习计划** - 可选择 15/30/45 天学习周期
- 📚 **四大模块** - Listening, Reading, Writing, Speaking
- 📝 **题目练习** - 支持答题、查看答案和解析
- ❌ **错题记录** - 自动记录错题，方便复习
- 🎮 **游戏化体验** - Day 标签动画，进度追踪

### 管理端
- ✍️ **内容管理** - Markdown 格式编辑内容
- 📊 **数据统计** - 用户数、内容数、完成数、错题数
- 🔍 **分类筛选** - 按模块查看和管理内容
- 👁️ **实时预览** - 编辑时可预览最终效果

## 技术栈

### 前端
- **React 18** - UI 框架
- **TypeScript** - 类型安全
- **Tailwind CSS** - 样式框架（金色/棕色主题）
- **Framer Motion** - 动画效果
- **React Router** - 路由管理
- **Axios** - HTTP 客户端
- **React Markdown** - Markdown 渲染

### 后端
- **Node.js + Express** - API 服务
- **PostgreSQL** - 数据库
- **JWT** - 身份验证
- **bcryptjs** - 密码加密

### 部署
- **Docker** - 容器化
- **Nginx** - 反向代理

## 快速开始

### 本地开发

1. **克隆项目**
```bash
git clone <your-repo-url>
cd ieltea
```

2. **配置环境变量**
```bash
cp .env.example .env
# 编辑 .env 文件，设置数据库密码和 JWT 密钥
```

3. **启动后端**
```bash
cd backend
npm install
npm run dev
```

4. **启动前端**
```bash
cd frontend
npm install
npm run dev
```


### 主要表
- `users` - 用户表
- `study_plans` - 学习计划表
- `content` - 内容表（题目和资料）
- `user_progress` - 用户进度表
- `wrong_answers` - 错题记录表

### 默认管理员账号
- Email: admin@ieltea.com
- Password: admin123
- **部署后请立即修改密码**

## API 接口

### 认证
- `POST /api/auth/register` - 注册
- `POST /api/auth/login` - 登录

### 学习计划
- `GET /api/study-plan` - 获取学习计划
- `POST /api/study-plan` - 创建/更新学习计划

### 内容
- `GET /api/content/:category/:day` - 获取指定内容
- `GET /api/content/:category` - 获取分类所有内容

### 进度
- `POST /api/progress/complete` - 标记完成
- `POST /api/progress/wrong-answer` - 记录错题
- `GET /api/progress/wrong-answers` - 获取错题列表

### 管理端（需要管理员权限）
- `GET /api/admin/content` - 获取所有内容
- `POST /api/admin/content` - 创建内容
- `PUT /api/admin/content/:id` - 更新内容
- `DELETE /api/admin/content/:id` - 删除内容
- `GET /api/admin/stats` - 获取统计数据

## 维护命令
```

### 备份数据库
```bash
docker exec ieltea-postgres pg_dump -U ieltea ieltea_db > backup_$(date +%Y%m%d).sql
```

### 恢复数据库
```bash
docker exec -i ieltea-postgres psql -U ieltea ieltea_db < backup.sql
```

## 配色方案

基于荣誉证书的金色/棕色主题：

- **Gold**: `#c99a42` (主要金色)
- **Bronze**: `#9a835f` (棕色)
- **渐变**: 从金色到棕色的优雅过渡

## 项目结构

```
ieltea/
├── backend/                 # 后端服务
│   ├── src/
│   │   ├── routes/         # API 路由
│   │   ├── middleware/     # 中间件
│   │   ├── db.ts          # 数据库连接
│   │   └── server.ts      # 服务入口
│   ├── sql/
│   │   └── init.sql       # 数据库初始化
│   ├── Dockerfile
│   └── package.json
├── frontend/               # 前端应用
│   ├── src/
│   │   ├── pages/         # 页面组件
│   │   ├── contexts/      # React Context
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml      # Docker 编排
└── README.md
```

## 常见问题

### 1. 无法连接数据库
检查 `DATABASE_URL` 环境变量是否正确配置。

### 2. 前端无法调用 API
确保 `VITE_API_URL` 正确设置，并且后端服务正在运行。

### 3. JWT Token 无效
检查 `JWT_SECRET` 环境变量在前后端是否一致。

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

## 联系方式

如有问题，请联系项目维护者。


## Development Workflow

- Primary development, CI, and experiments are conducted on GitLab.
- This GitHub repository serves as a **stable, review-oriented mirror**.
- Releases in this repository correspond to validated internal milestones.
