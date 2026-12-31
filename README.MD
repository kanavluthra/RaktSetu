# RaktSetu

A peer-to-peer urgent blood donation and coordination platform designed to connect patients and hospitals with nearby verified donors when every minute counts.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Cloudflare_Pages-F38020?style=flat-square&logo=cloudflarepages&logoColor=white)](https://raktsetu.pages.dev)

---

## Overview

During medical emergencies, finding the right blood group quickly often relies on scattered WhatsApp forwards that go stale within hours. **RaktSetu** centralises urgent appeals into a fast, mobile-friendly interface where patients can submit verified requests and nearby donors can filter and respond immediately.

---

## Features

### Currently Implemented
- **Active Appeals Dashboard** - Displays ongoing blood requests with live urgency counters and donor response counts.
- **Blood Group & Urgency Filtering** - Filter appeals across all eight blood groups (`O+`, `O-`, `A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`) and urgency tiers.
- **OTP-Verified Request Form** - Structured patient appeal submission flow designed to reduce spam and duplicate requests.
- **Custom Startup Preloader** - Lightweight JavaScript preloader featuring a 4-stage animation sequence, 16-bubble Lissajous drift, crimson blood-fill effect, and a liquid glass loading capsule.

### Roadmap (In Future)
- **Smart Radius Matching** - Spatial donor discovery powered by PostgreSQL + PostGIS.
- **Masked Contact Relay** - Privacy-first communication between donors and patients without exposing personal phone numbers publicly.
- **Automated Expiry Tracking** - Time-bound appeals that automatically close once fulfilled or expired.
- **Live Shareable Status Cards** - Dynamic social/WhatsApp preview cards showing blood group, hospital, and real-time fulfilment status.

---

## Tech Stack

| Layer | Current | Planned Architecture |
| :--- | :--- | :--- |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript | PWA / Next.js |
| **Backend API** | -- | FastAPI (Python) |
| **Database** | -- | PostgreSQL + PostGIS (Neon) |
| **Hosting** | Cloudflare Pages | Cloudflare Pages / Vercel |

---

## Project Structure

```text
RaktSetu.com/
├── assets/
│   ├── icons/
│   ├── images/
│   └── logos/
│       ├── RaktSetu_logo.png
│       └── RaktSetu_logo.webp
├── scripts/
│   ├── dock.js
│   └── preloader.js
├── styles/
│   ├── dock.css
│   ├── header.css
│   └── preloader.css
├── index.html
└── README.MD

```

---

## Contributors

- **Kanav Luthra** — [@kanavluthra](https://github.com/kanavluthra)
- **Akshat Mishra** — [@Akshat-Mishra-py](https://github.com/Akshat-Mishra-py)
