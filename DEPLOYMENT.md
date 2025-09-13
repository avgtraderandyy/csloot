# Deployment Guide - CS Reskin

This guide covers deploying the CS Reskin application to Railway with PostgreSQL database and Solana integration.

## Prerequisites

- Railway account
- GitHub repository
- Solana RPC endpoint (for production)

## Railway Deployment

### 1. Backend Deployment

1. **Connect Repository to Railway**
   - Go to [Railway](https://railway.app)
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your repository

2. **Configure Backend Service**
   - Railway will auto-detect the backend (Python/FastAPI)
   - Set the root directory to `backend/`
   - Configure environment variables (see below)

3. **Add PostgreSQL Database**
   - In Railway dashboard, click "New" → "Database" → "PostgreSQL"
   - This will automatically provide a `DATABASE_URL` environment variable

### 2. Frontend Deployment

1. **Create Frontend Service**
   - In the same Railway project, click "New" → "GitHub Repo"
   - Select the same repository
   - Set root directory to `frontend/`
   - Railway will auto-detect React

2. **Configure Build Settings**
   - Build command: `npm run build`
   - Start command: `serve -s build -l $PORT`
   - Node version: 18

### 3. Environment Variables

#### Backend Environment Variables
```
DATABASE_URL=postgresql://... (auto-provided by Railway)
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
JWT_SECRET=your-super-secret-jwt-key
CORS_ORIGINS=https://your-frontend-domain.railway.app
```

#### Frontend Environment Variables
```
REACT_APP_API_URL=https://your-backend-domain.railway.app
REACT_APP_SOLANA_NETWORK=mainnet-beta
```

### 4. Custom Domains (Optional)

1. **Backend Domain**
   - Go to backend service settings
   - Click "Settings" → "Domains"
   - Add custom domain (e.g., `api.yourdomain.com`)

2. **Frontend Domain**
   - Go to frontend service settings
   - Click "Settings" → "Domains"
   - Add custom domain (e.g., `yourdomain.com`)

## Local Development

### Quick Start

1. **Clone and Setup**
   ```bash
   git clone <your-repo>
   cd cs-reskin
   cp env.example .env
   ```

2. **Start with Docker Compose**
   ```bash
   docker-compose up -d
   ```

3. **Access Applications**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - Database: localhost:5432

### Manual Setup

1. **Backend Setup**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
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

## Production Considerations

### Security
- Use strong JWT secrets
- Enable HTTPS only
- Validate all inputs
- Implement rate limiting
- Use environment variables for secrets

### Performance
- Enable database connection pooling
- Implement caching (Redis)
- Use CDN for static assets
- Optimize database queries

### Monitoring
- Set up Railway monitoring
- Add logging
- Implement health checks
- Monitor Solana RPC usage

## Troubleshooting

### Common Issues

1. **CORS Errors**
   - Check `CORS_ORIGINS` environment variable
   - Ensure frontend URL is included

2. **Database Connection Issues**
   - Verify `DATABASE_URL` is correct
   - Check if database is running

3. **Solana RPC Issues**
   - Verify RPC URL is accessible
   - Check rate limits
   - Consider using multiple RPC providers

4. **Build Failures**
   - Check Node.js version (18+)
   - Verify all dependencies are installed
   - Check for TypeScript errors

### Logs
- Backend logs: Railway dashboard → Backend service → Logs
- Frontend logs: Railway dashboard → Frontend service → Logs
- Database logs: Railway dashboard → Database service → Logs

## Support

For issues and questions:
- Check Railway documentation
- Review Solana documentation
- Check FastAPI documentation
- Review React documentation
