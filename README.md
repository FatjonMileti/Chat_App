# Realtime Chat App

A full-stack real-time messaging application built with React, Vite, Tailwind CSS, daisyUI, Zustand, TanStack Query, Express, Socket.IO, MongoDB (Mongoose), Redis (with automatic in-memory fallback), and Cloudinary.

![Chat App Screenshot](frontend/public/screenshot-for-readme.png)

## Features

- **Authentication & security**: Sign up, login, logout, and session checks using JWT stored in `HttpOnly`, `SameSite=Strict` cookies (with `Authorization: Bearer <token>` support for API/native clients), `bcryptjs` password hashing, and Helmet CSP headers.
- **Real-time messaging**: Instant one-to-one messaging powered by Socket.IO with JWT-authenticated socket handshakes.
- **Online presence & multi-tab support**: Live online user status tracked per socket in Redis (with automatic in-memory fallback when Redis is unconfigured or unavailable).
- **Typing indicators**: Throttled real-time typing/stop-typing indicators in both the chat header and sidebar.
- **Unread counts & read receipts**: Server-aggregated unread message badges, live mark-as-read (`PATCH /api/messages/read/:id`), and read receipt checkmarks (`Sent` / `Read`).
- **Image sharing & profile avatars**: Base64 image uploads validated by MIME type and size (up to 5 MB client-side, 10 MB API body limit), stored on Cloudinary.
- **Contact search & online filter**: Search contacts by name or email and filter to online users only.
- **Themes & responsive UI**: 32 daisyUI themes with live preview, persisted in `localStorage`, plus a mobile-friendly chat layout.

## Tech Stack

### Backend
- Node.js (ES Modules) + Express 4
- Socket.IO 4 (JWT-authenticated connections)
- MongoDB with Mongoose 8
- Redis (`redis-orm-lite`) with in-memory fallback for socket presence tracking
- Cloudinary for profile and message image storage
- `jsonwebtoken`, `bcryptjs`, `cookie-parser`, `cors`, `helmet`, `dotenv`

### Frontend
- React 18 + Vite 5
- React Router 6
- Zustand 5 (auth/socket, chat, theme stores)
- TanStack Query 5 + Axios
- React Hook Form + Zod 4 (inline form validation)
- Tailwind CSS 3 + daisyUI 4 + Lucide Icons
- `react-hot-toast` & `socket.io-client`

## Project Structure

```text
Chat_App/
├── package.json                       # Root build & start scripts
├── backend/
│   ├── package.json
│   └── src/
│       ├── index.js                   # Express app, middleware, SPA fallback, startup
│       ├── controllers/
│       │   ├── auth.controller.js     # Signup, login, logout, profile update, checkAuth
│       │   └── message.controller.js  # Sidebar users, messages, mark-as-read, sendMessage
│       ├── lib/
│       │   ├── cloudinary.js          # Cloudinary config
│       │   ├── db.js                  # MongoDB connection
│       │   ├── redis.js               # Redis initialization & connection state
│       │   ├── socket.js              # Socket.IO server, JWT auth, presence & typing events
│       │   └── utils.js               # JWT & cookie helpers
│       ├── middleware/
│       │   └── auth.middleware.js     # Route protection (cookie or Bearer token)
│       ├── models/
│       │   ├── message.model.js       # Message schema + compound indexes
│       │   ├── RedisUser.js           # Redis model for active sockets
│       │   └── user.model.js          # User schema
│       ├── routes/
│       │   ├── auth.route.js          # /api/auth routes
│       │   └── message.route.js       # /api/messages routes
│       ├── seeds/
│       │   └── user.seed.js           # Idempotent demo user seed script
│       └── sevices/
│           └── socket-user.service.js # Socket tracking (Redis + in-memory fallback)
└── frontend/
    ├── package.json
    ├── vite.config.js                 # Vite config & /api + /socket.io proxy
    └── src/
        ├── App.jsx                    # Routes & auth gating
        ├── main.jsx                   # Entry point (StrictMode, QueryClient, Router)
        ├── api/authApi.ts             # Auth API helpers
        ├── hooks/useAuthQueries.ts    # TanStack Query auth hooks
        ├── lib/
        │   ├── axios.js               # Axios instance (baseURL: /api, withCredentials)
        │   └── utils.js               # Message timestamp formatter
        ├── store/
        │   ├── useAuthStore.js        # Auth user, onlineUsers, socket lifecycle
        │   ├── useChatStore.js        # Users, messages, typing state, socket subscriptions
        │   └── useThemeStore.js       # Persisted daisyUI theme
        ├── pages/
        │   ├── HomePage.jsx
        │   ├── LoginPage.jsx
        │   ├── SignUpPage.jsx
        │   ├── ProfilePage.jsx
        │   ├── SettingsPage.jsx
        │   └── schemas.js             # Zod validation schemas
        └── components/
            ├── AuthLayout.jsx
            ├── ChatContainer.jsx
            ├── ChatHeader.jsx
            ├── MessageInput.jsx
            ├── Navbar.jsx
            ├── NoChatSelected.jsx
            ├── Sidebar.jsx
            └── skeletons/
```

