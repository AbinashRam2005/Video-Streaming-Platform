# Video Streaming Platform

A full-stack video streaming platform built with React, Node.js, Express, and MongoDB.

## Features

- **Authentication**: JWT-based login/register with bcrypt password hashing
- **Video Upload**: Upload videos with multer (up to 500MB), auto-thumbnail generation via FFmpeg
- **Video Streaming**: Range-based HTTP streaming for smooth playback
- **Comments**: Add and view comments on videos
- **Likes**: Toggle like/dislike on videos
- **Dashboard**: View your uploaded videos, stats (views, likes, video count)
- **Search & Filter**: Full-text search and category filtering
- **Recommendations**: Personalized recommendations based on watch history
- **Dark Theme**: YouTube-inspired dark UI with Bootstrap 5

## Prerequisites

- **Node.js** v18+ (https://nodejs.org)
- **MongoDB** running locally on port 27017 (https://www.mongodb.com/try/download/community)
- **FFmpeg** (optional, for thumbnail generation) (https://ffmpeg.org/download.html)

## Installation

### Step 1: Install backend dependencies

```
cd video-streaming\server
npm install
```

### Step 2: Install frontend dependencies

```
cd video-streaming\client
npm install
```

### Step 3: Configure environment

Edit `server\.env` if needed:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/video-streaming
JWT_SECRET=super_secret_key_change_in_production
```

### Step 4: Start MongoDB

Make sure MongoDB is running. If installed as a service, it should already be running.
Otherwise:

```
mongod
```

### Step 5: Start the backend

```
cd video-streaming\server
npm run dev
```

Server runs at: **http://localhost:5000**

### Step 6: Start the frontend (in a new terminal)

```
cd video-streaming\client
npm run dev
```

Frontend runs at: **http://localhost:5173**

## API Endpoints

### Auth
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/profile` - Get current user profile (protected)

### Videos
- `POST /api/videos/upload` - Upload a video (protected, multipart/form-data)
- `GET /api/videos` - List all videos (supports `?search=`, `?category=`, `?page=`, `?limit=`)
- `GET /api/videos/:id` - Get video details (increments views)
- `DELETE /api/videos/:id` - Delete a video (protected, owner only)
- `GET /api/videos/stream/:id` - Stream video with range support
- `POST /api/videos/:id/like` - Toggle like on video (protected)

### Comments
- `POST /api/videos/comments` - Add comment (protected, body: `{ text, videoId }`)
- `GET /api/videos/comments/:videoId` - Get comments for a video

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/profile` - Update profile (protected)
- `POST /api/users/subscribe/:channelId` - Toggle subscribe (protected)
- `GET /api/users/dashboard` - Get dashboard stats (protected)

### Recommendations
- `GET /api/videos/recommended/:userId` - Get recommended videos based on watch history

## Sample Video Upload Test

### Using curl (from CMD):

1. **Register a user:**
```
curl -X POST http://localhost:5000/api/auth/register -H "Content-Type: application/json" -d "{\"username\":\"testuser\",\"email\":\"test@test.com\",\"password\":\"password123\"}"
```

2. **Login and copy the token:**
```
curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"test@test.com\",\"password\":\"password123\"}"
```

3. **Upload a video (replace TOKEN with your JWT):**
```
curl -X POST http://localhost:5000/api/videos/upload -H "Authorization: Bearer TOKEN" -F "video=@C:\path\to\video.mp4" -F "title=My First Video" -F "description=Testing upload" -F "category=Technology" -F "tags=test,demo"
```

4. **List all videos:**
```
curl http://localhost:5000/api/videos
```

5. **Health check:**
```
curl http://localhost:5000/api/health
```

## Project Structure

```
video-streaming/
├── client/                   # React frontend (Vite)
│   ├── src/
│   │   ├── components/       # Navbar, Sidebar, VideoCard, VideoPlayer
│   │   ├── pages/            # Home, Login, Register, Watch, Upload, Dashboard
│   │   ├── utils/            # API axios instance
│   │   ├── App.jsx           # Main app with routing
│   │   ├── main.jsx          # Entry point
│   │   └── index.css         # Global styles
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                   # Express backend
│   ├── controllers/          # authController, videoController, userController
│   ├── models/               # User, Video, Comment, History
│   ├── routes/               # authRoutes, videoRoutes, userRoutes
│   ├── middleware/            # authMiddleware (JWT)
│   ├── uploads/              # Uploaded video files
│   ├── app.js                # Express app entry
│   ├── package.json
│   └── .env                  # Environment variables
└── README.md
```

## Tech Stack

- **Frontend**: React 18, Vite, React Router v6, Axios, Bootstrap 5
- **Backend**: Node.js, Express, Mongoose, JWT, Multer, bcryptjs
- **Database**: MongoDB
- **Video**: HTML5 Video with HTTP Range streaming, FFmpeg for thumbnails
