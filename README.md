# Ollie: Phone-Hop Adventure

A vibrant 2D platformer built with React, TypeScript, Tailwind CSS, and HTML5 Canvas. Race through four themed worlds, collect smartphone tokens and special **Find X10 Pro** pickups, uncover hidden routes, and unlock cosmetic outfits.

## Features

- **4 Themed Stages**:
  - **OPPO City**: Brick rooftops, billboards, and moving sky-lifts.
  - **Cloud Circuit**: Floating sky-decks, upward wind gusts, and a secret Nimbus sanctuary.
  - **Jungle Signal**: Springy bounce mushrooms, climbable vines, and hidden root tunnels.
  - **Neon Lab**: Conveyor belts, blinking light bridges, and switch-activated laser gates.
- **Cosmetic Wardrobe**: Unlock outfits with earned **Ollie Coins** or by completing achievements—purely cosmetic with identical gameplay physics.
- **Responsive Controls & Audio**: Keyboard (`WASD` / Arrow keys / `Space`) and mobile touch controls, plus synthesized Web Audio API sound effects.

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Publishing to GitHub & GitHub Pages

1. Create a new repository on GitHub (for example, `ollie-phone-hop-adventure`).
2. Push this project to your repository:

```bash
git init
git add .
git commit -m "Initial commit: Ollie Phone-Hop Adventure"
git branch -M main
git remote add origin https://github.com/<your-username>/ollie-phone-hop-adventure.git
git push -u origin main
```

3. To host it live for free on **GitHub Pages**, open your repository's **Settings → Pages**, set **Source** to **GitHub Actions**, and the included `.github/workflows/deploy.yml` workflow will automatically build and deploy the game on every push to `main`.

## Rights Note

This is a fan prototype concept. If you plan to publish commercially, ensure you have permission to use OPPO's Ollie character, logos, and product imagery, or swap in your own original mascot and fictional phone designs.
