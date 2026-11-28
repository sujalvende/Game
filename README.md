# Number Club

A responsive, dependency-free number-guessing game. The visual design is intentionally original and uses the uploaded reference for gameplay logic only.

## Run locally

Node.js 18+ is all you need. There is no package installation step:

```bash
npm run dev
```

Then open `http://localhost:4173`. You can also open `index.html` directly in a modern browser.

## Deploy

This is a static website. Deploy the project folder to Vercel, Netlify, or GitHub Pages with no build step. Set the project root to this folder and leave the build command empty.

## Gameplay

- Guess a hidden integer from 1 to 100.
- You have 10 valid, unique attempts.
- Each incorrect guess tells you whether to go higher or lower.
- A win awards `100 + 15 × unused attempts` points.
- Invalid, fractional, out-of-range, and duplicate guesses do not use an attempt.
- Score and personal stats persist in the browser using localStorage.

## Design and agent guidance

The project includes `AGENTS.md` with the design brief, gameplay contract, quality checks, and GitHub skill setup references. The design direction is a warm editorial arcade aesthetic with restrained lime accents, charcoal game surfaces, and a custom CSS-built number motif.

The build was guided by these public GitHub references:

- [Taste Skill](https://github.com/Leonxlnx/taste-skill) — original art direction, coherent design systems, and browser review.
- [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) — design-system and interaction guidance.
- [Vercel Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines) — keyboard access, visible focus, mobile target sizing, reduced motion, and responsive review.

These are references in this project; agent skill installation is not bundled into the app.
