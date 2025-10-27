# API Gateway

API Gateway cho hệ thống Chat Application - điều phối tất cả requests từ frontend đến các microservices.

## Tính năng

- **Request Routing**: Điều hướng requests đến đúng microservice
- **Authentication**: Xác thực JWT token
- **Rate Limiting**: Giới hạn số lượng requests
- **Logging**: Ghi log tất cả requests
- **Error Handling**: Xử lý lỗi thống nhất
- **CORS**: Hỗ trợ cross-origin requests
- **Health Check**: Kiểm tra trạng thái services
- **WebSocket Support**: Hỗ trợ real-time communication

## Cài đặt

```bash
# Clone repository
git clone <repository-url>
cd api-gateway

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
nano .env
```

## Development

```bash
# Run in development mode with hot-reload
npm run start:dev

# Run in debug mode
npm run start:debug

# Run linter
npm run lint

# Format code
npm run format

# Run tests
npm run test

# Run tests with coverage
npm run test:cov
```

## Production

```bash
# Build for production
npm run build

# Start production server
npm run start:prod
```

## Docker

```bash
# Build and start with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f

# Stop containers
docker-compose down

# Rebuild containers
docker-compose up -d --build
```

## Using Makefile

```bash
# See all available commands
make help

# Install dependencies
make install

# Run in development
make dev

# Build for production
make build

# Run tests
make test

# Start Docker
make docker-up

# Stop Docker
make docker-down
```

## Project Structure

```
api-gateway/
├── src/
│   ├── modules/
│   │   ├── auth/           # Auth proxy routes
│   │   ├── chat/           # Chat proxy routes
│   │   ├── media/          # Media proxy routes
│   │   ├── health/         # Health check endpoints
│   │   └── common/         # Shared utilities
│   │       ├── guards/     # Authentication guards
│   │       ├── interceptors/  # Request/Response interceptors
│   │       ├── filters/    # Exception filters
│   │       ├── strategies/ # Passport strategies
│   │       └── services/   # HTTP Proxy service
│   ├── config/             # Configuration files
│   ├── app.module.ts       # Main application module
│   └── main.ts             # Application entry point
├── test/                   # Test files
├── dist/                   # Compiled output
├── Dockerfile              # Docker configuration
├── docker-compose.yml      # Docker Compose configuration
├── tsconfig.json           # TypeScript configuration
├── nest-cli.json           # NestJS CLI configuration
├── jest.config.js          # Jest configuration
├── Makefile                # Make commands
└── package.json            # Dependencies and scripts
```

## API Endpoints

### Health Check
- `GET /api/v1/health` - Gateway health status
- `GET /api/v1/health/services` - All services health status

### Authentication (proxied to auth-service)
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - Logout
- `POST /api/v1/auth/logout-all` - Logout from all devices
- `GET /api/v1/auth/sessions` - Get active sessions
- `POST /api/v1/auth/2fa/generate` - Generate 2FA secret
- `POST /api/v1/auth/2fa/enable` - Enable 2FA
- `POST /api/v1/auth/2fa/disable` - Disable 2FA
- `GET /api/v1/auth/me` - Get current user
- `GET /api/v1/auth/profile` - Get user profile
- `PATCH /api/v1/auth/profile` - Update user profile

### Chat (proxied to chat-service)
- `GET /api/v1/chat/conversations` - Get conversations
- `POST /api/v1/chat/conversations` - Create conversation
- `GET /api/v1/chat/conversations/:id` - Get conversation details
- `PUT /api/v1/chat/conversations/:id` - Update conversation
- `DELETE /api/v1/chat/conversations/:id` - Delete conversation
- `GET /api/v1/chat/conversations/:id/messages` - Get messages
- `POST /api/v1/chat/conversations/:id/messages` - Send message

### Media (proxied to media-service)
- `POST /api/v1/media/upload` - Upload file
- `GET /api/v1/media/:id` - Get file
- `DELETE /api/v1/media/:id` - Delete file

## Environment Variables

See `.env.example` for all available configuration options.

Key variables:
- `PORT` - Gateway port (default: 3000)
- `AUTH_SERVICE_URL` - Auth service URL
- `CHAT_SERVICE_URL` - Chat service URL
- `MEDIA_SERVICE_URL` - Media service URL
- `JWT_SECRET` - Secret key for JWT validation
- `CORS_ORIGIN` - Allowed CORS origins

## Architecture

```
┌─────────────┐
│   Frontend  │
│  (Port 5173)│
└──────┬──────┘
       │
       ↓
┌──────────────────┐
│   API Gateway    │
│   (Port 3000)    │
│                  │
│  - Auth Guard    │
│  - Rate Limit    │
│  - Logging       │
│  - Error Handle  │
└────────┬─────────┘
         │
    ┌────┴────────────────┐
    │                     │
    ↓                     ↓
┌─────────┐         ┌──────────┐
│  Auth   │         │   Chat   │
│ Service │         │  Service │
│(Port    │         │(Port     │
│ 3001)   │         │ 3002)    │
└─────────┘         └──────────┘
```

## Security

- JWT token validation on protected routes
- Rate limiting to prevent abuse
- CORS configured for specific origins
- Request/Response logging for audit
- Error messages sanitized

## Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Monitoring

Gateway exposes metrics on port 9090 (configurable):
- Request count
- Response times
- Error rates
- Service health status

## Troubleshooting

### Gateway can't connect to services
- Check service URLs in `.env`
- Ensure all services are running
- Check network connectivity
- Review logs: `docker-compose logs api-gateway`

### CORS errors
- Verify `CORS_ORIGIN` in `.env`
- Check frontend URL matches allowed origin

### Rate limiting issues
- Adjust `RATE_LIMIT_TTL` and `RATE_LIMIT_MAX`
- Check if Redis is running (for distributed rate limiting)

## License

UNLICENSED
