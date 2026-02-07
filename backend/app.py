from fastapi import FastAPI, HTTPException, Header, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer
from pydantic import BaseModel
import asyncpg
import bcrypt
import os
import uuid
from datetime import date, datetime
from typing import List, Dict
import asyncio
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Zyora Admin API", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://admin.zyoralabs.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Config
MASTER_KEY = os.getenv("MASTER_KEY", "zyora_master_2026_super_secret_key_xyz")
DB_URL = os.getenv("DATABASE_URL", "postgresql://postgres:password@localhost/zcode")

# Rate limits
RATE_LIMITS = {
    'free': 50,
    'hobby': 200,
    'pro': 1000,
    'business': 5000
}

pool = None

async def get_pool():
    global pool
    if pool is None:
        pool = await asyncpg.create_pool(DB_URL)
    return pool

# Models
class LoginRequest(BaseModel):
    email: str
    password: str

class CreateUser(BaseModel):
    email: str
    name: str
    tier: str = "free"
    model_name: str = "Zyora-DEV-32B"

class ApiKeyResponse(BaseModel):
    api_key: str
    user_id: int
    tier: str
    requests_limit: int

# GPU API Endpoints (Master key protected)
@app.post("/api/auth/validate")
async def validate_key(data: Dict, x_master_key: str = Header(None)):
    if x_master_key != MASTER_KEY:
        raise HTTPException(status_code=403, detail="Invalid master key")
    
    api_key = data["api_key"]
    pool = await get_pool()
    conn = await pool.acquire()
    
    try:
        row = await conn.fetchrow("""
            SELECT u.id, u.email, u.name, u.tier, u.model_name,
                   k.requests_today, k.rate_limit, k.active, k.last_reset
            FROM users u 
            JOIN api_keys k ON u.id = k.user_id 
            WHERE k.api_key = $1 AND k.active = true AND u.active = true
        """, api_key)
        
        if not row:
            raise HTTPException(status_code=401, detail="Invalid API key")
        
        # Reset daily if needed
        today = date.today()
        if row['last_reset'] != today:
            await conn.execute(
                "UPDATE api_keys SET requests_today = 0, last_reset = $1 WHERE api_key = $2",
                today, api_key
            )
            requests_today = 0
        else:
            requests_today = row['requests_today']
        
        return {
            "valid": True,
            "user_id": row['id'],
            "email": row['email'],
            "name": row['name'],
            "tier": row['tier'],
            "model_name": row['model_name'] or "Zyora-DEV-32B",
            "requests_used": requests_today,
            "requests_limit": RATE_LIMITS.get(row['tier'], row['rate_limit'])
        }
    finally:
        await pool.release(conn)

@app.post("/api/usage/increment")
async def increment_usage(data: Dict, x_master_key: str = Header(None)):
    if x_master_key != MASTER_KEY:
        raise HTTPException(status_code=403, detail="Invalid master key")
    
    api_key = data["api_key"]
    pool = await get_pool()
    conn = await pool.acquire()
    
    try:
        await conn.execute(
            "UPDATE api_keys SET requests_today = requests_today + 1 WHERE api_key = $1",
            api_key
        )
        return {"success": True}
    finally:
        await pool.release(conn)

@app.get("/api/usage/stats/{api_key}")
async def usage_stats(api_key: str, x_master_key: str = Header(None)):
    if x_master_key != MASTER_KEY:
        raise HTTPException(status_code=403, detail="Invalid master key")
    
    pool = await get_pool()
    conn = await pool.acquire()
    try:
        stats = await conn.fetchrow("""
            SELECT COUNT(*) as requests_today, 
                   COALESCE(SUM(tokens), 0) as tokens_today,
                   COALESCE(SUM(time_seconds), 0) as total_time_today
            FROM usage_logs 
            WHERE api_key = $1 AND DATE(timestamp) = CURRENT_DATE
        """, api_key)
        
        return {
            "requests_today": stats['requests_today'],
            "tokens_today": stats['tokens_today'],
            "total_time_today": round(stats['total_time_today'], 2)
        }
    finally:
        await pool.release(conn)

# Admin Dashboard Endpoints (Email/Password)
@app.post("/api/admin/login")
async def admin_login(data: LoginRequest):
    pool = await get_pool()
    conn = await pool.acquire()
    try:
        row = await conn.fetchrow(
            "SELECT id, email, name, password_hash FROM users WHERE email = $1 AND active = true",
            data.email
        )
        if not row or not row['password_hash']:
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        # Verify password (bcrypt)
        if not bcrypt.checkpw(data.password.encode(), row['password_hash'].encode()):
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        return {
            "success": True,
            "user": {
                "id": row['id'],
                "email": row['email'],
                "name": row['name']
            }
        }
    finally:
        await pool.release(conn)

# User Management (Admin only)
@app.post("/api/admin/users")
async def create_user(user: CreateUser):
    pool = await get_pool()
    conn = await pool.acquire()
    try:
        # Check if exists
        exists = await conn.fetchval("SELECT id FROM users WHERE email = $1", user.email)
        if exists:
            raise HTTPException(status_code=400, detail="User already exists")
        
        # Hash password (default)
        password_hash = bcrypt.hashpw("changeme123".encode(), bcrypt.gensalt()).decode()
        
        user_id = await conn.fetchval("""
            INSERT INTO users (email, name, tier, model_name, password_hash, active)
            VALUES ($1, $2, $3, $4, $5, true) RETURNING id
        """, user.email, user.name, user.tier, user.model_name, password_hash)
        
        # Create default API key
        api_key = f"zyora_{uuid.uuid4().hex[:32]}"
        limit = RATE_LIMITS.get(user.tier, 50)
        
        await conn.execute("""
            INSERT INTO api_keys (user_id, api_key, key_name, rate_limit, active)
            VALUES ($1, $2, $3, $4, true)
        """, user_id, api_key, "Default Key", limit)
        
        return {
            "success": True,
            "user_id": user_id,
            "api_key": api_key,
            "message": f"User created! API key: {api_key}"
        }
    finally:
        await pool.release(conn)

@app.get("/api/admin/users")
async def list_users():
    pool = await get_pool()
    conn = await pool.acquire()
    try:
        users = await conn.fetch("""
            SELECT u.id, u.email, u.name, u.tier, u.model_name, u.active,
                   COUNT(k.id) as key_count, SUM(k.requests_today) as total_usage
            FROM users u LEFT JOIN api_keys k ON u.id = k.user_id
            GROUP BY u.id ORDER BY u.created_at DESC
        """)
        return {"users": [dict(user) for user in users]}
    finally:
        await pool.release(conn)

@app.get("/health")
async def health():
    return {"status": "healthy", "service": "Zyora Admin API"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=9000)
