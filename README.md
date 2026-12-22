# CareerMailer – Resume Email Automation

A production-quality, fully functional Resume Email Automation application built with React.js (no backend).

## Features

- **Gmail OAuth 2.0** – Connect your Gmail account and send emails directly
- **Resume Management** – Upload, preview, and manage PDF/DOC/DOCX resumes (stored in IndexedDB)
- **Mail Template Editor** – Rich text editor (TipTap) with live preview
- **Send Mail** – Manual entry, Image OCR (Tesseract.js), and Excel/CSV import
- **Email History** – Full history with status tracking, search, filter, export
- **Dashboard** – Live stats and charts from IndexedDB records
- **Settings** – Gmail management, app preferences, data export/reset

## Tech Stack

React 19 · Vite · TypeScript · Tailwind CSS v4 · Framer Motion · TipTap · Dexie.js (IndexedDB) · Tesseract.js · SheetJS · Recharts · React Hot Toast · Gmail REST API · Google Identity Services

---

## Local Setup

### 1. Clone and install

```bash
git clone <repo-url>
cd email-automation
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and set your Google OAuth Client ID:

```
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id_here
```

### 3. Run development server

```bash
npm run dev
```

### 4. Production build

```bash
npm run build
npm run preview
```

---

## Google Cloud Console Setup

### Step 1 – Create a project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project named **CareerMailer**

### Step 2 – Enable Gmail API

1. Navigate to **APIs & Services → Library**
2. Search for **Gmail API** and click **Enable**

### Step 3 – Configure OAuth Consent Screen

1. Go to **APIs & Services → OAuth consent screen**
2. Select **External** user type
3. Fill in App name: `CareerMailer`, support email, developer email
4. Add scopes:
   - `https://www.googleapis.com/auth/gmail.send`
   - `https://www.googleapis.com/auth/userinfo.email`
   - `https://www.googleapis.com/auth/userinfo.profile`
5. Add test users (your Gmail address) while in testing mode

### Step 4 – Create OAuth 2.0 Client ID

1. Go to **APIs & Services → Credentials**
2. Click **Create Credentials → OAuth client ID**
3. Application type: **Web application**
4. Add Authorized JavaScript origins:
   - `http://localhost:5173` (development)
   - `https://your-production-domain.com` (production)
5. Copy the **Client ID** into your `.env` file

### Step 5 – Production OAuth Verification

For production use beyond test users, submit your app for Google OAuth verification via the consent screen settings.

---

## Deployment

### Vercel

```bash
npm install -g vercel
vercel --prod
```

Set environment variable `VITE_GOOGLE_CLIENT_ID` in Vercel project settings.
Add your Vercel domain to Google OAuth authorized origins.

### Netlify

```bash
npm run build
# Deploy the dist/ folder
```

Set `VITE_GOOGLE_CLIENT_ID` in Netlify environment variables.
The `public/_redirects` file handles SPA routing automatically.

---

## Important Notes

- All data (resume, templates, history) is stored locally in IndexedDB via Dexie.js
- Gmail access tokens are kept in memory only — never persisted to storage
- OCR processing happens entirely in the browser via Tesseract.js
- Excel/CSV parsing happens entirely in the browser via SheetJS
- Emails are sent one-by-one via the Gmail REST API (no bulk BCC)
- Clearing browser storage will remove all local data
