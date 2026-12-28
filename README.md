# NovaCart
React + Vite storefront with Bootstrap 5.3, Node/Express API and JSON-file data. The layout, responsive grid, navigation, buttons, forms, cards, spacing and controls use Bootstrap 5 classes. `frontend/src/styles.css` contains only small brand, typography and image-treatment overrides.

## Run locally
1. Backend: `cd backend && npm install && npm run dev` (port 5000)
2. Frontend: `cd frontend && npm install && npm run dev` (port 5173)
3. Demo admin: `admin@novacart.demo` / `Admin123!`

JSON files are in `backend/data`. This is a learning/demo setup, not production-secure: passwords are plain text, admin endpoints are not protected, and cloud filesystems may be ephemeral. Use a database and proper auth before real commerce. No real payment processing is included.

## Deploy
Push this folder to GitHub. Deploy `backend` as a Render web service (`npm install`, `npm start`) and set `CLIENT_ORIGIN` to your Vercel URL. Deploy `frontend` on Vercel with root `frontend`, build `npm run build`, output `dist`, and `VITE_API_URL` set to the Render API URL ending in `/api`. JSON writes on Render may not persist unless a persistent disk is configured and `DATA_DIR` points to it.