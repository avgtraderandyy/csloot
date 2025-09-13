from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.transaction import Transaction
from app.models.user import User
from app.services.solana_service import SolanaService
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

router = APIRouter()

class TransactionCreate(BaseModel):
    amount: float
    transaction_type: str
    to_address: Optional[str] = None

class TransactionResponse(BaseModel):
    id: int
    transaction_hash: str
    amount: float
    transaction_type: str
    status: str
    from_address: str
    to_address: str
    created_at: datetime

    class Config:
        from_attributes = True

@router.post("/create", response_model=TransactionResponse)
async def create_transaction(
    transaction_data: TransactionCreate,
    wallet_address: str,
    db: Session = Depends(get_db)
):
    """
    Create a new transaction
    """
    user = db.query(User).filter(User.wallet_address == wallet_address).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Generate a mock transaction hash (in real implementation, this would come from Solana)
    import hashlib
    import time
    mock_hash = hashlib.sha256(f"{wallet_address}{transaction_data.amount}{time.time()}".encode()).hexdigest()
    
    transaction = Transaction(
        user_id=user.id,
        transaction_hash=mock_hash,
        amount=transaction_data.amount,
        transaction_type=transaction_data.transaction_type,
        from_address=wallet_address,
        to_address=transaction_data.to_address or wallet_address,
        status="pending"
    )
    
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    
    return transaction

@router.get("/user/{wallet_address}", response_model=List[TransactionResponse])
async def get_user_transactions(
    wallet_address: str,
    db: Session = Depends(get_db)
):
    """
    Get all transactions for a user
    """
    user = db.query(User).filter(User.wallet_address == wallet_address).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    transactions = db.query(Transaction).filter(Transaction.user_id == user.id).all()
    return transactions

@router.post("/withdraw")
async def withdraw_funds(
    amount: float,
    wallet_address: str,
    db: Session = Depends(get_db)
):
    """
    Process withdrawal request
    """
    try:
        solana_service = SolanaService()
        
        # In a real implementation, you would:
        # 1. Verify user has sufficient balance
        # 2. Create transaction on Solana blockchain
        # 3. Update database with transaction details
        
        # For now, return a mock response
        return {
            "message": "Withdrawal request submitted",
            "amount": amount,
            "wallet_address": wallet_address,
            "status": "pending"
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
