export const servicesConfig = {
  auth: {
    url: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
    timeout: 10000,
  },
  chat: {
    url: process.env.CHAT_SERVICE_URL || 'http://localhost:3002',
    timeout: 10000,
  },
  media: {
    url: process.env.MEDIA_SERVICE_URL || 'http://localhost:3003',
    timeout: 30000,
  },
  content: {
    url: process.env.CONTENT_SERVICE_URL || 'http://localhost:3004',
    timeout: 30000,
  },
};
