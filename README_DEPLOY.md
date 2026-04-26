# Deploying to Vercel

This project is configured for seamless deployment on Vercel. Both the Node.js backend and React frontend are handled in a single repository using Vercel Serverless Functions and Static Builds.

## Deployment Steps

1. **Push to GitHub**: Push your project to a GitHub repository.
2. **Import to Vercel**:
   - Log in to your [Vercel Dashboard](https://vercel.com/dashboard).
   - Click "New Project" and import your repository.
3. **Configure Environment Variables**:
   In the Vercel project settings, add the following environment variables:
   - `MONGO_URI`: Your MongoDB connection string.
   - `SESSION_SECRET`: A secure random string for sessions.
   - `JWT_SECRET`: A secure random string for JWT tokens.
   - `NODE_ENV`: Set to `production`.
   - `FRONTEND_URL`: The URL of your deployed Vercel app (e.g., `https://your-app.vercel.app`).
4. **Deploy**: Click "Deploy". Vercel will automatically detect the `vercel.json` and build both the frontend and backend.

## Important Notes

### Image Uploads
Vercel serverless functions use a read-only filesystem (except for `/tmp`). The current implementation stores images in an `uploads` folder. **These images will not persist** between deployments or when the serverless function restarts.

For a production-ready application, it is highly recommended to:
- Use a cloud storage provider like **Cloudinary**, **AWS S3**, or **Google Cloud Storage** to handle property images.
- Update the `multer` configuration in `backend/routes/farmhouseRoutes.js` (or similar) to upload directly to your chosen cloud provider.

### CORS
The backend is configured to allow requests from `localhost` and your Vercel domain. Ensure you set the `FRONTEND_URL` environment variable to match your deployment URL.

## Configuration Details
- **Backend**: Served via `api/index.js` which wraps `backend/index.js`.
- **Frontend**: Built from the `frontend/` directory and served as static files.
- **Routing**: `/api/*` and `/uploads/*` are routed to the backend, while all other requests are handled by the React frontend.
