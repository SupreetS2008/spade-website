# SPADE Website

A responsive website for **SPADE — Student Project Association for Developing Engineers** at Texas A&M University, helping students discover projects, officers and ways to join.

**[Live website](https://spade-tamu.github.io/)** · [Portfolio case study](https://supreets2008.github.io/engineering-portfolio/#project-spade)

[![Website checks](https://github.com/SupreetS2008/spade-website/actions/workflows/ci.yml/badge.svg)](https://github.com/SupreetS2008/spade-website/actions/workflows/ci.yml)

![SPADE website preview](https://raw.githubusercontent.com/SupreetS2008/SupreetS2008/main/assets/projects/spade.jpg)

A single-page, smooth-scrolling site in SPADE's colors (orange `#F73904`, near-black `#0B0B0B`, white), with a playing-card theme built around the SPADE logo.

## Sections

1. **Hero:** the SPADE wordmark with a glowing outline spade and falling cards
2. **Mission:** the club mission statement
3. **How we work:** the five meeting types (Concept, Training, Design, Build, Evaluation)
4. **Project 1:** RC Truck with Robotic Arm, with drag-to-spin 3D models and the project timeline
5. **Officers:** playing cards that flip to show contact info
6. **Join:** link to the SPADE Discord

## Tech

- [Vite](https://vite.dev) + React + TypeScript
- [Tailwind CSS](https://tailwindcss.com) v4
- [Lenis](https://lenis.darkroom.engineering) for smooth scrolling
- [Motion](https://motion.dev) for animation
- `FlipCard` and `Dither` components from [React Bits](https://reactbits.dev)

## Run it locally

Requires Node.js 24 and npm. No API keys are needed.

```bash
git clone https://github.com/SupreetS2008/spade-website.git
cd spade-website
npm ci
npm run dev
```

Then open http://localhost:5173.

## Build

```bash
npm run build
```

The finished site is written to `dist/`.

## Editing content

All text lives in [`src/lib/content.ts`](src/lib/content.ts): the mission, meeting types, project specs, timeline, officers and the Discord link. To add an officer's email, set the `email` field on that officer; cards without one link to the Discord instead.

Images are in `public/brand/`.

## Deploying to GitHub Pages

This repo includes a workflow (`.github/workflows/deploy.yml`) that builds and publishes the site on every push to `main`.

1. Push this repo to GitHub.
2. In the repo, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to `main` (or run the workflow from the **Actions** tab).

The site will be live at `https://<your-username>.github.io/<repo-name>/`.

## Test

```sh
node --test tests/*.test.mjs
npm run build
```

The regression checks cover project metadata, the five-stage project process, navigation and timeline consistency. The production build checks TypeScript and Vite compilation. The interactive site is a frontend portfolio and club-information site, not a robotics simulation.

## Attribution and lessons

The project combines original club branding/content with the React Bits components credited above. AI-assisted implementation was used; the site is organized around a single content module so club updates can be made without rewriting components. Next: expand accessibility and browser-level tests.
