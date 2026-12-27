# Poornima R. Bundela — Portfolio

A React/Vite portfolio with a private admin dashboard and an Express, MongoDB, and Mongoose API. Projects, achievements, and contact messages are managed through the dashboard at `/admin`.

## Features

- Responsive public portfolio with profile, skills, achievements, hobbies, videos, and contact sections.
- Admin-managed projects, photos, achievements, hobbies, published videos, resume, and theme song.
- Individual, pre-rendered project pages using the saved project descriptions.
- Search metadata, Person structured data, `robots.txt`, and a generated sitemap.
- Uploaded project, hobby, and profile images are resized and compressed to WebP when that reduces their size.

## Tech stack

- Frontend: React 18, React Router, Vite, GSAP.
- Backend: Node.js, Express, Mongoose, MongoDB GridFS.
- Supporting services: Cloudinary for uploaded demo videos; bcrypt and JWT for admin authentication.

## Local setup

### Requirements

- Node.js 20.19 or later
- MongoDB (local, or a MongoDB Atlas database)
- Cloudinary account for uploaded demo videos (optional if you only use YouTube links)

### Start the API

```powershell
cd server
npm install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

The server reads `server/.env` whether it is launched from the project root or the `server` directory. The local defaults use MongoDB at `127.0.0.1:27017` and the Vite origin `http://localhost:5173`. Set a random `JWT_SECRET` of at least 32 characters, `ADMIN_USERNAME`, and a unique `ADMIN_PASSWORD` of at least 12 characters in `server/.env`. Images are stored in MongoDB GridFS; add Cloudinary credentials only if you use the optional project demo-video upload. Keep `.env` private; it is ignored by Git.

For local MongoDB on Windows, install MongoDB Community Server from [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community) and install it as a Windows service. In an elevated PowerShell terminal, start it if needed:

```powershell
Start-Service MongoDB
```

Alternatively, create a free MongoDB Atlas cluster and set its connection string as `MONGODB_URI` in `server/.env`.

Seed the single admin account and start the API:

```powershell
npm run seed
npm run dev
```

You can also start the API from the project root with `node server/src/index.js`.

The seed command hashes the configured password with bcrypt. It refuses to overwrite an existing admin; there is no public signup or password-reset route.

### Start the website

In a second terminal, from the project root:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

The default API URL is `https://portfolio-prb-1.onrender.com/api`. For local API development, set `VITE_API_URL=http://localhost:5000/api` in the root `.env`. The backend must allow the frontend origin through `FRONTEND_URL`. Sign in at `http://localhost:5173/admin/login`.

For a production build, set `VITE_SITE_URL` to the canonical website origin and `VITE_PRERENDER_ORIGIN` to the frontend origin accepted by the API (the same value as `FRONTEND_URL`). The build reads public API feeds to generate HTML for the homepage, videos page, and each project. `VITE_PRERENDER_API_URL` can override the data source for local builds; otherwise prerender uses `VITE_API_URL`. If no site URL is supplied, the generated canonical and sitemap use `https://YOUR-DOMAIN.com` as a placeholder.

Production build and preview (the API must be running and its public endpoints must be reachable during the build):

```powershell
npm run build
npm run preview
```

## API overview

- `GET /api/projects`, `GET /api/achievements`, `GET /api/hobbies`, `GET /api/videos` (published videos only), and `GET /api/profile` are public.
- `GET /api/images/:id` streams a public image from the GridFS `images` bucket. Admins upload JPG, PNG, or WebP images up to 2 MB through `POST /api/uploads/image`; image deletion is protected.
- Admins manage videos through `/api/videos` (create, edit, publish/unpublish, and delete). A video can use a validated YouTube URL or an MP4/WebM upload up to 100 MB. Uploads are sent directly from memory to Cloudinary; no video is stored on the API server's disk or in MongoDB. Configure the Cloudinary variables in `server/.env` to use uploaded videos.
- The profile's `POST /api/profile/resume` and `DELETE /api/profile/resume` endpoints are admin-only. Resumes are PDF-only, limited to 5 MB, and stored in the MongoDB GridFS `resumes` bucket. `GET /api/profile/resume/file` always streams the current resume and sends no-cache headers so the public download reflects replacements.
- `POST /api/messages` accepts contact form submissions.
- `/api/auth/login` and `/api/auth/logout` manage the admin's httpOnly JWT cookie; `/api/auth/me` checks the current session.
- Admin-only endpoints create, edit, and delete projects, achievements, hobbies, and videos; view messages; manage separate hero and About photos; and upload, replace, or remove the resume.
- Admins can upload, replace, or remove one MP3 theme song up to 5 MB in the Profile tab. It is stored in the MongoDB GridFS `songs` bucket and streamed publicly from `/api/profile/theme-song`; the hero button appears only while a song is configured.
- Login and contact submissions are rate limited. Requests are validated, CORS is restricted to `FRONTEND_URL`, state-changing requests require that origin, and Helmet security headers are enabled.
- GridFS validates image content and accepts JPG, PNG, or WebP up to 2 MB for projects, hobbies, video thumbnails, and both profile photos. Resume and demo-video uploads are checked against their file contents as well as their names; video uploads accept MP4 or WebM up to 100 MB.

## Free hosting guide

1. **MongoDB Atlas:** create a free database cluster, a database user, and an IP access rule suitable for your API host. Use its connection string as `MONGODB_URI`.
2. **Cloudinary (for uploaded videos):** create a free account and add the cloud name, API key, and API secret to the backend environment. YouTube-hosted videos do not require Cloudinary.
3. **API on Render:** create a free Web Service from this repository with root directory `server`, build command `npm install`, and start command `npm start`. Set the backend variables from `server/.env.example`; use the deployed frontend origin (without a trailing slash) as `FRONTEND_URL`, set `NODE_ENV=production`, and use a strong random `JWT_SECRET`. After deploy, run `npm run seed` from the service's shell once to create the admin account.
4. **Website on Vercel:** import the repository, use `npm run build` and `dist`, and set `VITE_API_URL=https://portfolio-prb-1.onrender.com/api`. The included rewrite supports `/admin` client-side routes.
5. Once the frontend URL is assigned, set that exact origin in the Render `FRONTEND_URL` variable and redeploy the API. Production sessions use secure, cross-site cookies; the frontend must use HTTPS.

Free hosting plans may sleep when idle. Keep all real credentials in the hosting provider's environment settings and local `.env` files; never commit them.

## Personalize the portfolio

Edit `src/data/portfolio.js` for the static introduction, skills, social and college URLs, and contact copy. Add projects, videos, achievements, and hobbies through the admin dashboard.
