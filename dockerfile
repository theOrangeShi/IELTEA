# 单阶段构建：前后端在一个镜像中
FROM node:18-alpine

# 安装 nginx 和 supervisor
RUN apk add --no-cache nginx supervisor

WORKDIR /app

# 复制根目录的 package files
COPY package*.json ./

# 安装根目录依赖 (concurrently)
RUN npm install --only=prod || true

# 复制前端代码
COPY frontend ./frontend

# 复制后端代码
COPY backend ./backend

# 安装后端依赖并编译
WORKDIR /app/backend
RUN npm install
RUN npm run build

# 安装前端依赖并编译
WORKDIR /app/frontend
RUN npm install
RUN npm run build

# 回到应用根目录
WORKDIR /app

# 复制 nginx 配置
COPY nginx.conf /etc/nginx/http.d/default.conf

# 复制 supervisor 配置
COPY supervisord.conf /etc/supervisord.conf

# 创建 uploads 目录
RUN mkdir -p /app/backend/uploads/audio /app/backend/uploads/images

# 暴露端口（80 用于 nginx）
EXPOSE 80

# 使用 supervisor 同时运行 nginx 和后端 Node.js
CMD ["supervisord", "-c", "/etc/supervisord.conf"]