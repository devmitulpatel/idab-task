# Deployment Guide

This guide covers deploying the Rota Management System to Vercel (frontend) and setting up the backend.

## Live Deployment

- **Frontend (Vercel)**: [https://idab-task.vercel.app](https://idab-task.vercel.app)
- **GitHub Repository**: [https://github.com/devmitulpatel/idab-task](https://github.com/devmitulpatel/idab-task)

## Frontend Deployment (Vercel)

### Prerequisites
- GitHub account
- Vercel account (free tier is sufficient)
- Backend API deployed and accessible

### Steps

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Select the repository

3. **Configure Project Settings**
   - **Framework Preset**: Vite
   - **Root Directory**: `./frontend` (leave empty if using root config)
   - **Build Command**: `npm run build` (runs from frontend directory automatically)
   - **Output Directory**: `dist`
   - **Install Command**: `npm install` (runs from frontend directory automatically)

4. **Set Environment Variables**
   In Vercel project settings, add:
   - `VITE_API_URL`: Your backend API URL (e.g., `https://your-api.com/api`)
     - For production, this should be your deployed backend URL
     - For preview deployments, you can use a staging backend URL

5. **Deploy**
   - Click "Deploy"
   - Vercel will build and deploy your frontend automatically

### Vercel Configuration

The `vercel.json` file in the root directory is already configured for:
- Building from the `frontend` directory
- Serving the Vite-built frontend
- Single Page Application (SPA) routing with rewrites

## Backend Deployment

The Laravel backend needs to be deployed separately. Options include:

### Option 1: Railway
1. Create account at [railway.app](https://railway.app)
2. New Project → Deploy from GitHub repo
3. Select backend directory
4. Set environment variables:
   - `APP_ENV=production`
   - `APP_DEBUG=false`
   - `APP_KEY` (generate with `php artisan key:generate`)
   - `DB_CONNECTION=postgresql` (Railway provides PostgreSQL)
   - Database credentials from Railway
5. Add build command: `composer install --optimize-autoloader --no-dev`
6. Add start command: `php artisan serve --host=0.0.0.0 --port=$PORT`
7. Run migrations: `php artisan migrate --force`

### Option 2: Render
1. Create account at [render.com](https://render.com)
2. New → Web Service → Connect GitHub
3. Settings:
   - Build Command: `cd backend && composer install --optimize-autoloader --no-dev`
   - Start Command: `cd backend && php artisan serve --host=0.0.0.0 --port=$PORT`
   - Environment: PHP
4. Add environment variables (same as Railway)
5. Add PostgreSQL database service
6. Connect database to web service

### Option 3: Traditional VPS
1. SSH into your server
2. Install PHP, Composer, Nginx/Apache
3. Clone repository
4. Configure `.env` file
5. Run `composer install --optimize-autoloader --no-dev`
6. Run `php artisan migrate --force`
7. Configure web server to point to `backend/public`
8. Set up SSL certificate

### Important Environment Variables for Backend

```env
APP_NAME="Rota Management"
APP_ENV=production
APP_KEY=base64:YOUR_GENERATED_KEY
APP_DEBUG=false
APP_URL=https://your-backend-url.com

DB_CONNECTION=mysql  # or postgresql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=your_database
DB_USERNAME=your_username
DB_PASSWORD=your_password

SANCTUM_STATEFUL_DOMAINS=idab-task.vercel.app
SESSION_DOMAIN=.idab-task.vercel.app
```

### CORS Configuration

Make sure your Laravel backend allows requests from your Vercel frontend:

In `backend/config/cors.php` or `backend/app/Http/Kernel.php`, ensure:
- `allowed_origins` includes your Vercel domain
- Or use `allowed_origins_patterns` to match `*.vercel.app`

### Scheduled Tasks

For production, set up a cron job or use the platform's scheduled task feature:

**Railway/Render Cron:**
```bash
* * * * * cd /path/to/backend && php artisan schedule:run >> /dev/null 2>&1
```

Or use platform-specific scheduled job features.

## Post-Deployment Checklist

- [ ] Backend API is accessible
- [ ] Frontend environment variable `VITE_API_URL` points to backend
- [ ] CORS is configured on backend
- [ ] Database migrations are run
- [ ] SSL certificates are configured (HTTPS)
- [ ] Scheduled tasks are set up
- [ ] Test authentication flow
- [ ] Test API endpoints from frontend

## Troubleshooting

### Frontend can't connect to backend
- Check `VITE_API_URL` in Vercel environment variables
- Verify CORS settings on backend
- Check browser console for CORS errors

### Build fails on Vercel
- Check build logs in Vercel dashboard
- Ensure all dependencies are in `package.json`
- Verify Node.js version (Vercel auto-detects, but can specify in `package.json`)

### Backend API errors
- Check Laravel logs: `storage/logs/laravel.log`
- Verify database connection
- Ensure migrations are run
- Check `.env` file is properly configured