## Prerequisites

- Node.js v18 or higher
- MongoDB database (local or Atlas)
- Cloudinary account (for profile picture and chat image uploads)
- Redis instance *(optional — falls back to in-memory socket tracking if omitted or unavailable)*

## Environment Variables

Create a `.env` file in `backend/` with the following variables:

```env
# Server
PORT=3000
NODE_ENV=development
# Optional: comma-separated allowed origins for CORS & Socket.IO
CLIENT_URL=http://localhost:5000

# MongoDB (required)
MONGODB_URI=your_mongodb_connection_string

# JWT (required)
JWT_SECRET=your_strong_jwt_secret

# Cloudinary (required for image uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Redis (optional — uses in-memory fallback if omitted)
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_USERNAME=
REDIS_PASSWORD=
```

> **Note for frontend development:** By default, [vite.config.js](frontend/vite.config.js) proxies `/api` and `/socket.io` to `http://localhost:3000`. If your backend runs on a different URL or port, set `VITE_API_TARGET` when starting Vite.

## Getting Started

### 1. Install Dependencies

```bash
npm install --prefix backend
npm install --prefix frontend
```

### 2. (Optional) Seed Demo Users

Populates 15 sample users (password: `123456`, hashed with `bcryptjs`). The script is idempotent and exits cleanly after completion:

```bash
npm run seed --prefix backend
```

### 3. Run in Development

Start the backend and frontend in separate terminals:

```bash
# Terminal 1 - Backend (http://localhost:3000)
npm run dev --prefix backend

# Terminal 2 - Frontend (http://localhost:5000)
npm run dev --prefix frontend
```

Open `http://localhost:5000` in your browser.

### 4. Build & Run in Production

From the repository root:

```bash
npm run build
NODE_ENV=production npm start
```

The backend serves the built frontend from `frontend/dist` and handles SPA routing automatically.

## Available Scripts

| Scope | Command | Description |
| :--- | :--- | :--- |
| Root | `npm run build` | Install backend & frontend deps and build the frontend |
| Root | `npm start` | Start the backend server (`node src/index.js`) |
| Backend | `npm run dev` | Run backend with `nodemon` |
| Backend | `npm start` | Run backend with `node` |
| Backend | `npm run seed` | Seed sample users into MongoDB |
| Frontend | `npm run dev` | Start Vite dev server on port `5000` |
| Frontend | `npm run build` | Build production assets into `frontend/dist` |
| Frontend | `npm run lint` | Run ESLint on frontend JS/JSX files |
| Frontend | `npm run preview` | Preview the built frontend locally |

## API Endpoints

### Auth (`/api/auth`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/signup` | No | Create a new account and issue JWT cookie + token |
| `POST` | `/api/auth/login` | No | Authenticate user and issue JWT cookie + token |
| `POST` | `/api/auth/logout` | No | Clear the JWT cookie |
| `GET` | `/api/auth/check` | Yes | Return the currently authenticated user |
| `PUT` | `/api/auth/update-profile` | Yes | Upload a new base64 profile picture to Cloudinary |

### Messages (`/api/messages`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/messages/users` | Yes | Get all other users with unread message counts |
| `GET` | `/api/messages/:id` | Yes | Get conversation history with a user and mark their messages read |
| `PATCH` | `/api/messages/read/:id` | Yes | Mark unread messages from a user as read |
| `POST` | `/api/messages/send/:id` | Yes | Send a text and/or base64 image message |

Protected endpoints accept either the `jwt` HttpOnly cookie or an `Authorization: Bearer <token>` header. Unknown `/api/*` paths return a JSON `404`.

## Socket.IO Events

Connections are authenticated using the `jwt` cookie or `handshake.auth.token`.

### Client → Server
- `typing` (`{ receiverId }`) — Notify recipient that the current user is typing
- `stopTyping` (`{ receiverId }`) — Notify recipient that the current user stopped typing

### Server → Client
- `getOnlineUsers` (`string[]`) — Broadcast of currently online user IDs
- `newMessage` (`Message`) — Delivered to all active sockets of the recipient
- `messagesRead` (`{ byUserId }`) — Notifies the sender that their messages were read
- `userTyping` (`{ userId }`) — Recipient is currently typing
- `userStopTyping` (`{ userId }`) — Recipient stopped typing

## License

ISC — see [LICENSE](LICENSE).
