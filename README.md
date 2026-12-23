# Ritik Raj — Portfolio

A responsive portfolio built with Next.js and TypeScript. It features a scroll-driven 3D video-ribbon hero, project showcases, skills, achievements, education, and linked certificates.

## Tech stack

- Next.js 15 with the App Router
- React 19 and TypeScript
- Tailwind CSS
- Three.js for the 3D hero
- GSAP and ScrollTrigger for scroll animations
- Lenis for smooth scrolling
- Framer Motion for interface animations

## Getting started

### Requirements

- Node.js 18.18 or newer
- npm

### Install and run locally

From this directory:

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run the Next.js linter |

Build before starting the production server:

```bash
npm run build
npm start
```

## Project structure

```text
app/                  Next.js routes, layout, global styles, and metadata
components/           Portfolio sections and shared UI
data/profile.ts       Portfolio content, links, and media configuration
public/logos/         Technology logos
public/videos/        Hero and project videos
public/previews/      Project poster images referenced by profile data
```

## Updating portfolio content

Edit [`data/profile.ts`](./data/profile.ts) to update the portfolio's profile details, hero copy, project information, skills, achievements, education, certifications, and links.

## Media assets

Hero and project video paths are configured in `data/profile.ts` and point into `public/videos/`. Replace the files there to use your own recordings while keeping the configured filenames, or update the paths in the data file.

Project poster images are configured under `public/previews/`:

- `equityintel.png`
- `devconnection.png`
- `ledgerx.png`
- `swifttransit.jpg`

Add the matching files if you want to use local project posters.

## Deployment

This is a standard Next.js app and can be deployed to [Vercel](https://vercel.com):

1. Push the project to a Git repository.
2. Import the repository into Vercel.
3. Build with `npm run build` and deploy.
4. Update the canonical site URL in `app/sitemap.ts` and `app/robots.ts` when configuring a custom domain.

## Contact

- [LinkedIn](https://www.linkedin.com/in/ritik5504/)
- [GitHub](https://github.com/ritik5504)
- [LeetCode](https://leetcode.com/u/ritik5504/)
- [Email](mailto:rajritik34@gmail.com)
