from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.services.solana_service import SolanaService
from pydantic import BaseModel

router = APIRouter()

class WalletBalanceResponse(BaseModel):
    wallet_address: str
    balance: float
    sol_balance: float

class WalletInfoResponse(BaseModel):
    wallet_address: str
    public_key: str
    is_connected: bool

@router.get("/balance/{wallet_address}")
async def get_wallet_balance(
    wallet_address: str,
    db: Session = Depends(get_db)
):
    """
    Get wallet balance from Solana blockchain
    """
    try:
        solana_service = SolanaService()
        balance = await solana_service.get_balance(wallet_address)
        
        return WalletBalanceResponse(
            wallet_address=wallet_address,
            balance=balance,
            sol_balance=balance / 1e9  # Convert lamports to SOL
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/info/{wallet_address}")
async def get_wallet_info(
    wallet_address: str,
    db: Session = Depends(get_db)
):
    """
    Get wallet information
    """
    user = db.query(User).filter(User.wallet_address == wallet_address).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return WalletInfoResponse(
        wallet_address=wallet_address,
        public_key=wallet_address,
        is_connected=True
    )
