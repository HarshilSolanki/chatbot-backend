# Chatbot Backend API

A Node.js backend server for a real-time AI-powered chatbot system with Socket.IO, Express, Sequelize, and PostgreSQL.

## 🚀 Features

- **Real-time Messaging**: Socket.IO for bidirectional communication
- **RESTful API**: Express.js endpoints for session and message management
- **Database Persistence**: PostgreSQL with Sequelize ORM
- **JWT Authentication**: Secure admin authentication
- **AI Integration**: Optional OpenAI GPT-3.5-turbo responses
- **Winston Logging**: Comprehensive logging system
- **Session Management**: Persistent chat sessions with unique sessionIds

## 📋 Tech Stack

- **Runtime**: Node.js (v18+)
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Sequelize
- **Real-time**: Socket.IO
- **Authentication**: JWT (jsonwebtoken)
- **Security**: Helmet, CORS
- **Logging**: Winston
- **AI**: OpenAI API

## 🛠️ Installation

### Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Setup

1. **Clone the repository** (or navigate to backend directory)

```bash
cd backend
```

2. **Install dependencies**

```bash
npm install
```

3. **Create `.env` file**

Create a `.env` file in the `backend/` directory:

```env
PORT=3000
DB_URL=postgresql://user:password@localhost:5432/chatbot_db
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
OPENAI_API_KEY=your-openai-api-key-here
FRONTEND_ORIGIN=http://localhost:5173
NODE_ENV=development
LOG_LEVEL=info
```

4. **Create PostgreSQL Database**

```bash
createdb chatbot_db
# Or using psql:
# psql -U postgres
# CREATE DATABASE chatbot_db;
```

5. **Run Database Migrations** (Optional - server auto-syncs in development)

```bash
npm run migrate
```

6. **Seed Default Admin User**

```bash
npm run seed:admin
```

This creates:
- **Username**: `admin`
- **Password**: `admin123`

**⚠️ Change the default password in production!**

## 🚀 Running the Server

### Development Mode

```bash
npm run dev
```

Starts the server with auto-reload on file changes.

### Production Mode

```bash
npm start
```

## 📁 Project Structure

```
backend/
├── config/
│   ├── database.js          # Sequelize configuration
│   ├── logger.js            # Winston logger setup
│   └── config.json          # Sequelize CLI config
├── controllers/
│   ├── authController.js     # Admin authentication
│   └── sessionController.js # Chat session management
├── middlewares/
│   └── auth.js              # JWT authentication middleware
├── migrations/              # Database migrations
│   ├── 001-create-chat-sessions.js
│   ├── 002-create-messages.js
│   └── 003-create-admin-users.js
├── models/
│   ├── ChatSession.js       # Chat session model
│   ├── Message.js           # Message model
│   └── AdminUser.js         # Admin user model
├── routes/
│   ├── authRoutes.js        # Authentication routes
│   └── sessionRoutes.js    # Session routes
├── scripts/
│   └── seed-admin.js        # Admin seeder script
├── seeders/                 # Database seeders
│   └── 001-default-admin.js
├── services/
│   └── aiService.js         # OpenAI integration
├── server.js                # Express + Socket.IO server
├── package.json
└── .env                     # Environment variables (create this)
```

## 🔌 API Endpoints

### Public Endpoints

#### Create or Get Session
```
POST /api/session
Content-Type: application/json

{
  "sessionId": "optional-existing-session-id",
  "deviceInfo": {
    "userAgent": "Mozilla/5.0...",
    "platform": "Win32"
  }
}

Response:
{
  "sessionId": "session_1234567890_abc123",
  "id": "uuid-here",
  "aiEnabled": false
}
```

#### Get Session Messages (Public)
```
GET /api/session/:sessionId/messages

Response: Array of messages
[
  {
    "id": "uuid",
    "chatSessionId": "uuid",
    "sender": "user|admin|ai",
    "content": "Hello!",
    "meta": null,
    "isRead": false,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
]
```

#### Admin Login
```
POST /api/admin/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}

Response:
{
  "token": "jwt-token-here",
  "user": {
    "id": "uuid",
    "username": "admin",
    "role": "admin"
  }
}
```

### Protected Endpoints (Require JWT Token)

Add `Authorization: Bearer <token>` header to all protected endpoints.

#### Get All Chat Sessions
```
GET /api/session
Authorization: Bearer <token>

Response: Array of sessions with stats
```

#### Send Admin Message
```
POST /api/session/:sessionId/message
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "Hello, how can I help you?"
}

Response: Created message object
```

#### Toggle AI for Session
```
PATCH /api/session/:sessionId/ai
Authorization: Bearer <token>
Content-Type: application/json

{
  "aiEnabled": true
}

Response:
{
  "aiEnabled": true
}
```

