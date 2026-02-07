# Ubuntu Server Deployment Guide

## 1. Install PostgreSQL

```bash
sudo apt update
sudo apt install postgresql postgresql-contrib -y
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database and user
sudo -u postgres psql
```

In PostgreSQL:
```sql
CREATE DATABASE zcode;
CREATE USER zyora_admin WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE zcode TO zyora_admin;
\q
```

## 2. Setup Database

```bash
psql -U zyora_admin -d zcode -h localhost -f schema.sql
psql -U zyora_admin -d zcode -h localhost -f insert_test_data.sql
```

## 3. Backend Deployment

```bash
cd /opt
sudo mkdir zyora-admin
sudo chown $USER:$USER zyora-admin
cd zyora-admin

# Upload backend files
# Create .env
cat > backend/.env << EOF
MASTER_KEY=your_master_key_here
DATABASE_URL=postgresql://zyora_admin:your_secure_password@localhost/zcode
EOF

# Install dependencies
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Create systemd service:
```bash
sudo nano /etc/systemd/system/zyora-backend.service
```

```ini
[Unit]
Description=Zyora Admin Backend
After=network.target postgresql.service

[Service]
User=$USER
WorkingDirectory=/opt/zyora-admin/backend
Environment="PATH=/opt/zyora-admin/backend/venv/bin"
ExecStart=/opt/zyora-admin/backend/venv/bin/uvicorn app:app --host 0.0.0.0 --port 9000
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl start zyora-backend
sudo systemctl enable zyora-backend
sudo systemctl status zyora-backend
```

## 4. Frontend Deployment

```bash
cd /opt/zyora-admin/frontend

# Update API URL in lib/api.ts
sed -i 's|http://localhost:9000|https://api.yourdomain.com|g' lib/api.ts

# Install and build
npm install
npm run build

# Install PM2
sudo npm install -g pm2

# Start frontend
pm2 start npm --name "zyora-frontend" -- start
pm2 save
pm2 startup
```

## 5. Install Nginx

```bash
sudo apt install nginx -y
sudo systemctl start nginx
sudo systemctl enable nginx
```

Backend config `/etc/nginx/sites-available/api.yourdomain.com`:
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:9000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Frontend config `/etc/nginx/sites-available/admin.yourdomain.com`:
```nginx
server {
    listen 80;
    server_name admin.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable sites:
```bash
sudo ln -s /etc/nginx/sites-available/api.yourdomain.com /etc/nginx/sites-enabled/
sudo ln -s /etc/nginx/sites-available/admin.yourdomain.com /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 6. SSL with Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d api.yourdomain.com -d admin.yourdomain.com
```

## 7. Firewall

```bash
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

## 8. Monitoring

```bash
# Check backend
sudo systemctl status zyora-backend
curl http://localhost:9000/health

# Check frontend
pm2 status
pm2 logs zyora-frontend

# Check nginx
sudo systemctl status nginx
```
