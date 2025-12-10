# Chat Application

## Overview
A real-time chat application built with React (Vite) frontend and Node.js/Express backend with Socket.io for real-time messaging.

## Project Structure
```
├── frontend/          # React/Vite frontend application
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── pages/        # Page components
│   │   ├── store/        # Zustand state management
│   │   └── lib/          # Utilities and axios config
│   └── vite.config.js
├── backend/           # Express backend server
│   └── src/
│       ├── controllers/  # Route controllers
│       ├── models/       # Mongoose models
│       ├── routes/       # API routes
│       ├── lib/          # DB, socket, cloudinary config
│       └── middleware/   # Auth middleware
```

## Tech Stack
- **Frontend**: React 18, Vite, Tailwind CSS, DaisyUI, Zustand, Socket.io-client
- **Backend**: Node.js, Express, Socket.io, Mongoose, JWT
- **Database**: MongoDB (external)
- **Image Storage**: Cloudinary

## Ports
- Frontend: 5000 (exposed via Replit proxy)
- Backend: 3000 (internal, proxied through Vite)

## Required Environment Variables
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `CLOUDINARY_CLOUD_NAME` - Cloudinary cloud name
- `CLOUDINARY_API_KEY` - Cloudinary API key  
- `CLOUDINARY_API_SECRET` - Cloudinary API secret

## Running the Application
Both frontend and backend are managed via Replit workflows:
- Frontend workflow runs `npm run dev` on port 5000
- Backend workflow runs `npm run dev` on port 3000

## Recent Changes
- Configured Vite to use port 5000 with proxy to backend
- Updated CORS settings for Replit environment
- Set up Vite proxy for API and WebSocket connections
