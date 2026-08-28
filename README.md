# FizLab — 3D Physics Simulation Studio

Browser-based classroom studio: type a physics formula, bind it to a live 3D scene, teach with sliders, vectors, graphs, quizzes and presentation mode. Works offline as a PWA.

## Stack

- React 18 + TypeScript + Vite
- Three.js + React Three Fiber + Drei
- Deterministic fixed-timestep physics core (1/60 s + interpolation)
- math.js formula parser, KaTeX display
- Zustand, Vitest

Educational scenes use a custom, testable integrator (exact kinematics / RK4 / analytic collisions) so results match HSC formulas. This is the right classroom engine; a general WASM rigid-body solver is reserved for later unconstrained construction.

## MVP scenes

1. Projectile motion  
2. Simple pendulum  
3. Spring–mass  
4. Inclined plane  
5. Elastic / inelastic collision  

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
