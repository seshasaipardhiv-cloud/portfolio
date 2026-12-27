# Pardhiv Sesha Sai — Portfolio

[![Live Website](https://img.shields.io/badge/Live_Website-pardhiv--sesha--sai.onrender.com-dc6b38?style=for-the-badge)](https://pardhiv-sesha-sai.onrender.com)

**[Launch Live Website →](https://pardhiv-sesha-sai.onrender.com)**

Personal portfolio for **Pardhiv Sesha Sai**, highlighting AI/ML systems engineering, scientific computing, structural bioinformatics research, and full-stack 3D web engineering.

## Featured Works

- **01 · KAIROS** — Evidence-scoped 7-layer wildfire digital twin ([seshasaipardhiv-cloud/KAIROS](https://github.com/seshasaipardhiv-cloud/KAIROS))
- **02 · Protein–DNA 3D Structural Perturbation Benchmark** — Multi-target SE(3) geometric learning benchmark beyond scalar ΔΔG (`N = 303` experimental crystal pairs, `<30%` sequence-identity CV)
- **03 · WorkPilot V3** — AI workplace incident simulator with a Three.js 3D office lounge ([Matsols-ks/WorkPilot](https://github.com/Matsols-ks/WorkPilot))
- **04 · ParkWise Smart** — Dockerized Spring Boot 3.2.5 IoT parking & Razorpay platform ([seshasaipardhiv51-creator/parkwise](https://github.com/seshasaipardhiv51-creator/parkwise))

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Deploy on Render

This repository includes a [`render.yaml`](./render.yaml) static-site Blueprint configured for:

- **Service Name:** `pardhiv-sesha-sai`
- **Build Command:** `npm ci && npm run build`
- **Publish Directory:** `./dist`
- **SPA Rewrite:** `/* -> /index.html`
