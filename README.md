# Music Prompt Studio

**Powered by AudioCopilot.app**

An AI-powered music prompt generator for Suno, Udio, and other AI music platforms. Generate professional-quality style prompts and lyrics with copyright-safe content.

## Features

- 🎵 **AI-Powered Prompt Generation** - Generate detailed style prompts for AI music platforms
- 📝 **Lyrics Generation** - Create complete song lyrics with refined flow and rhythm
- 🎨 **12 Regional Themes** - English Countryside, Parisian Café, Tokyo Neon, and more
- 🔒 **Copyright Safe** - Built-in sanitization ensures commercial-safe output
- 👥 **Community Sharing** - Share and discover prompts from other creators
- 💰 **Subscription Plans** - Flexible coin-based pricing with Stripe integration
- 🔐 **Google SSO** - Easy authentication with Google accounts

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Database:** PostgreSQL with Prisma ORM
- **Authentication:** NextAuth.js (Google SSO + Credentials)
- **Payments:** Stripe
- **Styling:** Tailwind CSS + shadcn/ui
- **AI:** Gemini 2.5 Flash / GPT-5 Mini

## Deployment

### Docker/Coolify (Recommended)

1. Clone this repository
2. Copy `.env.example` to `.env` and configure:
   ```
   DATABASE_URL=postgresql://...
   NEXTAUTH_SECRET=your-secret
   NEXTAUTH_URL=https://your-domain.com
   GOOGLE_CLIENT_ID=your-client-id
   GOOGLE_CLIENT_SECRET=your-client-secret
   ABACUSAI_API_KEY=your-api-key
   ```
3. Deploy via Coolify or Docker:
   ```bash
   docker build -t music-prompt-studio .
   docker run -p 3000:3000 --env-file .env music-prompt-studio
   ```

### Health Check

The app exposes `/api/health` endpoint for container health checks.

## Development

```bash
# Install dependencies
yarn install

# Generate Prisma client
yarn prisma generate

# Run development server
yarn dev
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXTAUTH_SECRET` | NextAuth.js secret key |
| `NEXTAUTH_URL` | Application URL |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `ABACUSAI_API_KEY` | AbacusAI API key for LLM |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Google Analytics ID |

## License

Proprietary - AudioCopilot.app
