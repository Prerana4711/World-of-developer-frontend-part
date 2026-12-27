# DeveloperWorld

A platform where developers create a profile, discover other developers, send connection requests, and build their network.

**Stack:** React 19, Redux Toolkit, React Router 7, Tailwind CSS 4 + daisyUI, Axios, Vite.
**Backend:** [World-of-developer-backend](https://github.com/Prerana4711/World-of-developer-backend) (Express + MongoDB).

## Features

- **Landing page and one-click demo.** Visitors can try a shared sample account without signing up
- **Developer profiles:** headline, experience, city, bio, skills, GitHub/LinkedIn/website links, and a photo. Photos are cropped and compressed in the browser (about 480 px WebP, usually under 60 KB). People without a photo get coloured initials
- **Discover:** one developer at a time, *Interested* or *Ignore*, filtered by skill, with a count of who's left
- **Requests:** accept or decline the ones you receive, and see or withdraw the ones you sent
- **Connections:** search your network, open anyone's full profile, remove a connection
- **Messages:** chat with connections. New messages appear within a few seconds, with unread badges in the navbar
- **Settings:** change password, delete account
- Sessions use a secure httpOnly cookie

## Run locally

Start the backend on port 3000 first, then:

```bash
npm install
npm run dev      # http://localhost:5173
```

Vite forwards `/api/*` to `http://localhost:3000`, so no extra config is needed.

## How it reaches the API

The app calls `/api/...` on its own domain.
Locally, Vite proxies that path to the backend.
On Vercel, `vercel.json` rewrites `/api/:path*` to the deployed backend.
This keeps the login cookie first-party, so login works in every browser, including Safari and incognito windows.
`vercel.json` also sends every other path to `index.html`, so refreshing a page like `/profile/view` doesn't give a 404.

## Deploying on Vercel

1. Deploy the backend and copy its URL.
2. In `vercel.json`, replace `https://REPLACE-WITH-YOUR-BACKEND.vercel.app` with that URL, then commit and push.
3. Import this repo in Vercel. The Vite framework preset is detected automatically; no environment variables are needed.
