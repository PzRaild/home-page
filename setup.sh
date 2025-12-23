#!/bin/bash

# 个人主页项目初始化脚本

echo "🚀 开始初始化个人主页项目..."

# 检查 Node.js 是否安装
if ! command -v node &> /dev/null; then
    echo "❌ 未检测到 Node.js，请先安装 Node.js"
    echo "   安装方法："
    echo "   - macOS: brew install node"
    echo "   - 或访问: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js 版本: $(node --version)"
echo "✅ npm 版本: $(npm --version)"

# 创建 .env 文件（如果不存在）
if [ ! -f .env ]; then
    echo "📝 创建 .env 文件..."
    echo 'DATABASE_URL="file:./prisma/dev.db"' > .env
    echo "✅ .env 文件已创建"
else
    echo "✅ .env 文件已存在"
fi

# 安装依赖
echo "📦 安装依赖包..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ 依赖安装失败"
    exit 1
fi

# 初始化数据库
echo "🗄️  初始化数据库..."
npx prisma generate
npx prisma db push

if [ $? -ne 0 ]; then
    echo "❌ 数据库初始化失败"
    exit 1
fi

echo ""
echo "✅ 初始化完成！"
echo ""
echo "现在可以运行以下命令启动开发服务器："
echo "   npm run dev"
echo ""
echo "然后在浏览器中打开: http://localhost:3000"

