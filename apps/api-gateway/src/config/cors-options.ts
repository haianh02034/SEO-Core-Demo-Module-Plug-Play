export function getCorsOrigins(isDevelopment: boolean): string[] {
  if (isDevelopment) {
    return [
      'http://localhost:3000', // web-frontend dev server
      'http://localhost:5173', // vite dev server
    ];
  }

  // Production origins - replace with actual domain
  return [
    'https://your-frontend-domain.com',
    'https://api.your-domain.com',
  ];
}

export function getCorsOptions(isDevelopment: boolean) {
  return {
    origin: getCorsOrigins(isDevelopment),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'Cache-Control',
      'Accept',
    ],
    exposedHeaders: ['Set-Cookie'],
  };
}
