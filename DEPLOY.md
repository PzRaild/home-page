# 部署指南

本指南将帮助你将个人主页部署到云服务器上，让其他人可以通过网络访问。

## 一、服务器选择建议

### 推荐云服务商（国内）
1. **阿里云** - 稳定可靠，适合国内访问
2. **腾讯云** - 性价比高，学生有优惠
3. **华为云** - 新用户有优惠
4. **UCloud** - 价格实惠

### 推荐云服务商（国外）
1. **DigitalOcean** - 简单易用，$6/月起
2. **Vultr** - 全球节点多
3. **Linode** - 稳定可靠
4. **AWS Lightsail** - 亚马逊云，$3.5/月起

### 服务器配置建议
- **最低配置**：1核 CPU，1GB 内存，20GB 硬盘（适合个人使用）
- **推荐配置**：2核 CPU，2GB 内存，40GB 硬盘（更流畅）
- **操作系统**：Ubuntu 22.04 LTS 或 Ubuntu 20.04 LTS（推荐）

## 二、部署步骤

### 步骤 1：准备服务器

1. **购买服务器后，记录以下信息**：
   - 服务器 IP 地址
   - root 密码或 SSH 密钥

2. **连接到服务器**（使用 SSH）：
   ```bash
   ssh root@你的服务器IP
   # 或使用密钥
   ssh -i ~/.ssh/your_key.pem root@你的服务器IP
   ```

### 步骤 2：在服务器上安装必要软件

```bash
# 更新系统
apt update && apt upgrade -y

# 安装 Node.js（使用 NodeSource）
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# 验证安装
node --version  # 应该显示 v20.x.x
npm --version

# 安装 PM2（进程管理器）
npm install -g pm2

# 安装 Nginx（Web 服务器）
apt install -y nginx

# 安装 Git（用于拉取代码）
apt install -y git
```

### 步骤 3：上传项目到服务器

#### 方法一：使用 Git（推荐）

1. **在本地将代码推送到 Git 仓库**（GitHub/Gitee/GitLab）

2. **在服务器上克隆项目**：
   ```bash
   cd /var/www
   git clone https://github.com/你的用户名/home-page.git
   cd home-page
   ```

#### 方法二：使用 SCP 直接上传

在本地电脑执行：
```bash
# 打包项目（排除 node_modules）
tar -czf home-page.tar.gz --exclude='node_modules' --exclude='.next' --exclude='prisma/*.db' .

# 上传到服务器
scp home-page.tar.gz root@你的服务器IP:/var/www/

# 在服务器上解压
ssh root@你的服务器IP
cd /var/www
tar -xzf home-page.tar.gz
mv home-page.tar.gz home-page
cd home-page
```

### 步骤 4：在服务器上配置项目

```bash
cd /var/www/home-page

# 安装依赖
npm install

# 创建生产环境 .env 文件
cat > .env << EOF
DATABASE_URL="file:./prisma/prod.db"
NODE_ENV=production
EOF

# 初始化数据库
npx prisma generate
npx prisma db push

# 构建生产版本
npm run build
```

### 步骤 5：使用 PM2 启动应用

```bash
# 启动应用
pm2 start npm --name "home-page" -- start

# 设置开机自启
pm2 startup
pm2 save

# 查看状态
pm2 status
pm2 logs home-page
```

### 步骤 6：配置 Nginx 反向代理

```bash
# 创建 Nginx 配置文件
cat > /etc/nginx/sites-available/home-page << 'EOF'
server {
    listen 80;
    server_name 你的域名或IP;

    # 上传文件大小限制（相册功能需要）
    client_max_body_size 100M;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # 静态文件直接服务
    location /_next/static {
        proxy_pass http://localhost:3000;
        proxy_cache_valid 200 60m;
    }

    # 上传的文件
    location /uploads {
        alias /var/www/home-page/public/uploads;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
EOF

# 启用配置
ln -s /etc/nginx/sites-available/home-page /etc/nginx/sites-enabled/

# 测试配置
nginx -t

# 重启 Nginx
systemctl restart nginx
systemctl enable nginx
```

