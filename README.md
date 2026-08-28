# FizLab (ফিজল্যাব) — 3D Physics Simulation Studio

Browser-based classroom studio: type a physics formula, bind it to a live 3D scene, teach with sliders, vectors, graphs, quizzes and presentation mode. Works offline as a PWA. **Everything is free.**

**Live:** https://md-abdullah-mulla.github.io/fizlab/

> Physics er sutro likhlei — oi sutro ta live 3D simulation hoye uthe jabe.

**Tutorial (Bangla voice, ~1.5 min):** watch `FizLab-tutorial-bangla.mp4` in this repo, or after deploy: https://md-abdullah-mulla.github.io/fizlab/FizLab-tutorial-bangla.mp4

## How to start (3 steps)

1. Pick a lab from the **Scene library** (left). Filter by HSC chapter if you want.
2. Press **Play** (or hit Space).
3. Drag sliders — the 3D world, readout and graphs update together.

Bangla UI: click **বাং / EN** in the title bar.

**Phone / tablet:** the 3D view fills the screen. Bottom tabs — **3D · Labs · Sliders · Values** — open sheets. Pick a lab, it jumps back to 3D. Toolbar scrolls sideways. Sliders are large enough for a finger.

## Labs (HSC 1st + 2nd paper)

1. Projectile motion  
2. Simple pendulum  
3. Spring–mass  
4. Inclined plane  
5. Elastic / inelastic collision  
6. Free fall  
7. Atwood machine  
8. Vector addition  
9. Uniform circular motion  
10. Gravity & orbit  
11. Standing wave on a string  
12. Coulomb force  
13. DC circuit + capacitor  
14. Refraction & TIR  
15. Photoelectric effect  
16. Bohr hydrogen atom  
17. Buoyancy  

## Classroom tools

- Formula editor (text / LaTeX / preset) with auto scene suggest  
- Live sliders, force/velocity arrows, trajectory traces  
- Ghost theoretical path (projectile) and Twin universe (Moon *g*)  
- Graphs, energy bars, quiz generator, printable worksheet  
- Presentation mode with laser + annotation  
- Share link (`#fiz=…`) and student Explore mode  
- Record WebM, CSV export, PNG screenshot  
- Offline PWA, Dark/Light theme, EN/বাংলা  

## Stack

- React 18 + TypeScript + Vite  
- Three.js + React Three Fiber + Drei  
- Deterministic fixed-timestep physics core (1/60 s + interpolation)  
- math.js formula parser, KaTeX display  
- Zustand, Vitest  

Educational scenes use a custom, testable integrator (exact kinematics / RK4 / analytic collisions) so results match HSC formulas.

## Scripts

```bash
npm install
npm run dev      # http://localhost:5173
npm test
npm run typecheck
npm run build
```

## Keyboard

Space play/pause · S step · R reset · V vectors · G graph · F fit · 1/2/3 speed · P present · Ctrl+Z undo · Ctrl+S save

## Privacy

Never commit tokens or `.env` files. If a secret was pasted into chat or a terminal, revoke it immediately on GitHub → Settings → Developer settings → Personal access tokens.
