from sqlalchemy import Column, Integer, String, Float
from sqlalchemy.orm import relationship
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    wallet_address = Column(String, unique=True, index=True, nullable=False)
    credits = Column(Float, default=0.0, nullable=False)
    inventory_value = Column(Float, default=0.0, nullable=False)
    
    # Relationships
    transactions = relationship("Transaction", back_populates="user")
    spins = relationship("Spin", back_populates="user")
