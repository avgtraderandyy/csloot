from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class Spin(Base):
    __tablename__ = "spins"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    wallet_address = Column(String(100), nullable=False)  # Solana wallet address
    spin_cost = Column(Float, nullable=False)  # Cost of the spin
    winning_spot = Column(Integer, nullable=False)  # Grid position that won
    winning_tier = Column(String(50), nullable=False)  # Tier name (e.g., "legendary", "miss")
    weapon_name = Column(String(100), nullable=False)  # Weapon name that won
    winnings = Column(Float, nullable=False)  # Credits won from this spin
    multiplier = Column(Float, nullable=False)  # Multiplier applied
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationship to user
    user = relationship("User", back_populates="spins")
    
    def __repr__(self):
        return f"<Spin(id={self.id}, user_id={self.user_id}, tier={self.winning_tier}, winnings={self.winnings})>"