#### Mark Messages as Read
```
PATCH /api/session/:sessionId/read
Authorization: Bearer <token>

Response:
{
  "success": true
}
```

#### Health Check
```
GET /health

Response:
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 🔌 Socket.IO Events

### Client → Server Events

#### `user:join`
Join a chat session room.

```javascript
socket.emit('user:join', {
  sessionId: 'session_123',
  meta: {
    userAgent: 'Mozilla/5.0...',
    isAdmin: false  // true for admin connections
  }
});
```

#### `user:message`
Send a user message.

```javascript
socket.emit('user:message', {
  sessionId: 'session_123',
  content: 'Hello!'
});
```

#### `user:typing`
Indicate user is typing.

```javascript
socket.emit('user:typing', {
  sessionId: 'session_123'
});
```

#### `admin:typing`
Indicate admin is typing.

```javascript
socket.emit('admin:typing', {
  sessionId: 'session_123'
});
```

### Server → Client Events

#### `server:message`
New message received.

```javascript
socket.on('server:message', (data) => {
  // data: {
  //   sessionId: 'session_123',
  //   sender: 'user|admin|ai',
  //   content: 'Hello!',
  //   timestamp: '2024-01-01T00:00:00.000Z',
  //   id: 'uuid'
  // }
});
```

#### `server:typing`
Typing indicator.

```javascript
socket.on('server:typing', (data) => {
  // data: {
  //   sessionId: 'session_123',
  //   sender: 'user|admin'
  // }
});
```

#### `server:error`
Error occurred.

```javascript
socket.on('server:error', (data) => {
  // data: { message: 'Error description' }
});
```

## 🤖 AI Integration

The backend supports optional AI responses using OpenAI's GPT-3.5-turbo model.

### Setup

1. Get an OpenAI API key from [OpenAI Platform](https://platform.openai.com/)
2. Add it to your `.env` file:
   ```env
   OPENAI_API_KEY=sk-your-api-key-here
   ```

### Usage

1. Enable AI for a session via the admin panel or API:
   ```bash
   PATCH /api/session/:sessionId/ai
   { "aiEnabled": true }
   ```

2. When a user sends a message, the AI will automatically generate a response if:
   - `aiEnabled` is `true` for the session
   - `OPENAI_API_KEY` is set in environment variables

3. AI responses are saved with `sender: 'ai'` and broadcasted via Socket.IO

## 📊 Database Models

### ChatSession
- `id` (UUID, PK)
- `sessionId` (String, Unique)
- `ip` (String)
- `deviceInfo` (JSONB)
- `aiEnabled` (Boolean, default: false)
- `createdAt`, `updatedAt`

### Message
- `id` (UUID, PK)
- `chatSessionId` (UUID, FK → ChatSession)
- `sender` (ENUM: 'user', 'admin', 'ai')
- `content` (TEXT)
- `meta` (JSONB)
- `isRead` (Boolean, default: false)
- `createdAt`, `updatedAt`

### AdminUser
- `id` (UUID, PK)
- `username` (String, Unique)
- `passwordHash` (String)
- `role` (String, default: 'admin')
- `createdAt`, `updatedAt`

## 🔐 Security

- **JWT Authentication**: Secure token-based auth for admin endpoints
- **Password Hashing**: bcryptjs for password storage
- **CORS**: Configurable CORS for frontend origins
- **Helmet**: Security headers middleware
- **Environment Variables**: Sensitive data in `.env` file

## 📝 Scripts

```bash
npm start          # Start production server
npm run dev        # Start with auto-reload
npm run migrate    # Run database migrations
npm run seed:admin # Seed default admin user
npm run lint       # Run ESLint
npm run format     # Format code with Prettier
```

## 🐛 Troubleshooting

### Database Connection Issues

- Ensure PostgreSQL is running: `pg_isready`
- Check `DB_URL` format: `postgresql://user:password@host:port/database`
- Verify database exists: `psql -l | grep chatbot_db`

### Socket.IO Connection Issues

- Check CORS settings in `.env` (`FRONTEND_ORIGIN`)
- Verify frontend URL matches `FRONTEND_ORIGIN`
- Check browser console for WebSocket errors

### AI Not Responding

- Verify `OPENAI_API_KEY` is set in `.env`
- Check backend logs for OpenAI API errors
- Ensure AI is enabled for the session

### Port Already in Use

```bash
# Find process using port 3000
lsof -ti:3000

# Kill the process
kill -9 $(lsof -ti:3000)
```

## 📄 License

ISC

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

**Built with ❤️ using Node.js, Express, Socket.IO, and PostgreSQL**

