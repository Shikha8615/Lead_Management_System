# LeadFlow — Automated Lead Management & Email Tracking System

## Features
- **Lead Capture Form** — Name, Email, Phone, Company, Requirement
- **Database Storage** — In-memory (swap for Firebase/MongoDB/Supabase)
- **Automated Email** — Personalized email via Nodemailer (Gmail/SMTP)
- **Email Open Tracking** — 1×1 pixel tracking in every email
- **Link Click Tracking** — Redirect proxy records every click
- **Analytics Dashboard** — Total leads, sent, opened, clicked, rates
- **AI Lead Classification** — Claude AI categorizes & prioritizes leads (BONUS)

## Quick Start

### 1. Install all dependencies
```bash
npm run install:all
```

### 2. Configure environment
```bash
cd backend
cp .env.example .env
# Edit .env with your credentials
```

### 3. Run in development
```bash
npm run dev
```
- Frontend: http://localhost:3000
- Backend: http://localhost:3001

---

## Email Setup (Gmail)

1. Go to [Google Account Settings](https://myaccount.google.com)
2. Enable 2-Factor Authentication
3. Search for "App Passwords" → Create one for "Mail"
4. Copy the 16-character password into your `.env`:
   ```
   EMAIL_USER=your@gmail.com
   EMAIL_PASS=xxxx xxxx xxxx xxxx
   ```

---

## Firebase Setup (Optional — Production Database)

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project → Enable Firestore
3. Go to Project Settings → Service Accounts → Generate new private key
4. Save as `backend/serviceAccountKey.json`
5. Install: `cd backend && npm install firebase-admin`
6. Update `.env` with your Firebase database URL
7. Replace the in-memory `db` object in `server.js` with the functions from `firebase-integration.js`

---

## Anthropic AI Setup (Bonus Feature)

1. Get your API key from [console.anthropic.com](https://console.anthropic.com)
2. Add to `.env`: `ANTHROPIC_API_KEY=your-key-here`
3. The AI will automatically classify leads when the form is submitted

---

## Production Deployment

### Build the frontend
```bash
npm run build
```

### Deploy to Render/Railway/Heroku
1. Push to GitHub
2. Connect your repo to Render/Railway
3. Set environment variables in the dashboard
4. The backend serves the built React frontend automatically

### Deploy to Vercel + Supabase
- Frontend → Vercel (set REACT_APP_API_URL to your backend URL)
- Backend → Railway or Render
- Database → Supabase (replace in-memory db with Supabase client)

---

## Architecture

```
User fills form
      ↓
React Frontend
      ↓ POST /api/leads
Express Backend
      ├── Stores lead (in-memory / Firebase)
      ├── Calls Claude AI for classification
      ├── Sends email via Nodemailer
      │     ├── Tracking pixel (1×1 GIF)
      │     └── Trackable link (redirect proxy)
      └── Returns success to frontend

Email opened → GET /api/track/open/:emailId → pixel served → opened=true
Link clicked → GET /api/track/click/:linkId → redirect → clicked=true

GET /api/analytics → Dashboard metrics
```

---

## How Tracking Works

### Email Open Tracking
Each email contains:
```html
<img src="https://yourserver.com/api/track/open/EMAIL_ID" width="1" height="1" />
```
When the email client loads images, our server marks the email as opened.

### Link Click Tracking
The "Learn More" link in the email points to:
```
https://yourserver.com/api/track/click/LINK_ID
```
Our server records the click and immediately redirects to the destination URL.

---

## Tech Stack
- **Frontend**: React 18
- **Backend**: Node.js + Express
- **Email**: Nodemailer (Gmail SMTP)
- **Database**: In-memory (Firebase/Supabase ready)
- **AI**: Anthropic Claude API (lead classification)
- **Tracking**: Custom pixel + redirect proxy
