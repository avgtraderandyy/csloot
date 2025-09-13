from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.spin import Spin
from app.services.game_service import GameService
from pydantic import BaseModel
from typing import List, Dict

router = APIRouter()
game_service = GameService()

class SpinRequest(BaseModel):
    wallet_address: str
    spin_cost: float = 10.0

class SpinResponse(BaseModel):
    grid: List[Dict]
    winning_spot: int
    winning_tier: Dict
    winnings: float
    spin_cost: float
    new_credits: float

class TierInfo(BaseModel):
    name: str
    multiplier: float
    probability: float
    percentage: float
    color: str

@router.post("/spin", response_model=SpinResponse)
async def spin_game(
    spin_request: SpinRequest,
    db: Session = Depends(get_db)
):
    """
    Execute a game spin
    """
    try:
        # Execute spin first (this doesn't require database)
        spin_result = game_service.spin(spin_request.spin_cost)
        
        try:
            # Try to get user from database
            user = db.query(User).filter(User.wallet_address == spin_request.wallet_address).first()
            if not user:
                # Create user if not found
                user = User(
                    wallet_address=spin_request.wallet_address,
                    credits=1000,  # Default credits
                    inventory_value=0.0
                )
                db.add(user)
                db.commit()
                db.refresh(user)
                print(f"✅ Created new user with default credits: 1000")
                user_credits = 1000
            elif user.credits < 100:  # Give users more credits if they're low
                user.credits = 1000
                db.commit()
                db.refresh(user)
                print(f"✅ Refilled user credits to: 1000")
                user_credits = 1000
            else:
                user_credits = user.credits
                print(f"✅ User found with credits: {user_credits}")
            
            # Check if user has enough credits
            if user_credits < spin_request.spin_cost:
                raise HTTPException(status_code=400, detail="Insufficient credits")
            
            # Calculate new credits
            new_credits = user_credits - spin_request.spin_cost + spin_result["winnings"]
            
            # Update user credits
            user.credits = new_credits
            
            # Save spin record to database
            spin_record = Spin(
                user_id=user.id,
                wallet_address=spin_request.wallet_address,
                spin_cost=spin_request.spin_cost,
                winning_spot=spin_result["winning_spot"],
                winning_tier=spin_result["winning_tier"]["name"],
                weapon_name=spin_result["grid"][spin_result["winning_spot"]]["value"],
                winnings=spin_result["winnings"],
                multiplier=spin_result["winning_tier"]["multiplier"]
            )
            db.add(spin_record)
            
            db.commit()
            db.refresh(user)
            print(f"✅ Updated user credits and saved spin record: {new_credits}")
                
        except Exception as db_error:
            print(f"⚠️  Database error: {db_error}")
            # Use default credits if database fails
            user_credits = 1000
            if user_credits < spin_request.spin_cost:
                raise HTTPException(status_code=400, detail="Insufficient credits")
            new_credits = user_credits - spin_request.spin_cost + spin_result["winnings"]
            print(f"⚠️  Using fallback credits: {new_credits}")
        
        return SpinResponse(
            grid=spin_result["grid"],
            winning_spot=spin_result["winning_spot"],
            winning_tier=spin_result["winning_tier"],
            winnings=spin_result["winnings"],
            spin_cost=spin_result["spin_cost"],
            new_credits=new_credits
        )
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Spin error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/tiers", response_model=List[TierInfo])
async def get_tier_info():
    """
    Get information about all game tiers
    """
    return game_service.get_tier_info()

@router.get("/recent-spins")
async def get_recent_spins(
    limit: int = 50,
    db: Session = Depends(get_db)
):
    """
    Get recent spins for all players
    """
    try:
        spins = db.query(Spin).order_by(Spin.created_at.desc()).limit(limit).all()
        
        result = []
        for spin in spins:
            result.append({
                "id": spin.id,
                "wallet_address": spin.wallet_address,
                "spin_cost": spin.spin_cost,
                "winning_tier": spin.winning_tier,
                "weapon_name": spin.weapon_name,
                "winnings": spin.winnings,
                "multiplier": spin.multiplier,
                "created_at": spin.created_at.isoformat()
            })
        
        return {"spins": result}
        
    except Exception as e:
        print(f"❌ Error fetching recent spins: {e}")
        return {"spins": []}

@router.get("/validate-odds")
async def validate_odds():
    """
    Validate that the game odds are working correctly
    """
    return game_service.validate_odds()

@router.get("/grid")
async def get_new_grid():
    """
    Get a new game grid
    """
    try:
        grid = game_service.generate_grid()
        return {"grid": grid}
    except Exception as e:
        print(f"❌ Grid generation error: {e}")
        # Return a fallback grid if there's an error
        fallback_grid = []
        for i in range(16):
            fallback_grid.append({
                "id": i,
                "value": "Loading...",
                "tier": "loading",
                "multiplier": 0,
                "color": "from-gray-600 to-gray-800"
            })
        return {"grid": fallback_grid}
