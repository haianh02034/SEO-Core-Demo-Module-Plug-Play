# Chat Application Frontend

Modern chat application frontend built with React, TypeScript, Vite, and Tailwind CSS.

## 🚀 Features

- ✅ **Modern Stack**: React 18 + TypeScript + Vite
- ✅ **State Management**: Zustand for global state
- ✅ **Form Handling**: React Hook Form + Zod validation
- ✅ **Styling**: Tailwind CSS with custom design system
- ✅ **Real-time**: WebSocket integration
- ✅ **Authentication**: JWT with auto-refresh
- ✅ **Routing**: React Router v6
- ✅ **API Integration**: Axios with interceptors
- ✅ **Type Safety**: Full TypeScript coverage
- ✅ **Developer Experience**: ESLint + Prettier + Path aliases

## 📋 Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- API Gateway running on port 3000

## 🛠️ Installation

```bash
# Clone the repository
git clone <repository-url>
cd chat-frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Edit environment variables
nano .env.local
```

## 🏃 Development

```bash
# Start development server
npm run dev

# Type check
npm run type-check

# Lint code
npm run lint

# Fix lint errors
npm run lint:fix

# Format code
npm run format

# Check formatting
npm run format:check
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## 🏗️ Build

```bash
# Build for production
npm run build

# Build for development
npm run build:dev

# Preview production build
npm run preview
```

## 🐳 Docker

### Build and Run

```bash
# Build Docker image
docker build -t chat-frontend:latest .

# Run container
docker run -d -p 80:80 --name chat-frontend chat-frontend:latest

# View logs
docker logs -f chat-frontend

# Stop container
docker stop chat-frontend
```

### Docker Compose

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f
```

### Using Makefile

```bash
# See all commands
make help

# Development
make dev

# Build
make build

# Docker
make docker-build
make docker-run
```

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── auth/           # Authentication components
│   ├── chat/           # Chat components
│   ├── common/         # Reusable components
│   └── pages/          # Page components
├── services/           # API services
│   ├── auth.service.ts
│   ├── chat.service.ts
│   ├── media.service.ts
│   └── websocket.service.ts
├── stores/             # Zustand stores
│   ├── authStore.ts
│   └── chatStore.ts
├── hooks/              # Custom React hooks
├── lib/                # Utility functions
│   └── api.ts         # Axios configuration
├── types/              # TypeScript types
├── config/             # Configuration files
├── assets/             # Static assets
├── App.tsx             # Root component
└── main.tsx            # Entry point
```

## 🔧 Configuration

### Environment Variables

Create `.env.local` file:

```env
VITE_API_GATEWAY_URL=http://localhost:3000/api/v1
VITE_WS_URL=ws://localhost:3000
VITE_APP_NAME=Chat Application
```

### Path Aliases

TypeScript path aliases are configured in `tsconfig.json`:

```typescript
import Button from 'components/common/Button'
import { authService } from 'services/auth.service'
import { useAuthStore } from 'stores/authStore'
```

## 🎨 Styling

### Tailwind CSS

Utility-first CSS framework with custom configuration:

```javascript
// tailwind.config.js
theme: {
  extend: {
    colors: {
      primary: { /* custom colors */ },
    },
  },
}
```

### Custom Components

Pre-styled components in `src/components/common/`:

- Button
- Input
- LoadingSpinner
- And more...

## 🔐 Authentication

JWT-based authentication with automatic token refresh:

```typescript
// Login
const { login } = useAuthStore()
await login({ login: 'user@example.com', password: 'password' })

// Logout
const { logout } = useAuthStore()
await logout()

// Get current user
const { user } = useAuthStore()
```

## 📡 API Integration

All API calls go through the API Gateway:

```typescript
// Using services
import { authService } from 'services/auth.service'
import { chatService } from 'services/chat.service'

// Auth
await authService.login(credentials)
await authService.getProfile()

// Chat
await chatService.getConversations()
await chatService.sendMessage(conversationId, content)
```

## 🌐 WebSocket

Real-time communication:

```typescript
import { websocketService } from 'services/websocket.service'

// Connect
websocketService.connect(token)

// Listen to events
websocketService.on('message:new', (message) => {
  console.log('New message:', message)
})

// Send events
websocketService.send('typing:start', { conversationId })
```

## 🧪 Testing

```bash
# Run tests (when configured)
npm test

# Run tests with coverage
npm run test:cov
```

## 📦 Production Deployment

### Using Docker

```bash
# Build production image
docker build -t chat-frontend:prod .

# Run with environment variables
docker run -d \
  -p 80:80 \
  -e VITE_API_GATEWAY_URL=https://api.yourdomain.com/api/v1 \
  --name chat-frontend \
  chat-frontend:prod
```

### Using Nginx

Build files are served from `/dist` directory:

```bash
npm run build
# Upload dist/ folder to your server
# Configure nginx to serve static files
```

## 🔍 Troubleshooting

### Port already in use

```bash
# Kill process on port 5173
lsof -ti:5173 | xargs kill -9
```

### Module not found

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Type errors

```bash
# Check TypeScript configuration
npm run type-check
```

## 📝 Code Style

- **ESLint**: Enforces code quality rules
- **Prettier**: Automatic code formatting
- **TypeScript**: Strict type checking

Configure in:

- `.eslintrc.cjs`
- `.prettierrc`
- `tsconfig.json`

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
