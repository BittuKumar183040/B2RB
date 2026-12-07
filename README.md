# B2RB Resume Builder

This React and Vite frontend connects directly to the B2RB Express API. It uses an HTTP-only cookie for sign-in and resume requests.

## Run locally

Run `npm ci`, then `npm run dev`. Set `VITE_API_URL` in `.env` to your backend origin (for example, `http://localhost:3000`). Set the backend’s `FRONTEND_URL` to the origin that Vite prints at startup.

## Deploy

Set `VITE_API_URL` to the public HTTPS backend origin before running `npm run build`. Vite writes the site to `dist`. Rebuild after changing the API URL. The backend README describes cookie settings for production domains and the Google OAuth callback.

The production frontend at `b2-rb.vercel.app` defaults to `https://b2-rb-backend.vercel.app`. An explicit `VITE_API_URL` takes precedence.
