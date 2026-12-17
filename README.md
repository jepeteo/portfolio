# Modern Portfolio Website

[![Version](https://img.shields.io/badge/version-0.2.0-blue.svg)](https://github.com/jepeteo/portfolio)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

A high-performance, accessible portfolio website built with modern web technologies and best practices.

🌐 **Live Site**: [theodorosmentis.com](https://theodorosmentis.com)

## ✨ Features

### Core Features

- **Modern Design**: Clean, professional interface with smooth animations
- **Interactive UI**: Responsive design with Framer Motion animations
- **Project Showcase**: Comprehensive display of React projects, web projects, and client work
- **Experience Timeline**: Interactive work history with detailed descriptions
- **Skills Matrix**: Categorized technical skills with proficiency indicators
- **Certificates Gallery**: Professional certifications with filtering and stats
- **Contact Form**: Email via Resend with real-time validation and rate limiting
- **Dark/Light Mode**: Seamless theme switching with system preference detection

### UX Enhancements (v0.1.0)

- **Scroll-Spy Navigation**: Active section indicator with spring animations
- **Skeleton Loading States**: Beautiful shimmer placeholders for perceived performance
- **Form Validation UX**: Real-time feedback, character counters, and progress indicator
- **Mobile Nav Animation**: Animated hamburger-to-X morphing button
- **Image Blur-up Loading**: Smooth blur-to-sharp transitions with gradient placeholders

### UX Enhancements (v0.2.0)

- **Micro-interactions**: Enhanced card hover effects with lift, glow, and scale variants
- **Toast Notifications**: User feedback system for form submissions
- **Keyboard Navigation**: Skip links, focus trapping, enhanced focus indicators
- **Empty States**: Beautiful UI components for empty data scenarios
- **Scroll Progress Bar**: Visual reading progress indicator with smooth animation

### Performance & Optimization

- **Code Splitting**: Optimized lazy loading for all major components
- **Bundle Optimization**: 391KB main bundle (117KB gzipped)
- **CSS Optimization**: 105KB CSS (15.66KB gzipped)
- **Service Worker**: Advanced caching strategies for offline support
- **Image Optimization**: WebP format with lazy loading
- **Preloading**: Intelligent component preloading on hover/intersection

### Developer Experience

- **TypeScript**: Fully typed codebase (0 errors)
- **ESLint**: Configured with React best practices
- **Modern Build**: Vite 5 for fast development and builds
- **Hot Module Replacement**: Instant updates during development
- **Performance Monitoring**: Built-in metrics tracking

### Analytics & Monitoring

- **Vercel Web Analytics**: Page views and custom conversion events on the deployed site. Each event sends at most two non-personal properties.
- **Speed Insights**: Core Web Vitals monitoring on the deployed site
- **Accessibility Testing**: Built-in a11y checker

## 🛠️ Technologies

### Core Stack

- **React 18.2** - UI library with latest features
- **TypeScript 5.6** - Type-safe development
- **Vite 5.4** - Next-generation build tool
- **Tailwind CSS 3.4** - Utility-first CSS framework

### UI & Animations

- **Framer Motion 12** - Production-ready animations
- **Lucide React** - Beautiful icon set
- **React Typed** - Typing animations
- **Container Queries** - Modern responsive design

### Integration & Analytics

- **Resend** - Contact form email
- **Vercel Web Analytics** - Page views and conversion events on the deployed site. No name, email, message, or query string is sent.
- **Service Workers** - Offline functionality

### Deployment Header Notes

- **Content-Security-Policy**: Enforced. `script-src` is `'self'`, Cloudflare Turnstile, and `https://va.vercel-scripts.com`. `connect-src` also allows `https://vitals.vercel-insights.com` for Speed Insights beacons. `script-src` has no `unsafe-inline` or `unsafe-eval`. JSON-LD is `application/ld+json`, which browsers do not execute, so it does not need a script hash. `style-src` keeps `'unsafe-inline'` because the document has a critical `<style>` block and React/Framer set style attributes. Fonts are self-hosted from `/fonts`. `connect-src 'self'` covers `/api/contact`.
- **Why headers are also on `routes`**: This project uses legacy `routes` for real HTTP 404s. While that key is set, Vercel does not apply the top-level `headers` or `redirects` entries, which is why production was missing CSP and why `/projects/technical-rescue` returned 404. The same policy and the rescue redirect are declared on `routes`. Keep the two copies identical.
- **HSTS**: `max-age=63072000; includeSubDomains`. Preload is intentionally not set.
- **CORS**: Static HTML was served with `Access-Control-Allow-Origin: *` by the platform, not by this repo. The route config deletes that header. Nothing on the site needs cross-origin reads of the documents.
- **Cross-Origin-Embedder-Policy**: Uses `credentialless` in production headers.
- **Why not `require-corp`**: The site loads third-party analytics resources that may not return compatible CORP/CORS headers in every path.
- **Security stance**: CSP is enforced. `X-XSS-Protection` is not sent. Hashed `/assets` stay immutable. Unversioned `/images` use a one-day cache with stale-while-revalidate, so a replaced screenshot is not pinned for a year. Cross-origin isolation stays `credentialless` so analytics and Turnstile are not blocked.
- **Contact origins**: `/api/contact` accepts `https://www.theodorosmentis.com`, `https://theodorosmentis.com`, and the current deployment host from `VERCEL_URL`, `VERCEL_BRANCH_URL`, or `VERCEL_PROJECT_PRODUCTION_URL`. Loopback HTTP is accepted only when `VERCEL_ENV` is not `production` or `preview`. The in-memory rate limit is per warm serverless instance, not a global quota.

### Development Tools

- **ESLint** - Code quality enforcement
- **PostCSS** - CSS processing
- **Autoprefixer** - Browser compatibility

## 🚀 Getting Started

### Prerequisites

- Node.js >= 22.0.0
- npm >= 10.0.0

### Installation

```bash
# Clone the repository
git clone https://github.com/jepeteo/portfolio.git

# Navigate to project directory
cd portfolio

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Add your API keys to .env
# RESEND_API_KEY=re_your_api_key
# RESEND_FROM=Theodoros Mentis <notifications@theodorosmentis.com>
# CONTACT_EMAIL=your_email@example.com
# PUBLIC_SITE_ORIGIN=https://www.theodorosmentis.com
# CSRF_SECRET=a-long-random-string
# VITE_TURNSTILE_SITE_KEY=your_turnstile_site_key
# TURNSTILE_SECRET_KEY=your_turnstile_secret_key
```

### Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint

# Fix linting issues
npm run lint:fix

# Type checking
npm run type-check

# Check project URLs
npm run check-urls

# Verify service worker pre-cache assets after build
npm run build && npm run verify:sw-precache
```

## 📁 Project Structure

```
portfolio/
├── public/
│   ├── cv/              # Resume/CV files
│   ├── images/          # Optimized images
│   ├── sw.js           # Service worker
│   └── manifest.json   # PWA manifest
├── src/
│   ├── assets/         # Data files (JSON)
│   ├── config/         # Site metadata (URL, SEO, contact)
│   ├── content/        # Unified content layer + schemas
│   ├── components/
│   │   ├── layout/     # Header, Nav, Footer
│   │   ├── sections/   # Page sections + subcomponents
│   │   ├── ui/         # Reusable UI primitives
│   │   ├── accessibility/
│   │   ├── seo/
│   │   └── system/     # Error boundary, loading, integrations
│   ├── context/        # React context
│   ├── hooks/          # Custom React hooks
│   ├── styles/         # Global styles
│   ├── types/          # TypeScript types
│   └── utils/          # Utility functions
├── deploy/             # GitHub Pages redirect site
├── scripts/            # Build and validation scripts
└── docs/               # Documentation (incl. UI/UX polish plan)

```

## 🎨 Design System

The project uses a modern design system with:

- **Design Tokens**: Semantic color system with CSS variables
- **Typography Scale**: Fluid typography with proper hierarchy
- **Spacing System**: Consistent spacing using Tailwind
- **Animation System**: Predefined animations with Framer Motion
- **Component Library**: Reusable, accessible components

## 🔒 Security

- **Content Security Policy**: Strict CSP headers
- **Rate Limiting**: Form submission protection
- **Input Validation**: Sanitization and validation
- **CSRF Protection**: Token-based security
- **Secure Storage**: Encrypted local storage
- **Bot Detection**: Honeypot and timing checks

## ♿ Accessibility

- **WCAG 2.1 AA Compliant**: Meets accessibility standards
- **Semantic HTML**: Proper HTML structure
- **ARIA Labels**: Screen reader support
- **Keyboard Navigation**: Full keyboard accessibility
- **Focus Management**: Visible focus indicators
- **Color Contrast**: Meets contrast requirements

## 📊 Performance Metrics

- **Lighthouse Score**: 95+ across all categories
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Time to Interactive**: < 3.5s
- **Cumulative Layout Shift**: < 0.1
- **Bundle Size**: 391KB (117KB gzipped)

## Contact mail (October 2026)

- Contact form sends through Resend from `/api/contact`, with an HTML notification and a plain-text copy.
- Production needs `RESEND_API_KEY`, `RESEND_FROM`, `CONTACT_EMAIL`, `PUBLIC_SITE_ORIGIN`, `CSRF_SECRET`, `VITE_TURNSTILE_SITE_KEY`, and `TURNSTILE_SECRET_KEY`. See [Setup Guide](SETUP.md).
- Submissions must pass Cloudflare Turnstile before mail is sent.
- Sending address is `notifications@theodorosmentis.com` on the verified domain.

## 🔄 Recent Improvements (October 2025)

- ✅ Migrated to Node.js 22
- ✅ Fixed all TypeScript errors (64 → 0)
- ✅ Removed 10 unused packages (Flowbite)
- ✅ Cleaned up 45 unused icon imports
- ✅ Improved error handling across codebase
- ✅ Added comprehensive setup documentation
- ✅ Optimized bundle size (-25% JS, -62% CSS)
- ✅ Improved build performance (-40% build time)
- ✅ Enhanced code quality (181 → 173 ESLint warnings)

## 📝 Environment Variables

Create a `.env` file in the root directory:

```env
# Contact API / Resend (server-side)
# Verify theodorosmentis.com in Resend, then set the same values in Vercel.
# The DNS record named "send" is the return path. The From address stays on
# the verified domain.
RESEND_API_KEY=re_your_api_key
RESEND_FROM=Theodoros Mentis <notifications@theodorosmentis.com>
CONTACT_EMAIL=your_email@example.com
PUBLIC_SITE_ORIGIN=https://www.theodorosmentis.com
CSRF_SECRET=a-long-random-string
VITE_TURNSTILE_SITE_KEY=your_turnstile_site_key
TURNSTILE_SECRET_KEY=your_turnstile_secret_key
```

## 📚 Documentation

- [Setup Guide](SETUP.md) - Comprehensive setup instructions
- [PRD](PRD.md) - Product requirements document
- [Deployment Notes](src/docs/DEPLOYMENT.md) - Deployment guides

## Redirect Deployment

- Redirect publishing is handled by `.github/workflows/redirect-deploy.yml`.
- Safe options:
  - Commit `redirect.html` changes and push to `main` (workflow runs automatically).
  - Trigger manually with `npm run deploy:redirect:trigger` (requires GitHub CLI auth).
- `npm run deploy:redirect` is informational only and does not run `git add`, `git commit`, or `git push`.

## 🤝 Contributing

This is a personal portfolio project, but suggestions and feedback are welcome! Feel free to open an issue or reach out via email.

## 📧 Contact

**Theodoros Mentis**

- Email: [contact@theodorosmentis.com](mailto:contact@theodorosmentis.com)
- Website: [theodorosmentis.com](https://www.theodorosmentis.com)
- GitHub: [@jepeteo](https://github.com/jepeteo)
- LinkedIn: [thmentis](https://www.linkedin.com/in/thmentis/)

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](./LICENSE) file for details.

---

**Built with ❤️ using React, TypeScript, and modern web technologies**
