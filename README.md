# NovaCart

NovaCart is a learning/demo storefront built with **React, Vite, React Router and Bootstrap 5**. Its API uses **Node.js, Express and JSON files** for storage.

## Project structure

```text
novacart/
├── frontend/
│   ├── src/
│   │   ├── app/                 # App composition and providers
│   │   ├── components/          # Shared layout, maps, auth and product components
│   │   ├── context/             # Authentication and cart state
│   │   ├── hooks/               # Reusable data hooks
│   │   ├── pages/               # One file per route/page, including admin orders
│   │   ├── services/            # API client and endpoint modules
│   │   ├── styles/              # Small brand-specific CSS only
│   │   └── utils/                # Formatting and browser storage helpers
│   └── vercel.json               # SPA route fallback
└── backend/
    ├── data/                     # JSON collections
    └── src/
        ├── config/               # Environment configuration
        ├── controllers/          # HTTP request handlers
        ├── middleware/           # Authentication and errors
        ├── routes/               # API route registration
        ├── services/             # JSON store, auth, Google, password and token logic
        └── utils/                # Shared server helpers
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

Set `VITE_GOOGLE_CLIENT_ID` to the Web OAuth client ID and `VITE_GOOGLE_MAPS_API_KEY` to a restricted Maps API key. The Vite app runs at `http://localhost:5173`.

## Google sign-in setup

NovaCart uses Google Identity Services for sign-in (not the Gmail API). Create a Google Cloud OAuth client with application type **Web application**. Add these Authorized JavaScript origins:

- `https://novacart-mu-navy.vercel.app`
- `http://localhost:5173`

Use the same OAuth client ID in both places:

- Render backend: `GOOGLE_CLIENT_ID`
- Vercel frontend: `VITE_GOOGLE_CLIENT_ID`

The backend verifies Google's ID token with Google's official Node.js authentication library before creating a NovaCart session. First-time sign-ins create a customer account; an existing account with the same verified email is linked to the Google identity. The Google `sub` is stored as the stable provider identifier. Google sign-in does not request Gmail inbox access.

## Google Maps setup

NovaCart checkout includes Google Places address autocomplete and an interactive map. Customers can search for an Indian address, select a suggestion, click the map, or drag the marker. The selected address, city, PIN code and latitude/longitude are filled into the checkout form; customers can edit the address fields before ordering.

1. In Google Cloud Console, enable **Maps JavaScript API** and **Places API (New)** for the project.
2. Create a separate API key for the browser map integration.
3. Restrict the key to **Websites (HTTP referrers)** and add:
   - `https://novacart-mu-navy.vercel.app/*`
   - `http://localhost:5173/*`
4. Under API restrictions, allow **Maps JavaScript API**, **Places API (New)** and **Geocoding API** (the map pin uses reverse geocoding).
5. Set `VITE_GOOGLE_MAPS_API_KEY` in Vercel for Production, Preview and Development, then redeploy the frontend.

Google Maps Platform requires a valid API key and an enabled billing account for usage. The browser key is visible to browsers by design, so restrict it by HTTP referrer and API. NovaCart does not use the Gmail API for maps, and the Google sign-in client ID is not a Maps API key.

Without a Maps API key, customers can still enter their delivery details manually; the address autocomplete/map panel explains that Maps configuration is pending.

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
- Environment variables: `VITE_API_URL=https://<your-render-service>/api`, `VITE_GOOGLE_CLIENT_ID=<your-web-client-id>`, and `VITE_GOOGLE_MAPS_API_KEY=<your-restricted-maps-key>`.

The included `frontend/vercel.json` handles client-side route refreshes.

## Security and scope notes

Passwords are stored as salted scrypt hashes. API sessions use signed, expiring bearer tokens. Google credentials are verified server-side against the configured OAuth client ID; the backend only accepts verified Google email claims. Maps data is selected in the browser and optional coordinates are stored with the shipping address; no Maps secret is placed in the backend. Order endpoints use the signed-in user's identity, and the backend calculates order totals from trusted product data rather than accepting a client total. Admin order listing and status changes require an administrator token. Admin credentials are created from the `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables on backend startup.

This is still a demo, not a payment-enabled production store. Add rate limiting, stronger input validation, operational monitoring, backups and a real database before handling real customer data. The JSON-file store is suitable only for low-volume demos and requires durable storage in a hosted environment. No payment gateway is integrated.
