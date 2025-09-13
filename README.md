# CS Reskin - FastAPI + React + Solana

A full-stack web application with FastAPI backend, React frontend, and Solana wallet integration, designed for Railway deployment.

## Tech Stack

- **Backend**: FastAPI (Python)
- **Frontend**: React with TypeScript + Framer Motion
- **Database**: PostgreSQL
- **Deployment**: Railway
- **Blockchain**: Solana

## Project Structure

```
cs-reskin/
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/                # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── utils/
│   │   └── types/
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml       # Local development
└── railway.json            # Railway deployment config
```

## Getting Started

### Prerequisites

- Python 3.8+
- Node.js 18+
- Docker (optional, for local development)
- Railway account (for deployment)

### Quick Start with Docker

```bash
# Clone the repository
git clone <your-repo-url>
cd cs-reskin

# Copy environment variables
cp env.example .env

# Start all services
docker-compose up -d

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
```

### Manual Setup

1. **Backend Setup**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   uvicorn app.main:app --reload
   ```

2. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm start
   ```

3. **Database Setup**
   ```bash
   # Using Docker
   docker run --name postgres -e POSTGRES_DB=csreskin -e POSTGRES_USER=user -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:15
   ```

### Railway Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions.

1. Connect your GitHub repository to Railway
2. Add PostgreSQL database
3. Configure environment variables
4. Deploy both frontend and backend services

## Environment Variables

### Backend
- `DATABASE_URL`: PostgreSQL connection string
- `SOLANA_RPC_URL`: Solana RPC endpoint
- `JWT_SECRET`: JWT signing secret
- `CORS_ORIGINS`: Allowed CORS origins

### Frontend
- `REACT_APP_API_URL`: Backend API URL
- `REACT_APP_SOLANA_NETWORK`: Solana network (devnet/mainnet)

## Features

- 🔐 Solana wallet connection
- 💰 Transaction handling
- 💸 Withdrawal functionality
- 🎨 Smooth animations with Framer Motion
- 🚀 Railway deployment ready
- 📱 Responsive design
