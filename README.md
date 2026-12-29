# GlooGoals

A private journal and growth archive. Next.js, MongoDB Atlas, media from Google Drive.

## Run locally

1. `npm install`
2. Copy `.env.example` to `.env.local` and set `MONGODB_URI`.
3. `npm run hash-password`, then copy the two printed lines into `.env.local`.
4. `npm run dev`, then open http://localhost:3000 and log in.

To change the password, run step 3 again. To end existing sessions too, use
Settings, then "Sign out of all devices".

## Commands

- `npm test`: unit tests
- `npm run lint`
- `npm run build`
