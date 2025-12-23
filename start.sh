#!/bin/bash

# 启动开发服务器

echo "🚀 启动开发服务器..."

# 检查 .env 文件
if [ ! -f .env ]; then
    echo "⚠️  未找到 .env 文件，正在创建..."
    echo 'DATABASE_URL="file:./prisma/dev.db"' > .env
fi

# 检查数据库是否已初始化
if [ ! -f prisma/dev.db ]; then
    echo "⚠️  数据库未初始化，正在初始化..."
    npx prisma generate
    npx prisma db push
fi

# 启动开发服务器
npm run dev

