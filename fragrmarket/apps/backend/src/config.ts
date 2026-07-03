export const config = {
  port: Number(process.env.BACKEND_PORT) || 3001,
  nodeEnv: process.env.NODE_ENV || "development",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000",
  jwt: {
    secret: process.env.JWT_SECRET || "dev_jwt_secret_at_least_32_chars_long_!",
    refreshSecret: process.env.JWT_REFRESH_SECRET || "dev_refresh_secret_at_least_32_chars_!!",
    accessExpiresIn: "15m",
    refreshExpiresIn: "30d",
  },
  redis: {
    url: process.env.REDIS_URL || "redis://localhost:6379",
  },
  storage: {
    endpoint: process.env.R2_ENDPOINT || "http://localhost:9000",
    accountId: process.env.R2_ACCOUNT_ID || "local",
    accessKeyId: process.env.R2_ACCESS_KEY_ID || "minioadmin",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "minioadmin",
    bucketName: process.env.R2_BUCKET_NAME || "fragrmarket",
    publicUrl: process.env.R2_PUBLIC_URL || "http://localhost:9000/fragrmarket",
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || "",
  },
  perfumapi: {
    url: process.env.PERFUMAPI_URL || "",
    token: process.env.PERFUMAPI_TOKEN || "",
  },
  resend: {
    apiKey: process.env.RESEND_API_KEY || "",
    from: process.env.EMAIL_FROM || "noreply@osmotekamd.com",
  },
};
