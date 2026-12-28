# NovaCart

NovaCart is a learning/demo storefront built with **React, Vite, React Router and Bootstrap 5**. Its API uses **Node.js, Express and JSON files** for storage.

## Project structure

```text
novacart/
├── frontend/
│   ├── src/
│   │   ├── app/                 # App composition and providers
│   │   ├── components/          # Shared layout, auth and product components
│   │   ├── context/             # Authentication and cart state
│   │   ├── hooks/               # Reusable data hooks
│   │   ├── pages/               # One file per route/page, including admin orders
│   │   ├── services/            # API client and endpoint modules
│   │   ├── styles/              # Small brand-specific CSS only
│   │   └── utils/               # Formatting and browser storage helpers
│   └── vercel.json              # SPA route fallback
└── backend/
    ├── data/                    # JSON collections
    └── src/
        ├── config/              # Environment configuration
        ├── controllers/         # HTTP request handlers
        ├── middleware/          # Authentication and errors
        ├── routes/              # API route registration
        ├── services/            # JSON store, auth, Google, password and token logic
        └── utils/               # Shared server helpers
```

## Run locally

### 1. Start the backend

```bash
cd backend
npm install
cp .env.example .env
```

Set `JWT_SECRET` to a random secret of at least 32 characters. Set `GOOGLE_CLIENT_ID` to a Web OAuth client ID from Google Cloud to enable Google sign-in. To bootstrap an admin account, also set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (at least 12 characters). Then run:

```bash
npm run dev
```

The API runs at `http://localhost:5000`.

### 2. Start the frontend

In another terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Set `VITE_GOOGLE_CLIENT_ID` to the same Web OAuth client ID. The Vite app runs at `http://localhost:5173`.

## Google sign-in setup

NovaCart uses Google Identity Services for sign-in (not the Gmail API). Create a Google Cloud OAuth client with application type **Web application**. Add these Authorized JavaScript origins:

- `https://novacart-mu-navy.vercel.app`
- `http://localhost:5173`

Use the same client ID in both places:

- Render backend: `GOOGLE_CLIENT_ID`
- Vercel frontend: `VITE_GOOGLE_CLIENT_ID`

The backend verifies Google's ID token with Google's official Node.js authentication library before creating a NovaCart session. First-time sign-ins create a customer account; an existing account with the same verified email is linked to the Google identity. The Google `sub` is stored as the stable provider identifier. Google sign-in does not request Gmail inbox access.

## Deploy

### Backend (Render)

- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Configure `JWT_SECRET`, `CLIENT_ORIGIN`, `GOOGLE_CLIENT_ID`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
- For persistent JSON data, attach a persistent disk and set `DATA_DIR` to its mount path.

### Frontend (Vercel)

- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: `VITE_API_URL=https://<your-render-service>/api` and `VITE_GOOGLE_CLIENT_ID=<your-web-client-id>`

The included `frontend/vercel.json` handles client-side route refreshes.

## Security and scope notes

Passwords are stored as salted scrypt hashes. API sessions use signed, expiring bearer tokens. Google credentials are verified server-side against the configured OAuth client ID; the backend only accepts verified Google email claims. Order endpoints use the signed-in user's identity, and the backend calculates order totals from trusted product data rather than accepting a client total. Admin order listing and status changes require an administrator token. Admin credentials are created from the `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables on backend startup.

This is still a demo, not a payment-enabled production store. Add rate limiting, stronger input validation, operational monitoring, backups and a real database before handling real customer data. The JSON-file store is suitable only for low-volume demos and requires durable storage in a hosted environment. No payment gateway is integrated.
