# GlooGoals

A private journal and growth archive. Next.js on Vercel, MongoDB Atlas, photos
and videos from Google Drive.

## Run locally

1. `npm install`
2. Copy `.env.example` to `.env.local` and set `MONGODB_URI`.
3. `npm run hash-password`, then copy the two printed lines into `.env.local`.
4. `npm run dev`, then open http://localhost:3000 and log in.

To change the password, run step 3 again and update Vercel too. To end existing
sessions, use Settings, then "Sign out of all devices".

## Photos and videos

In Drive, set the file to "Anyone with the link: Viewer", then paste its link
into an entry. Turning off an entry's share link does not close the Drive link.

## Backups (do this monthly)

1. `npm run backup` saves all data to `backups/<date>/`.
2. Download your Drive folder of photos and videos and keep it with the backup.

To restore: `npm run restore -- backups/<date> <database-name>`. Add `--replace`
to overwrite a database that already has data.

## Checks

- `npm test` (on Windows, run from a terminal whose path starts with a capital drive letter)
- `npm run lint`
- `npm run build`
