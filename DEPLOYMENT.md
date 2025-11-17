# Zoto Deployment Guide

This guide covers deploying the Zoto food delivery application with:
- **Backend (C++)**: Deployed to Railway
- **Frontend (Next.js)**: Deployed to Vercel

## Architecture

- **Backend**: C++ REST API server using cpp-httplib
- **Frontend**: Next.js with TypeScript and Tailwind CSS
- **Communication**: REST API over HTTP/HTTPS

## Backend Deployment (Railway)

### Prerequisites
- Railway account (https://railway.app)
- Git repository with your code

### Steps

1. **Push your code to a Git repository** (GitHub, GitLab, etc.)

2. **Create a new project on Railway**:
   - Go to https://railway.app
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Connect your repository

3. **Railway will automatically**:
   - Detect the Dockerfile
   - Build the C++ server
   - Deploy it

4. **Configure environment variables** (if needed):
   - Railway automatically sets `PORT` environment variable
   - The server is configured to use this

5. **Get your deployment URL**:
   - Railway will provide a URL like: `https://your-app.railway.app`
   - Note this URL for frontend configuration

### Railway Configuration

Railway uses the `Dockerfile` in the root directory:
```dockerfile
# Multi-stage build
FROM gcc:12 AS builder
# ... builds the server
FROM debian:bullseye-slim
# ... runs the server
```

The server listens on the port specified by the `PORT` environment variable (defaults to 8080).

## Frontend Deployment (Vercel)

### Prerequisites
- Vercel account (https://vercel.com)
- Git repository with your code

### Steps

1. **Update environment variable**:
   - In `frontend/.env.local`, add your Railway backend URL:
   ```bash
   NEXT_PUBLIC_API_URL=https://your-app.railway.app
   ```

2. **Deploy to Vercel**:
   - Go to https://vercel.com
   - Click "New Project"
   - Import your Git repository
   - Vercel will detect Next.js automatically

3. **Configure project settings**:
   - **Root Directory**: Set to `frontend`
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `.next` (default)

4. **Add environment variable**:
   - In Vercel project settings → Environment Variables
   - Add: `NEXT_PUBLIC_API_URL` = `https://your-railway-backend-url.railway.app`

5. **Deploy**:
   - Click "Deploy"
   - Vercel will build and deploy your frontend

### Alternative: One-click Vercel Deploy

You can also use Vercel CLI:

```bash
cd frontend
npm install -g vercel
vercel
```

Follow the prompts to deploy.

## Local Development

### Backend (C++)

1. **Install dependencies**:
   ```bash
   # On macOS
   brew install cmake

   # On Ubuntu/Debian
   sudo apt-get install cmake build-essential
   ```

2. **Build and run**:
   ```bash
   mkdir build
   cd build
   cmake ..
   cmake --build . --target zoto_server
   ./zoto_server
   ```

   Server will start on `http://localhost:8080`

### Frontend (Next.js)

1. **Install dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Set up environment**:
   ```bash
   # Create .env.local if it doesn't exist
   echo "NEXT_PUBLIC_API_URL=http://localhost:8080" > .env.local
   ```

3. **Run development server**:
   ```bash
   npm run dev
   ```

   Frontend will start on `http://localhost:3000`

## API Endpoints

The backend exposes the following endpoints:

- `GET /health` - Health check
- `GET /api/restaurants?location=<location>` - Search restaurants
- `POST /api/users` - Create a user
- `GET /api/users/:userId` - Get user details
- `POST /api/cart/select-restaurant` - Select restaurant
- `POST /api/cart/add-item` - Add item to cart
- `GET /api/cart/:userId` - Get user's cart
- `POST /api/checkout` - Checkout and pay

## Testing the Deployment

1. Open your Vercel frontend URL
2. Create a user account
3. Search for restaurants (try: "Delhi", "Kolkata", "Rajasthan")
4. Select a restaurant and add items to cart
5. Checkout and complete payment

## Sample Data

The backend includes sample restaurants:
- **Bikaner** in Delhi (Chole Bhature, Samosa)
- **Haldiram** in Kolkata (Raj Kachori, Noodles, Dhokla)
- **Dominos** in Rajasthan (Garlic Bread, Cheese Pizza, Cheese Dip)

## Troubleshooting

### Backend Issues

**Server won't start**:
- Check Railway logs for build errors
- Ensure all dependencies are included in the Dockerfile

**CORS errors**:
- The server includes CORS headers for all origins (`Access-Control-Allow-Origin: *`)
- Check if headers are being sent correctly

### Frontend Issues

**API calls failing**:
- Verify `NEXT_PUBLIC_API_URL` is set correctly in Vercel
- Check Railway backend is running (visit `/health` endpoint)
- Check browser console for detailed errors

**Build failures**:
- Ensure all dependencies are in `package.json`
- Check Vercel build logs for specific errors

### Connection Issues

**Frontend can't reach backend**:
- Verify the Railway URL is correct and accessible
- Test backend directly: `curl https://your-app.railway.app/health`
- Ensure HTTPS is used for production (not HTTP)

## Monitoring

### Railway
- View logs in Railway dashboard
- Monitor resource usage
- Check deployment status

### Vercel
- View deployment logs
- Monitor function invocations
- Check analytics

## Scaling

### Backend (Railway)
- Railway automatically handles scaling
- Upgrade plan for more resources if needed

### Frontend (Vercel)
- Vercel scales automatically
- Serverless architecture handles traffic spikes

## Security Notes

- The current implementation uses in-memory storage (data lost on restart)
- For production, consider adding:
  - Database for persistent storage
  - Authentication/authorization
  - Rate limiting
  - Input validation
  - HTTPS enforcement

## Cost Estimates

### Railway (Backend)
- Free tier: $5 free credits/month
- Estimated cost: ~$5-10/month for basic usage

### Vercel (Frontend)
- Free tier: Generous limits for hobby projects
- Estimated cost: Free for most use cases

## Support

For issues with:
- **Railway**: https://railway.app/help
- **Vercel**: https://vercel.com/support
- **This project**: Create an issue in your repository
