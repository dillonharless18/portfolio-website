declare module "@/lib/env.mjs" {
    export const env: {
      DATABASE_URL: string
      OPENAI_API_KEY: string
      NODE_ENV: "development" | "test" | "production"
      NEXT_PUBLIC_APP_URL?: string
      ADMIN_TOKEN: string
      RESEND_API_KEY: string
    }
  }