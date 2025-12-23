# GitHub 上传指南

项目已经初始化了 Git 仓库并创建了初始提交。现在按照以下步骤上传到 GitHub：

## 步骤 1：在 GitHub 上创建仓库

1. 登录 GitHub：https://github.com
2. 点击右上角的 **+** 号，选择 **New repository**
3. 填写仓库信息：
   - Repository name: `home-page`（或你喜欢的名字）
   - Description: `我的个人主页和博客`
   - 选择 **Public**（公开）或 **Private**（私有）
   - **不要**勾选 "Initialize this repository with a README"（我们已经有了）
4. 点击 **Create repository**

## 步骤 2：连接本地仓库到 GitHub

在终端执行以下命令（将 `你的用户名` 替换为你的 GitHub 用户名）：

```bash
cd /Users/puzhao/dev/home-page

# 添加远程仓库（替换为你的仓库地址）
git remote add origin https://github.com/你的用户名/home-page.git

# 或者使用 SSH（如果你配置了 SSH 密钥）
# git remote add origin git@github.com:你的用户名/home-page.git

# 推送到 GitHub
git push -u origin main
```

## 步骤 3：如果遇到认证问题

### 方法一：使用 Personal Access Token（推荐）

1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. 点击 **Generate new token (classic)**
3. 勾选 `repo` 权限
4. 生成后复制 token
5. 推送时使用 token 作为密码：
   ```bash
   git push -u origin main
   # Username: 你的GitHub用户名
   # Password: 粘贴你的token（不是密码）
   ```

### 方法二：使用 SSH 密钥（更安全）

1. 检查是否已有 SSH 密钥：
   ```bash
   ls -al ~/.ssh
   ```

2. 如果没有，生成新的 SSH 密钥：
   ```bash
   ssh-keygen -t ed25519 -C "your_email@example.com"
   # 按回车使用默认路径，可以设置密码或留空
   ```

3. 复制公钥：
   ```bash
   cat ~/.ssh/id_ed25519.pub
   ```

4. 添加到 GitHub：
   - GitHub → Settings → SSH and GPG keys → New SSH key
   - 粘贴公钥内容，保存

5. 使用 SSH 地址添加远程仓库：
   ```bash
   git remote set-url origin git@github.com:你的用户名/home-page.git
   git push -u origin main
   ```

## 步骤 4：验证上传

上传成功后，访问 `https://github.com/你的用户名/home-page` 应该能看到你的代码。

## 后续更新代码

以后修改代码后，使用以下命令更新 GitHub：

```bash
git add .
git commit -m "描述你的更改"
git push
```

## 常见问题

### 1. 推送被拒绝
```bash
# 如果远程仓库有内容，先拉取
git pull origin main --allow-unrelated-histories
# 解决冲突后
git push -u origin main
```

### 2. 忘记添加 .env 文件
`.env` 文件已经在 `.gitignore` 中，不会被上传（这是正确的，保护你的敏感信息）。

### 3. 需要更新 .gitignore
如果发现不应该上传的文件，编辑 `.gitignore` 后：
```bash
git rm --cached 文件名
git commit -m "更新 .gitignore"
git push
```

## 完成！

上传成功后，你就可以：
- 在服务器上使用 `git clone` 拉取代码
- 使用 GitHub 作为代码备份
- 与其他人分享你的项目

祝你使用愉快！🎉

