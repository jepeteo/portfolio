# 🚀 Portfolio Setup Guide

## Prerequisites

- **Node.js**: >= 22.0.0 ([Download](https://nodejs.org/))
- **npm**: >= 10.0.0
- **Git**: Latest version

## Quick Start

1. **Clone the repository**

   ```bash
   git clone https://github.com/jepeteo/portfolio.git
   cd portfolio
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env.local
   ```

4. **Start development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:5173](http://localhost:5173)

## Environment Variables Setup

### Required for Contact Form

The form posts to `/api/contact`, which sends mail with Resend. `npm run dev` serves that route locally.

1. **Create a Resend API key** at [resend.com/api-keys](https://resend.com/api-keys).
2. **Verify `theodorosmentis.com` in Resend** and add the DNS records it shows. The record named `send` is the return path. Mail is sent from `notifications@theodorosmentis.com`, which is on the verified domain.
3. **Set the same variables locally and in the Vercel project:**

   ```bash
   RESEND_API_KEY=re_your_api_key
   RESEND_FROM=Theodoros Mentis <notifications@theodorosmentis.com>
   CONTACT_EMAIL=contact@theodorosmentis.com
   PUBLIC_SITE_ORIGIN=https://www.theodorosmentis.com
   CSRF_SECRET=a-long-random-string
   VITE_TURNSTILE_SITE_KEY=your_turnstile_site_key
   TURNSTILE_SECRET_KEY=your_turnstile_secret_key
   ```

`CSRF_SECRET` signs the contact-form cookie. On a Vercel production or preview deployment, `/api/contact` returns HTTP 500 when this variable is missing. Local development and tests may use a fallback. Confirm the variable is set in the Vercel project before relying on the form. Do not commit the value.

4. **Create a Cloudflare Turnstile widget** at [Turnstile](https://dash.cloudflare.com/?to=/:account/turnstile). Use managed mode and allow `theodorosmentis.com` and `www.theodorosmentis.com`. The site key is public (`VITE_TURNSTILE_SITE_KEY`). The secret stays on the server (`TURNSTILE_SECRET_KEY`). `/api/contact` rejects the submission when the token is missing or Cloudflare says it is invalid.

The public mailto on the site stays `contact@theodorosmentis.com`. Local development can use Cloudflare's always-pass dummy keys from the [Turnstile testing docs](https://developers.cloudflare.com/turnstile/troubleshooting/testing/).

### Optional: Analytics

#### PostHog (Development/Production Analytics)

```bash
VITE_ENABLE_POSTHOG=true
VITE_PUBLIC_POSTHOG_KEY=your_posthog_key
VITE_PUBLIC_POSTHOG_HOST=https://eu.i.posthog.com
```

When `VITE_ENABLE_POSTHOG=true` outside local development, PostHog uses memory persistence and does not write a cookie or a stored analytics identifier. Set the flag to `true` for that cookieless mode, or leave it unset to send no PostHog events. Confirm the deployed value matches the mode you want. Do not commit the key.

**Note**: Vercel Analytics works automatically when deployed to Vercel - no setup needed!

### Feature Flags

```bash
# Enable/disable features
VITE_ENABLE_MONITORING=true
VITE_ENABLE_PERFORMANCE_DASHBOARD=true
VITE_ENABLE_SERVICE_WORKER=true
VITE_ENABLE_OFFLINE_MODE=true
```

## Available Scripts

| Command                       | Description                      |
| ----------------------------- | -------------------------------- |
| `npm run dev`                 | Start development server         |
| `npm run build`               | Build for production             |
| `npm run preview`             | Preview production build locally |
| `npm run lint`                | Run ESLint                       |
| `npm run lint:fix`            | Fix ESLint issues                |
| `npm run type-check`          | Check TypeScript types           |
| `npm run clean`               | Clean build artifacts            |
| `npm run check-urls`          | Validate project URLs            |
| `npm run performance:analyze` | Analyze bundle size              |

## Deployment

### Vercel (Recommended)

1. **Push to GitHub**

   ```bash
   git push origin main
   ```

2. **Deploy to Vercel**

   - Import project in [Vercel Dashboard](https://vercel.com/new)
   - Set environment variables in Vercel Dashboard
   - Deploy automatically on push

3. **Set Production Environment Variables**
   - Go to Project Settings → Environment Variables
   - Add all required variables from `.env.example`
   - Enable Vercel Analytics and Speed Insights

### Manual Deployment

```bash
npm run build
# Upload dist/ folder to your hosting provider
```

## Troubleshooting

### Node Version Issues

```bash
# Check your Node version
node --version

# If using nvm, switch to Node 22
nvm use 22
```

### Port Already in Use

```bash
# Kill process on port 5173
npx kill-port 5173

# Or Vite will automatically use next available port
```

### Build Errors

```bash
# Clean install
npm run clean
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Errors

```bash
# Check for type errors
npm run type-check
```

## Project Structure

```
portfolio/
├── src/
│   ├── components/     # React components
│   ├── assets/         # JSON data & images
│   ├── hooks/          # Custom React hooks
│   ├── utils/          # Utility functions
│   ├── context/        # React context
│   ├── types/          # TypeScript types
│   └── styles/         # CSS files
├── public/             # Static assets
├── dist/               # Build output (gitignored)
└── .env.local          # Local environment variables (gitignored)
```

## Need Help?

- 📧 Email: contact@theodorosmentis.com
- 🐛 Issues: [GitHub Issues](https://github.com/jepeteo/portfolio/issues)
- 📖 Docs: Check `README.md` for more details

## Performance Tips

- Use `npm run performance:analyze` to check bundle size
- Keep main bundle under 500KB
- Optimize images before adding to project
- Use lazy loading for heavy components

---

**Happy coding! 🚀**