### 步骤 7：配置防火墙

```bash
# 允许 HTTP 和 HTTPS
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 22/tcp  # SSH
ufw enable
```

## 三、域名配置（可选但推荐）

### 1. 购买域名
- 国内：阿里云、腾讯云、万网
- 国外：Namecheap、GoDaddy、Cloudflare

### 2. 配置 DNS
在域名管理后台添加 A 记录：
- 主机记录：`@` 或 `www`
- 记录类型：`A`
- 记录值：你的服务器 IP

### 3. 配置 SSL 证书（HTTPS）

使用 Let's Encrypt 免费证书：

```bash
# 安装 Certbot
apt install -y certbot python3-certbot-nginx

# 获取证书（替换为你的域名）
certbot --nginx -d 你的域名.com -d www.你的域名.com

# 自动续期（已自动配置）
certbot renew --dry-run
```

更新 Nginx 配置以支持 HTTPS（Certbot 会自动更新）

## 四、安全建议

### 1. 修改 SSH 端口（可选）
```bash
# 编辑 SSH 配置
nano /etc/ssh/sshd_config
# 修改 Port 22 为其他端口，如 2222

# 重启 SSH
systemctl restart sshd
```

### 2. 禁用 root 登录，使用普通用户
```bash
# 创建新用户
adduser yourusername
usermod -aG sudo yourusername

# 配置 SSH 密钥登录（更安全）
```

### 3. 定期备份数据库
```bash
# 创建备份脚本
cat > /root/backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/root/backups"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

# 备份数据库
cp /var/www/home-page/prisma/prod.db $BACKUP_DIR/db_$DATE.db

# 备份上传的文件
tar -czf $BACKUP_DIR/uploads_$DATE.tar.gz /var/www/home-page/public/uploads

# 删除 7 天前的备份
find $BACKUP_DIR -type f -mtime +7 -delete
EOF

chmod +x /root/backup.sh

# 添加到 crontab（每天凌晨 2 点备份）
crontab -e
# 添加：0 2 * * * /root/backup.sh
```

## 五、日常维护

### 更新代码
```bash
cd /var/www/home-page
git pull
npm install
npx prisma generate
npx prisma db push
npm run build
pm2 restart home-page
```

### 查看日志
```bash
# PM2 日志
pm2 logs home-page

# Nginx 日志
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

### 重启服务
```bash
pm2 restart home-page
systemctl restart nginx
```

## 六、常见问题

### 1. 端口被占用
```bash
# 检查端口占用
netstat -tulpn | grep :3000
# 或
lsof -i :3000
```

### 2. 权限问题
```bash
# 确保文件权限正确
chown -R www-data:www-data /var/www/home-page/public/uploads
chmod -R 755 /var/www/home-page/public/uploads
```

### 3. 数据库迁移
```bash
cd /var/www/home-page
npx prisma db push
npx prisma generate
pm2 restart home-page
```

## 七、成本估算

- **服务器**：¥50-200/月（国内）或 $5-20/月（国外）
- **域名**：¥50-100/年
- **SSL 证书**：免费（Let's Encrypt）
- **总计**：约 ¥600-2500/年 或 $60-250/年

## 八、快速部署脚本

我为你准备了一个自动化部署脚本，可以简化部署过程：

```bash
# 在服务器上执行
curl -fsSL https://raw.githubusercontent.com/your-repo/deploy.sh | bash
```

（需要先创建这个脚本）

## 需要帮助？

如果遇到问题，可以：
1. 查看 PM2 日志：`pm2 logs home-page`
2. 查看 Nginx 错误日志：`tail -f /var/log/nginx/error.log`
3. 检查服务状态：`pm2 status` 和 `systemctl status nginx`

祝你部署顺利！🎉

