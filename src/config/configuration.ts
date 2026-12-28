export default () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),
  jwt: {
    secret: process.env.JWT_SECRET ?? 'emossy-super-secret-jwt-key-2026',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
  },
  database: {
    url: process.env.DATABASE_URL,
  },
});

