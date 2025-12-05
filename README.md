# Chat App - TypeScript + Vite + Redis ORM

A modern chat application built with TypeScript, React (Vite), Express, Socket.io, MongoDB, and Redis ORM.

## Features

- Real-time messaging with Socket.io
- User authentication (JWT)
- TypeScript for type safety
- Vite for fast development and builds
- Redis ORM for efficient user session management
- MongoDB for persistent data storage
- Clean, maintainable code structure

## Tech Stack

### Server
- Node.js + Express (TypeScript)
- Socket.io for real-time communication
- MongoDB with Mongoose
- Redis ORM Lite for session management
- JWT for authentication
- bcryptjs for password hashing

### Client
- React 18 with TypeScript
- Vite for build tooling
- React Router for navigation
- Socket.io Client for real-time updates
- React Toastify for notifications
- Tailwind CSS for styling

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- MongoDB instance
- Redis instance

### Server Setup

1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the server directory:
```env
PORT=8000
SOCKET_PORT=5000
CLIENT_URL=http://localhost:3000
URL=your_mongodb_connection_string
JWT_SECRET_KEY=your_jwt_secret_key
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_USERNAME=your_redis_username (optional)
REDIS_PASSWORD=your_redis_password (optional)
```

4. Build TypeScript:
```bash
npm run build
```

5. Start the server:
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

### Client Setup

1. Navigate to the client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The client will be available at `http://localhost:3000`

4. Build for production:
```bash
npm run build
```

## Project Structure

```
Chat_App/
├── server/
│   ├── src/
│   │   ├── app.ts              # Main server file
│   │   ├── db/
│   │   │   └── connection.ts   # MongoDB connection
│   │   └── models/
│   │       ├── Users.ts         # User model
│   │       ├── Conversations.ts # Conversation model
│   │       ├── Messages.ts     # Message model
│   │       └── RedisUser.ts    # Redis user model
│   ├── tsconfig.json
│   └── package.json
├── client/
│   ├── src/
│   │   ├── main.tsx            # Entry point
│   │   ├── App.tsx             # Main app component
│   │   ├── components/         # Reusable components
│   │   ├── modules/            # Feature modules
│   │   └── assets/            # Static assets
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/register` - Register a new user
- `POST /api/login` - Login user

### Conversations
- `POST /api/conversation` - Create a new conversation
- `GET /api/conversations/:userId` - Get all conversations for a user

### Messages
- `POST /api/message` - Send a message
- `GET /api/message/:conversationId` - Get messages for a conversation

### Users
- `GET /api/users/:userId` - Get all users except the current user

## Socket Events

### Client to Server
- `addUser` - Add user to active users list
- `sendMessage` - Send a message
- `sendNotification` - Send a notification

### Server to Client
- `getUsers` - Receive list of active users
- `getMessage` - Receive a new message
- `getNotification` - Receive a notification

## Development

### Server
- TypeScript compilation: `npm run build`
- Development mode: `npm run dev`
- Production mode: `npm start`

### Client
- Development server: `npm run dev`
- Build: `npm run build`
- Preview production build: `npm run preview`

## Notes

- Make sure MongoDB and Redis are running before starting the server
- Update the `.env` file with your actual database and Redis credentials
- The client expects the server to be running on `http://localhost:8000` and Socket.io on `http://localhost:5000`
