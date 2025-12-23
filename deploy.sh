#!/bin/bash

# 个人主页自动部署脚本
# 使用方法：在服务器上执行 bash deploy.sh

set -e

echo "🚀 开始部署个人主页..."

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "📦 安装 Node.js..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    apt-get install -y nodejs
fi

echo "✅ Node.js 版本: $(node --version)"

# 检查 PM2
if ! command -v pm2 &> /dev/null; then
    echo "📦 安装 PM2..."
    npm install -g pm2
fi

# 检查 Nginx
if ! command -v nginx &> /dev/null; then
    echo "📦 安装 Nginx..."
    apt-get update
    apt-get install -y nginx
fi

# 安装依赖
echo "📦 安装项目依赖..."
npm install

# 创建生产环境配置
if [ ! -f .env ]; then
    echo "📝 创建 .env 文件..."
    cat > .env << EOF
DATABASE_URL="file:./prisma/prod.db"
NODE_ENV=production
EOF
fi

# 初始化数据库
echo "🗄️  初始化数据库..."
npx prisma generate
npx prisma db push

# 构建项目
echo "🔨 构建生产版本..."
npm run build

# 创建上传目录
mkdir -p public/uploads
chmod -R 755 public/uploads

# 启动应用
echo "🚀 启动应用..."
pm2 delete home-page 2>/dev/null || true
pm2 start npm --name "home-page" -- start
pm2 save

# 配置 PM2 开机自启
pm2 startup | grep -v "PM2" | bash || true

echo ""
echo "✅ 部署完成！"
echo ""
echo "📝 接下来需要："
echo "1. 配置 Nginx 反向代理（参考 DEPLOY.md）"
echo "2. 配置防火墙：ufw allow 80/tcp && ufw allow 443/tcp"
echo "3. 访问 http://你的服务器IP:3000 查看应用"
echo ""
echo "查看日志：pm2 logs home-page"
echo "重启应用：pm2 restart home-page"

