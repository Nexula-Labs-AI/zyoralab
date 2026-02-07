# Zyora Admin Portal

Admin dashboard for managing Zyora AI platform users, API keys, and usage monitoring.

## Features

- 🔐 Secure admin authentication
- 👥 User management (create, view, manage)
- 🔑 API key generation and monitoring
- 📊 Usage tracking and analytics
- 🌙 Modern dark theme UI
- ⚡ Real-time data updates

## Tech Stack

**Backend:**
- FastAPI (Python)
- PostgreSQL
- AsyncPG
- Bcrypt for password hashing
- JWT authentication

**Frontend:**
- Next.js 14 (TypeScript)
- Tailwind CSS
- Montserrat font
- Lucide icons

## Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL 14+

### Backend Setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Create .env file
cp .env.example .env
# Edit .env with your database credentials

# Setup database
psql -U postgres -f schema.sql

# Run server
uvicorn app:app --host 0.0.0.0 --port 9000 --reload
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Visit http://localhost:3000

## Database Schema

- **users** - User accounts with tiers (free, hobby, pro, business)
- **api_keys** - API keys with rate limits and usage tracking
- **usage_logs** - Detailed usage statistics

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for complete Ubuntu server deployment guide.

## Default Credentials

Email: `info@zyoralabs.com`
Password: `Happyenjoy@123`

**⚠️ Change these in production!**

## License

Proprietary - Nexula Labs AI
