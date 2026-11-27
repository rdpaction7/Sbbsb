# SkillSwap

A warm editorial community platform for discovering skills, proposing free peer-to-peer skill swaps, publishing courses, earning SkillCoins, messaging privately, and administering platform moderation.

## Architecture Overview
- **Frontend**: React 19, Vite, Tailwind CSS v4 (warm cream/beige palette, Playfair Display + Plus Jakarta Sans + JetBrains Mono).
- **Authentication**: Firebase Auth (Email/Password + Google Sign-In) initialized independently from Firestore reachability.
- **Database & Security**: Cloud Firestore (`ai-studio-10870b1d-58b3-4ddf-82dd-243fe4bda6b7`) protected by hardened `firestore.rules` and atomic `runTransaction` workflows.
- **Trusted Backend (`server.ts`)**: Express server on port 3000 providing:
  - Verified Admin Console commands (`/List`, `/Givem #user #amount`, `/Takem #user #amount`, `/Givem #me #amount`, `/Takem #me #amount`) with immutable `adminAuditLogs`.
  - Render + GitHub Releases course media upload proxy (`/api/upload/render`) targeting `https://zmoon-bot.onrender.com` (no Cloudinary).
  - Server-side GitHub Repository Uploader (`/api/github/*`) using OAuth or server-side `GITHUB_TOKEN`.
  - Rewarded-Ad SSV verification check (`/api/rewards/ad-verify`).

## Setup & Configuration

### 1. Install Dependencies
```bash
npm install
```

### 2. Firebase Console Configuration
1. Open the Firebase Console for project `abstract-fire-j0z9n`.
2. Go to **Authentication → Sign-in method** and enable **Email/Password** (in addition to Google).
3. Under **Authentication → Settings → Authorized domains**, ensure your local/Cloud Run deployment domain is listed.
4. Deploy Firestore rules and indexes if updating manually:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes
   ```

### 3. Environment Variables (`.env`)
Copy `.env.example` to `.env` and configure any optional server credentials:
- `RENDER_UPLOAD_URL`: `https://zmoon-bot.onrender.com`
- `RENDER_UPLOAD_TOKEN`: Upload auth token expected by your Render uploader service.
- `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET`: GitHub OAuth app credentials (callback: `<APP_URL>/api/github/oauth/callback`).
- `GITHUB_TOKEN`: Optional server-side GitHub Personal Access Token (`public_repo` or `repo` scope).
- `FIREBASE_SERVICE_ACCOUNT_KEY`: Optional Firebase Admin service account JSON string for elevated Admin SDK queries.
- `ADMIN_ALLOWLIST_EMAILS`: Comma-separated admin emails (defaults to `tanishqlalwani202@gmail.com`).

## Commands
- **Development**: `npm run dev`
- **Typecheck**: `npm run lint`
- **Lint Firestore Rules**: `npx eslint firestore.rules`
- **Production Build**: `npm run build`
- **Production Start**: `npm start`

## Deployment Checklist
- [ ] Enable Email/Password provider in Firebase Authentication Console.
- [ ] Verify authorized domains in Firebase Authentication Console.
- [ ] Confirm `firestore.rules` and `firestore.indexes.json` are deployed.
- [ ] Set `RENDER_UPLOAD_TOKEN` and GitHub OAuth credentials in server environment variables.
- [ ] Verify admin sign-in with `tanishqlalwani202@gmail.com` shows `Admin Status: Active`.
