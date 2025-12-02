# Inbox Zero Manager

A high-performance web application to organize and manage 15,000+ unread emails using Next.js 15, Google Gmail API, and a complete CI/CD pipeline.

## 🚀 Features

- **Intelligent Email Clustering**: Automatically groups emails by sender domain
- **Virtual Scrolling**: Efficiently handles thousands of emails without performance issues
- **Batch Operations**: Delete multiple email clusters at once
- **Simulation Mode**: Test deletions safely before committing
- **Rate-Limited API**: Respects Google's API quotas with intelligent throttling
- **Real-time Updates**: Uses TanStack Query for optimal data fetching

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS 4
- **UI Components**: shadcn/ui
- **State Management**: TanStack Query
- **Virtualization**: TanStack Virtual
- **Authentication**: NextAuth.js with Google OAuth
- **API**: Google Gmail API with googleapis
- **Rate Limiting**: Bottleneck
- **CI/CD**: GitHub Actions + Vercel
- **Deployment**: Vercel

## 📋 Prerequisites

Before you begin, ensure you have:

- Node.js 20+ installed
- A Google Cloud Platform account
- A Vercel account (linked to GitHub)
- A GitHub account

## 🔧 Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/wilkerHop/inbox-zero-manager.git
cd inbox-zero-manager
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Gmail API**
4. Go to **Credentials** → **Create Credentials** → **OAuth Client ID**
5. Configure OAuth consent screen (select External)
6. Set application type to **Web application**
7. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (for local development)
   - `https://your-vercel-domain.vercel.app/api/auth/callback/google` (add after deployment)
8. Copy your **Client ID** and **Client Secret**

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# NextAuth
AUTH_SECRET=your_generated_secret_here
NEXTAUTH_URL=http://localhost:3000

# App Config
NODE_ENV=development
```

Generate `AUTH_SECRET`:
```bash
npx auth secret
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🚢 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Go to [Vercel Dashboard](https://vercel.com/dashboard)
3. Click **Add New** → **Project**
4. Import your GitHub repository
5. Add environment variables in Vercel:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `AUTH_SECRET`
   - `NEXTAUTH_URL` (set to your Vercel domain)
6. Deploy!

### Update Google OAuth

After deployment, add your Vercel domain to Google Cloud Console:
1. Go to **Credentials** in Google Cloud Console
2. Edit your OAuth Client ID
3. Add `https://your-app.vercel.app/api/auth/callback/google` to Authorized redirect URIs

## 🔐 GitHub Secrets (for CI/CD)

Add these secrets to your GitHub repository (Settings → Secrets and variables → Actions):

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `AUTH_SECRET`

## 📦 Project Structure

```
inbox-zero-manager/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts  # Authentication API
│   │   │   └── emails/
│   │   │       ├── fetch/route.ts            # Email fetching API
│   │   │       └── delete/route.ts           # Email deletion API
│   │   ├── dashboard/page.tsx                # Main dashboard
│   │   ├── layout.tsx                        # Root layout with providers
│   │   └── page.tsx                          # Landing page
│   ├── components/
│   │   ├── ui/                               # shadcn/ui components
│   │   ├── email-dashboard.tsx               # Main dashboard component
│   │   ├── cluster-card.tsx                  # Email cluster card
│   │   └── deletion-panel.tsx                # Batch action panel
│   ├── lib/
│   │   ├── auth.ts                           # NextAuth configuration
│   │   ├── gmail-client.ts                   # Gmail API client
│   │   └── gmail-processor.ts                # Email clustering logic
│   └── types/
│       └── next-auth.d.ts                    # Type definitions
├── .github/
│   └── workflows/
│       └── ci.yml                            # CI/CD pipeline
├── vercel.json                               # Vercel configuration
└── package.json
```

## 🧪 Development Workflow

### Feature Branch Workflow

1. Create a feature branch:
   ```bash
   git checkout -b feature/your-feature
   ```

2. Make changes and commit:
   ```bash
   git add .
   git commit -m "feat: add your feature"
   ```

3. Push and create Pull Request:
   ```bash
   git push origin feature/your-feature
   ```

4. GitHub Actions will automatically:
   - Run ESLint
   - Type-check with TypeScript
   - Build the project

5. Merge PR → Vercel automatically deploys to production

## 📊 API Rate Limits

Google Gmail API quotas:
- **Per-user limit**: 250 quota units/second
- **Daily limit**: 1 billion quota units/day

This app uses `bottleneck` to respect rate limits with 4ms between requests.

## 🛡️ Safety Features

- **Simulation Mode**: Default ON - test deletions without actually deleting
- **Confirmation Dialogs**: Required before any destructive action
- **Trash instead of Delete**: Emails are moved to trash (recoverable for 30 days)

## 📝 License

MIT

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 🐛 Troubleshooting

### "Unauthorized" error
- Check that your Google OAuth credentials are correct
- Ensure redirect URIs match exactly in Google Cloud Console

### Emails not loading
- Verify Gmail API is enabled in Google Cloud Console
- Check that OAuth scopes include Gmail access
- Look for rate limit errors in browser console

### Build errors
- Ensure all environment variables are set
- Run `npm install` to update dependencies
- Check Node.js version (requires 20+)

## 📧 Support

For questions or issues, please open a GitHub issue.
