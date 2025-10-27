export const apiConfig = {
  baseURL: import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:3000/api/v1',
  wsURL: import.meta.env.VITE_WS_URL || 'ws://localhost:3000',
  timeout: 30000,
}
