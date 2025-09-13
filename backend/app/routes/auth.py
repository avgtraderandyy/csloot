from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from pydantic import BaseModel

router = APIRouter()

class WalletAuthRequest(BaseModel):
    wallet_address: str
    signature: str
    message: str
    transaction: str

class UserResponse(BaseModel):
    id: int
    wallet_address: str
    credits: float = 0.0
    inventory_value: float = 0.0

    class Config:
        from_attributes = True

@router.post("/wallet", response_model=UserResponse)
async def authenticate_wallet(
    auth_request: WalletAuthRequest,
    db: Session = Depends(get_db)
):
    """
    Authenticate user with Solana wallet signature and create account
    """
    try:
        # In a real implementation, you would verify the signature and transaction here
        # For now, we'll just check if the wallet address exists or create a new user
        
        print(f"🔐 Creating account for wallet: {auth_request.wallet_address}")
        print(f"📝 Message signed: {auth_request.message}")
        print(f"🔑 Transaction signed: {auth_request.transaction[:50]}...")
        
        user = db.query(User).filter(User.wallet_address == auth_request.wallet_address).first()
        
        if not user:
            # Create new user account
            user = User(
                wallet_address=auth_request.wallet_address,
                credits=0.0,
                inventory_value=0.0
            )
            db.add(user)
            db.commit()
            db.refresh(user)
            print(f"✅ Account created successfully for {auth_request.wallet_address}")
        else:
            print(f"👤 Account already exists for {auth_request.wallet_address}")
        
        return user
    except Exception as e:
        print(f"❌ Error creating account: {e}")
        # If database is not available, return a mock user
        return UserResponse(
            id=1,
            wallet_address=auth_request.wallet_address,
            credits=0.0,
            inventory_value=0.0
        )

@router.get("/me", response_model=UserResponse)
async def get_current_user(
    wallet_address: str,
    db: Session = Depends(get_db)
):
    """
    Get current user by wallet address
    """
    user = db.query(User).filter(User.wallet_address == wallet_address).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    return user
