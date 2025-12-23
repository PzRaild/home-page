# 快速上传到 GitHub

## 方法一：使用 GitHub CLI（最简单）

在终端运行：

```bash
cd /Users/puzhao/dev/home-page

# 登录 GitHub（会打开浏览器）
gh auth login

# 创建仓库并推送
gh repo create home-page --public --source=. --remote=origin --push
```

## 方法二：手动创建仓库后推送

1. **在浏览器中创建仓库**：
   - 访问：https://github.com/new
   - 仓库名：`home-page`
   - 选择 Public
   - **不要**勾选任何初始化选项
   - 点击 "Create repository"

2. **在终端执行**（替换 `你的用户名`）：

```bash
cd /Users/puzhao/dev/home-page

# 添加远程仓库
git remote add origin https://github.com/你的用户名/home-page.git

# 推送代码
git push -u origin main
```

如果提示需要认证，使用 Personal Access Token：
- GitHub → Settings → Developer settings → Personal access tokens → Generate new token
- 勾选 `repo` 权限
- 推送时密码填 token（不是 GitHub 密码）

## 方法三：使用我创建的脚本

```bash
cd /Users/puzhao/dev/home-page
bash push-to-github.sh
```

脚本会自动处理登录和推送。

