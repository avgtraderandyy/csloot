from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import os
from dotenv import load_dotenv

from app.routes import auth, wallet, transactions, game
from app.database import engine, Base
from app.models import user, transaction, spin  # Import all models

# Load environment variables
load_dotenv()

# Create database tables (only if database is available)
try:
    Base.metadata.create_all(bind=engine)
    print("✅ Database tables created successfully")
except Exception as e:
    print(f"⚠️  Database not available: {e}")
    print("📝 Running without database - some features will be limited")

app = FastAPI(
    title="CS Reskin API",
    description="FastAPI backend for CS Reskin with Solana integration",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["authentication"])
app.include_router(wallet.router, prefix="/api/wallet", tags=["wallet"])
app.include_router(transactions.router, prefix="/api/transactions", tags=["transactions"])
app.include_router(game.router, prefix="/api/game", tags=["game"])

@app.get("/")
async def root():
    return {"message": "CS Reskin API is running!"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "cs-reskin-api"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
