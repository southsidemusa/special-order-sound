# Special Order Sound

A visual music discovery universe built around an interactive genre map, intentional listening, and curated cultural pathways.

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![React](https://img.shields.io/badge/React-19-blue)
![D3.js](https://img.shields.io/badge/D3.js-7-orange)

## Features

- **Interactive Track Map** - D3 force-directed visualization with floating track titles
- **Audio Player** - Play/pause with progress bar and fade transitions
- **Rotating Themes** - Background colors rotate on each visit with contrast-aware text
- **Daily Rotation** - 30 random tracks selected daily from your library
- **Responsive Design** - Works on desktop and mobile

## Pages

- `/` - Interactive playlist map
- `/screening` - Video player with metadata toggle
- `/world` - Social links and ecosystem
- `/about` - About the project

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Production Build

```bash
npm run build
npm run start
```

## Deployment to Render

### Step 1: Push to GitHub

```bash
# Set up authentication (replace YOUR_TOKEN with your GitHub Personal Access Token)
git remote set-url origin https://YOUR_USERNAME:YOUR_TOKEN@github.com/YOUR_USERNAME/special-order-sound.git

# Push
git push -u origin main
```

### Step 2: Deploy on Render

1. Go to [render.com](https://render.com)
2. Click **New** → **Web Service**
3. Connect your GitHub repository
4. Render will auto-detect the `render.yaml` configuration
5. Click **Deploy**

The service will be live at `https://special-order-sound.onrender.com`

## Audio Files

Audio files are not included in the repository (4.4GB). To use audio:

### Option 1: Local Development
Place your audio files in `public/audio/` matching the structure in `public/data/tracks-organized.json`

### Option 2: External Hosting
Host audio on a CDN (Cloudflare R2, AWS S3, Backblaze B2) and update the `audioUrl` paths in your track data.

## Project Structure

```
src/
├── app/
│   ├── page.tsx          # Home - Track map
│   ├── about/page.tsx    # About page
│   ├── screening/page.tsx # Video screening
│   ├── world/page.tsx    # Social links
│   ├── layout.tsx        # Root layout
│   └── globals.css       # Global styles
├── components/
│   ├── Layout/
│   │   ├── Header.tsx
│   │   └── Navigation.tsx
│   ├── Map/
│   │   └── TrackMap.tsx  # D3 visualization
│   └── Player/
│       └── PlayerBar.tsx # Audio player
├── context/
│   ├── AudioContext.tsx  # Audio state management
│   └── ThemeContext.tsx  # Theme rotation
├── hooks/
│   └── useDailyRotation.ts
└── lib/
    └── types.ts          # TypeScript interfaces

public/
├── data/
│   ├── tracks-organized.json
│   ├── world.json
│   └── screenings.json
└── audio/                # Not in git (too large)
```

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **UI**: React 19, Tailwind CSS 4
- **Visualization**: D3.js 7
- **Language**: TypeScript

## License

Private project.
