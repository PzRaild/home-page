# 个人主页

一个基于 Next.js 的个人主页和博客系统，支持文章发布、编辑和管理。

## 技术栈

- **Next.js 14** - React 全栈框架
- **TypeScript** - 类型安全
- **Tailwind CSS** - 现代化 UI 样式
- **Prisma** - 数据库 ORM
- **SQLite** - 轻量级文件数据库
- **React Markdown** - Markdown 渲染

## 功能特性

- ✅ 文章创建、编辑、删除
- ✅ Markdown 支持
- ✅ 文章发布/草稿状态
- ✅ 响应式设计
- ✅ 暗色模式支持
- ✅ 文章列表和详情页
- ✅ 数据持久化（SQLite）

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 设置环境变量

复制 `.env.example` 为 `.env`：

```bash
cp .env.example .env
```

`.env` 文件内容：
```
DATABASE_URL="file:./prisma/dev.db"
```

### 3. 初始化数据库

```bash
npx prisma generate
npx prisma db push
```

### 4. 启动开发服务器

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看应用。

## 部署到云服务器

### 方式一：使用 PM2（推荐）

1. **在服务器上安装 Node.js 和 npm**

2. **克隆项目到服务器**

```bash
git clone <your-repo-url>
cd home-page
npm install
```

3. **设置环境变量**

创建 `.env` 文件：
```
DATABASE_URL="file:./prisma/prod.db"
```

4. **初始化数据库**

```bash
npx prisma generate
npx prisma db push
```

5. **构建生产版本**

```bash
npm run build
```

6. **安装 PM2**

```bash
npm install -g pm2
```

7. **使用 PM2 启动应用**

```bash
pm2 start npm --name "home-page" -- start
```

8. **设置 PM2 开机自启**

```bash
pm2 startup
pm2 save
```

9. **配置 Nginx（可选）**

创建 `/etc/nginx/sites-available/home-page`：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

启用配置：
```bash
sudo ln -s /etc/nginx/sites-available/home-page /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 方式二：使用 Docker

1. **创建 Dockerfile**

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npx prisma generate
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

2. **构建和运行**

```bash
docker build -t home-page .
docker run -d -p 3000:3000 --name home-page home-page
```

## 数据库管理

### 查看数据库内容

```bash
npm run db:studio
```

这会打开 Prisma Studio，你可以在浏览器中查看和编辑数据。

### 备份数据库

SQLite 数据库文件位于 `prisma/dev.db`（开发环境）或 `prisma/prod.db`（生产环境），直接复制该文件即可备份。

## 项目结构

```
home-page/
├── app/                    # Next.js App Router 页面
│   ├── api/               # API 路由
│   │   └── posts/         # 文章相关 API
│   ├── posts/             # 文章相关页面
│   ├── layout.tsx         # 根布局
│   ├── page.tsx           # 首页
│   └── globals.css        # 全局样式
├── lib/                   # 工具函数
│   └── prisma.ts          # Prisma 客户端
├── prisma/                # 数据库相关
│   └── schema.prisma      # 数据库模型
└── public/                # 静态资源
```

## 开发

### 添加新功能

- API 路由：在 `app/api/` 下创建新的路由文件
- 页面：在 `app/` 下创建新的页面文件
- 组件：可以创建 `components/` 目录存放可复用组件

### 数据库迁移

修改 `prisma/schema.prisma` 后，运行：

```bash
npx prisma db push
```

## 注意事项

1. **数据备份**：定期备份 `prisma/*.db` 文件
2. **环境变量**：生产环境不要将 `.env` 文件提交到 Git
3. **性能优化**：如果文章数量很多，可以考虑添加分页功能
4. **安全性**：当前版本没有用户认证，如需添加可以集成 NextAuth.js

## 许可证

MIT

