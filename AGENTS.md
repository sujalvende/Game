# Number Club — Agent Brief

## Product intent
Build and maintain an original, responsive number-guessing game. The uploaded reference establishes the gameplay flow only; do not reproduce its blue neon composition, panel layout, icon treatment, or decorative motifs.

## Design direction
- Keep the original Number Club art direction: warm paper canvas, charcoal game surface, restrained acid-lime accents, muted periwinkle and coral, editorial serif display type paired with compact monospace metadata.
- Make the game itself the hero. Show live, real UI rather than static mockups.
- Prefer purposeful spacing, clear hierarchy, and small interaction details over visual noise.
- Preserve the responsive layout and readable controls at 390px, 768px, 1024px, and wide desktop sizes.
- Do not add stock illustrations or generic dashboard cards. CSS-led visual assets are intentional here.

## Gameplay contract
- A round chooses one integer in the inclusive range 1–100.
- The player gets 10 valid, unique guesses.
- Invalid, fractional, out-of-range, and duplicate entries must not consume an attempt.
- A lower guess prompts the player to go higher; a higher guess prompts the player to go lower.
- Correct guesses end the round with a win; the tenth incorrect guess ends the round and reveals the answer.
- Reset starts a fresh round. Home returns to the ready state.
- Persist cumulative score, games played, wins, current streak, best streak, and best single-round score in localStorage.
- Score award for a win: 100 + 15 points per unused attempt.

## Quality bar
- This is a dependency-free static site. Do not introduce a framework or runtime dependency without a clear reason.
- All controls must work with pointer, touch, and keyboard.
- Preserve visible focus states, semantic labels, live announcements for feedback, and minimum 44px mobile control targets.
- Respect `prefers-reduced-motion`; never disable browser zoom.
- Keep mobile number entry at 16px or larger to avoid iOS auto-zoom.
- Avoid dead controls, fake links, and misleading success states.
- Keep game state logic in `src/main.js`; keep visual styling in `src/styles.css`.
- Before merging changes, serve the site locally and manually test a win, a loss, duplicate input, out-of-range input, reset, home, and persistence after refresh.

## Design-agent references
These GitHub skills and guidelines informed the current direction. Use them when an agent continues design or implementation work:

- Taste Skill — `npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"`
  - https://github.com/Leonxlnx/taste-skill
- UI UX Pro Max — `npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max`
  - https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- Vercel Web Interface Guidelines — `npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines`
  - https://github.com/vercel-labs/web-interface-guidelines

These references were reviewed for this build; do not claim the skills are installed unless their setup commands have actually been run in the development environment.
