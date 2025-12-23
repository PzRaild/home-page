#!/bin/bash

# 快速上传到 GitHub 脚本

echo "🚀 准备上传项目到 GitHub..."

# 检查 GitHub CLI
if ! command -v gh &> /dev/null; then
    echo "📦 安装 GitHub CLI..."
    brew install gh
fi

# 检查登录状态
if ! gh auth status &> /dev/null; then
    echo "🔐 需要登录 GitHub..."
    echo "请在浏览器中完成登录"
    gh auth login --web
    echo "等待登录完成..."
    sleep 5
fi

# 检查是否已有远程仓库
if git remote get-url origin &> /dev/null; then
    echo "✅ 远程仓库已配置，直接推送..."
    git push -u origin main
else
    echo "📦 创建 GitHub 仓库并推送..."
    gh repo create home-page --public --source=. --remote=origin --push
fi

echo ""
echo "✅ 完成！"
echo "🌐 访问你的仓库："
gh repo view --web 2>/dev/null || echo "https://github.com/$(gh api user --jq .login)/home-page"

