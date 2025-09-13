#!/usr/bin/env python3
"""
Database Initialization Script for CS Reskin
Run this script to initialize the database with proper tables and sample data
"""

import os
import sys
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from app.database import Base
from app.models.user import User
from app.models.transaction import Transaction
from app.models.spin import Spin
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def init_database():
    """Initialize the database with tables and sample data"""
    
    # Get database URL from environment
    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        logger.error("❌ DATABASE_URL environment variable not set")
        logger.info("💡 Set DATABASE_URL to your PostgreSQL connection string")
        logger.info("   Example: postgresql://user:password@localhost:5432/csreskin")
        sys.exit(1)
    
    logger.info("🚀 Starting database initialization...")
    logger.info(f"📊 Database URL: {database_url.split('@')[1] if '@' in database_url else 'localhost'}")
    
    try:
        # Create engine
        engine = create_engine(database_url)
        
        # Test connection
        with engine.connect() as conn:
            result = conn.execute(text("SELECT version()"))
            version = result.fetchone()[0]
            logger.info(f"✅ Connected to PostgreSQL: {version}")
        
        # Create all tables
        logger.info("📋 Creating database tables...")
        Base.metadata.create_all(bind=engine)
        logger.info("✅ Tables created successfully")
        
        # Create session
        SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
        db = SessionLocal()
        
        try:
            # Check if we already have data
            existing_users = db.query(User).count()
            if existing_users > 0:
                logger.info(f"📊 Database already has {existing_users} users")
                logger.info("✅ Database initialization complete!")
                return
            
            # Create sample users for testing
            logger.info("👥 Creating sample users...")
            
            sample_users = [
                {
                    "wallet_address": "11111111111111111111111111111112",  # System Program
                    "credits": 100.0,
                    "inventory_value": 50.0
                },
                {
                    "wallet_address": "22222222222222222222222222222223",  # Token Program
                    "credits": 250.0,
                    "inventory_value": 75.0
                }
            ]
            
            for user_data in sample_users:
                user = User(**user_data)
                db.add(user)
            
            db.commit()
            logger.info("✅ Sample users created")
            
            # Create sample transactions
            logger.info("💰 Creating sample transactions...")
            
            # Get the created users
            users = db.query(User).all()
            if users:
                sample_transactions = [
                    {
                        "user_id": users[0].id,
                        "transaction_hash": "sample_tx_001",
                        "amount": 1.5,
                        "transaction_type": "deposit",
                        "status": "confirmed",
                        "from_address": "11111111111111111111111111111112",
                        "to_address": "11111111111111111111111111111112"
                    },
                    {
                        "user_id": users[1].id,
                        "transaction_hash": "sample_tx_002", 
                        "amount": 0.5,
                        "transaction_type": "withdrawal",
                        "status": "pending",
                        "from_address": "22222222222222222222222222222223",
                        "to_address": "22222222222222222222222222222223"
                    }
                ]
                
                for tx_data in sample_transactions:
                    transaction = Transaction(**tx_data)
                    db.add(transaction)
                
                db.commit()
                logger.info("✅ Sample transactions created")
            
            logger.info("🎉 Database initialization complete!")
            logger.info("📊 Summary:")
            logger.info(f"   - Users: {db.query(User).count()}")
            logger.info(f"   - Transactions: {db.query(Transaction).count()}")
            logger.info(f"   - Spins: {db.query(Spin).count()}")
            
        except Exception as e:
            logger.error(f"❌ Error creating sample data: {e}")
            db.rollback()
            raise
        finally:
            db.close()
            
    except Exception as e:
        logger.error(f"❌ Database initialization failed: {e}")
        sys.exit(1)

def verify_database():
    """Verify the database is properly initialized"""
    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        logger.error("❌ DATABASE_URL not set")
        return False
    
    try:
        engine = create_engine(database_url)
        SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
        db = SessionLocal()
        
        # Check tables exist
        user_count = db.query(User).count()
        transaction_count = db.query(Transaction).count()
        spin_count = db.query(Spin).count()
        
        logger.info("🔍 Database verification:")
        logger.info(f"   - Users: {user_count}")
        logger.info(f"   - Transactions: {transaction_count}")
        logger.info(f"   - Spins: {spin_count}")
        
        db.close()
        return True
        
    except Exception as e:
        logger.error(f"❌ Database verification failed: {e}")
        return False

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "verify":
        verify_database()
    else:
        init_database()
