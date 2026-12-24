# CareerMailer

CareerMailer is a React application backed by the .NET Mail Automation API. Application pages and email sending require an authenticated application session. The API sends each message through Gmail SMTP; SMTP credentials remain on the backend.

## Features

- Dashboard and email history from the backend database
- Mail template editing and resume upload/update
- Send to individual or sequentially processed recipients
- HTML and plain-text message bodies with the latest uploaded resume attached
- Recipient extraction from images (browser OCR) and Excel/CSV imports
- SMTP sender status and application settings

## Frontend setup

Install dependencies and configure the API URL:

```powershell
npm install
Copy-Item .env.example .env
```

Set `VITE_API_BASE_URL` in `.env` to the backend API URL. For local development, the default is `https://localhost:7273/api`.

Run the frontend and create a production build:

```powershell
npm run dev
npm run build
```

## Backend setup

Use the existing project at `D:\mail automation\mail-automation-api\mail-automation`. Configure the application login and Gmail SMTP credentials with .NET User Secrets from that directory:

```powershell
dotnet user-secrets set "ApplicationAuth:Email" "your-application-login@example.com"
dotnet user-secrets set "ApplicationAuth:Password" "<strong-unique-application-password>"
dotnet user-secrets set "Smtp:SenderEmail" "your-gmail-address@gmail.com"
dotnet user-secrets set "Smtp:AppPassword" "<gmail-app-password>"
dotnet run
```

Use a unique application password for the app login. The Gmail App Password is a separate credential and must never be entered in the frontend. The backend reads the equivalent environment variables `ApplicationAuth__Email`, `ApplicationAuth__Password`, `Smtp__SenderEmail`, and `Smtp__AppPassword` when deploying outside development. Do not put these secrets in `appsettings.json`, source control, API responses, or chat.

SMTP uses `smtp.gmail.com:587` with STARTTLS and username/password authentication. Create a Gmail App Password for the configured sender account (Google requires 2-Step Verification). The SMTP sender address is returned as read-only configuration for the authenticated UI; the App Password is not returned. Keep the application login email aligned with the existing account email if you need to continue using that account's resumes, templates, settings, and history.

The backend uses the configured SQL Server connection string and applies EF Core migrations at startup. Set `Frontend:Origin` to the deployed frontend origin and use HTTPS so the secure, HTTP-only application cookie can be sent by the browser. Ensure the API's CORS origins match the frontend.

## Sending and Gmail limits

Every recipient receives a separate message. Batch sends are processed sequentially with a one-second interval and are limited to 100 recipients per request; do not use bulk BCC, circumvent Gmail quotas, or send unsolicited mail. Send only to recipients who are authorized to receive the message, honor Gmail's sending limits and anti-spam policies, and check Email History before retrying an outcome marked unknown.

SMTP connection, authentication, recipient, and quota failures are recorded in Email History with sanitized messages. Application authentication and authorization protect the sending endpoints independently of Gmail SMTP authentication.

## Deployment

Build and deploy the frontend `dist/` output, set `VITE_API_BASE_URL` to the deployed backend API, and configure the backend secrets using the deployment platform's secret/environment-variable store. Do not expose SMTP credentials through `VITE_*` variables.
