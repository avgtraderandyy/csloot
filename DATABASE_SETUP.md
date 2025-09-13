# Database Setup Guide - CS Reskin

This guide covers setting up the PostgreSQL database for CS Reskin, both locally and on Railway.

## 🗄️ Database Schema

The database includes the following tables:

### Users Table
- `id` - Primary key
- `wallet_address` - Solana wallet address (unique)
- `username` - Generated username
- `email` - Optional email
- `credits` - Game credits (default: 0.0)
- `inventory_value` - Total inventory value (default: 0.0)
- `is_active` - Account status
- `created_at` - Account creation timestamp
- `updated_at` - Last update timestamp

### Transactions Table
- `id` - Primary key
- `user_id` - Foreign key to users table
- `transaction_hash` - Solana transaction hash
- `amount` - Transaction amount
- `transaction_type` - deposit/withdrawal/transfer
- `status` - pending/confirmed/failed
- `from_address` - Sender wallet address
- `to_address` - Recipient wallet address
- `created_at` - Transaction timestamp
- `updated_at` - Last update timestamp

## 🚀 Local Development Setup

### Quick Start
```bash
# Initialize local database with Docker
./init_local_db.sh
```

This will:
1. Start PostgreSQL container
2. Create database tables
3. Add sample data
4. Set up environment variables

### Manual Setup
```bash
# 1. Start PostgreSQL
docker run --name cs-reskin-postgres \
    -e POSTGRES_DB=csreskin \
    -e POSTGRES_USER=user \
    -e POSTGRES_PASSWORD=password \
    -p 5432:5432 \
    -d postgres:15

# 2. Set environment variable
export DATABASE_URL="postgresql://user:password@localhost:5432/csreskin"

# 3. Initialize database
cd backend
python init_database.py
```

## ☁️ Railway Production Setup

### 1. Add PostgreSQL to Railway
1. Go to your Railway project dashboard
2. Click "New" → "Database" → "PostgreSQL"
3. Railway will automatically provide `DATABASE_URL`

### 2. Initialize Database
```bash
# Run the Railway initialization script
./railway_init.sh
```

Or manually:
```bash
# Set DATABASE_URL environment variable
export DATABASE_URL="postgresql://[railway-provided-url]"

# Initialize database
cd backend
python init_database.py
```

## 🔧 Database Management

### Verify Database
```bash
# Check if database is properly initialized
cd backend
python init_database.py verify
```

### Reset Database
```bash
# Drop and recreate all tables
cd backend
python -c "
from app.database import engine, Base
Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)
print('Database reset complete')
"
```

### Connect to Database
```bash
# Local PostgreSQL
docker exec -it cs-reskin-postgres psql -U user -d csreskin

# Railway PostgreSQL (replace with your connection string)
psql "postgresql://user:password@host:port/database"
```

## 📊 Sample Queries

### Check Users
```sql
SELECT id, wallet_address, username, credits, inventory_value, created_at 
FROM users 
ORDER BY created_at DESC;
```

### Check Transactions
```sql
SELECT t.id, u.username, t.amount, t.transaction_type, t.status, t.created_at
FROM transactions t
JOIN users u ON t.user_id = u.id
ORDER BY t.created_at DESC;
```

### User Statistics
```sql
SELECT 
    COUNT(*) as total_users,
    SUM(credits) as total_credits,
    SUM(inventory_value) as total_inventory_value,
    AVG(credits) as avg_credits
FROM users;
```

## 🚨 Troubleshooting

### Common Issues

1. **Connection Refused**
   - Check if PostgreSQL is running
   - Verify DATABASE_URL is correct
   - Check firewall/port settings

2. **Permission Denied**
   - Verify database user permissions
   - Check if database exists

3. **Table Already Exists**
   - Database is already initialized
   - Use reset command if needed

### Logs
- Local: Check Docker logs with `docker logs cs-reskin-postgres`
- Railway: Check Railway dashboard logs

## 🔄 Migration

When updating the database schema:

1. **Backup existing data** (if needed)
2. **Update models** in `backend/app/models/`
3. **Run migration** or reset database
4. **Test thoroughly** before deploying

## 📝 Environment Variables

Required environment variables:
- `DATABASE_URL` - PostgreSQL connection string
- `SOLANA_RPC_URL` - Solana RPC endpoint
- `JWT_SECRET` - JWT signing secret
- `CORS_ORIGINS` - Allowed CORS origins

## 🎮 Game Integration

The database is designed to support:
- **User accounts** linked to Solana wallets
- **Credit system** for in-game currency
- **Inventory tracking** for game items
- **Transaction history** for all wallet activity
- **Real-time updates** for game state

Ready to build your CS Reskin game! 🚀
