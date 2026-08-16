# 🌌 AetherDrop Client — Universal Web Relay Interface

> **Modern, High-Performance React + Vite Frontend for the AetherDrop Relay Network**  
> Features ethereal spatial glassmorphism, tactical beacon dark mode with soft perimeter flares, sunlit scenic landscape light mode, View Transitions API animations, real-time 50MB payload upload telemetry, IDE-grade snippet sharing, and 6-digit numeric PIN punch decryption.

---

## 1. System Architecture & Component Hierarchy

```
                               ┌────────────────────────────────┐
                               │           App.jsx              │
                               │  - View Transitions API        │
                               │  - Tactical Canvas / Light Bg  │
                               │  - Global Keyboard Paste HUD   │
                               └───────────────┬────────────────┘
                                               │
               ┌───────────────────────────────┼───────────────────────────────┐
               │                               │                               │
               ▼                               ▼                               ▼
     ┌───────────────────┐           ┌───────────────────┐           ┌───────────────────┐
     │   Top Navigation  │           │   Routed Views    │           │  Overlay Modals   │
     │  - Navbar.jsx     │           │  - LandingPage    │           │  - DropDeckModal  │
     │  - Mobile Drawer  │           │  - GuestRelayPage │           │  - ReceiveModal   │
     │  - Profile Menu   │           │  - UserDashboard  │           │  - SuccessModal   │
     │  - Theme Toggle   │           │  - AdminDashboard │           │  - RecentModal    │
     └───────────────────┘           │  - AuthPage       │           │  - AuthModal      │
                                     └─────────┬─────────┘           └───────────────────┘
                                               │
                                               ▼
                                     ┌───────────────────┐
                                     │  Unified API Layer│
                                     │  - services/api.js│
                                     │  - XHR Telemetry  │
                                     │  - JWT Auth State │
                                     └───────────────────┘
```

---

## 2. Key Features & Capabilities

### ⚡ Universal 50MB Payload Relay
- **Drag-and-Drop Dropzone**: Supports multi-file uploads (images, archives, videos, documents) up to 50MB per relay.
- **Live Progress Telemetry**: Dedicated `UploadProgressBar` with live upload speed, percentage tracking, and staged encryption telemetry (`Encrypting` → `Streaming` → `Generating Relay`).

### 💻 Built-in IDE Code & Text Snippet Editor
- **Multi-Language Syntax**: Support for Plain Text, Markdown, JavaScript/TypeScript, Python, JSON, SQL, HTML, and Shell scripts.
- **Live Statistics**: Real-time word, line, and byte counter with sample template injection.

### 🔢 Tactile 6-Digit PIN Punch Pad
- **Universal Clipboard Support**: Direct `Ctrl+V` anywhere on the page or in the input boxes auto-distributes the entire 6-digit code across the boxes.
- **Smart Navigation**: Auto-advances to the next box on input, and smoothly navigates backward on backspace.

### 🔒 Dual-Retention & Security Controls
- **Smart Dynamic Decay**: Retention buffer adapting to payload size.
- **Ephemeral 1-Read Burn**: Immediate zero-knowledge destruction upon first decryption.
- **Secondary Password Lock**: Optional custom passphrase encryption.

### 🎨 Dual Theme System with View Transitions API
- **Tactical Dark Mode**: Obsidian tactical map grid with soft ambient perimeter beacons.
- **Sunlit Scenic Light Mode**: Ultra-high contrast daytime glassmorphism.
- **Radial Wipe Transitions**: Powered by modern CSS `::view-transition-new(root)` for circular wipe effects on theme toggle.

---

## 3. Directory Structure

```
AetherDrop/
├── public/                 # Static public assets & icons
├── src/
│   ├── components/         # Reusable glassmorphic UI components
│   │   ├── AetherSpinner.jsx         # Signature rotating node loader
│   │   ├── AuthModal.jsx             # Quick login/register dialog
│   │   ├── DropDeckModal.jsx         # Quick 50MB drop modal
│   │   ├── Hero.jsx                  # Landing page hero module
│   │   ├── Navbar.jsx                # Responsive header with drawer
│   │   ├── ReceiveModal.jsx          # PIN punch decryption modal
│   │   ├── RecentTransfersModal.jsx  # Local/remote drops history
│   │   ├── TacticalDarkCanvas.jsx    # Interactive background grid
│   │   ├── ToastContainer.jsx        # Glassmorphic notifications
│   │   ├── TransferSuccessModal.jsx  # 6-digit PIN & QR code reveal
│   │   └── UploadProgressBar.jsx     # Live upload HUD
│   ├── pages/              # Standalone routed views
│   │   ├── AdminDashboardPage.jsx    # Global storage & user moderation
│   │   ├── AuthPage.jsx              # Dedicated login / register page
│   │   ├── GuestRelayPage.jsx        # Anonymous guest terminal
│   │   ├── LandingPage.jsx           # Public hero & feature showcase
│   │   └── UserDashboardPage.jsx     # Authenticated user vault
│   ├── services/
│   │   └── api.js          # Unified API client & streaming handlers
│   ├── App.jsx             # Application root, routing & state
│   ├── index.css           # Design tokens, keyframes & responsive rules
│   └── main.jsx            # React 18 DOM mount point
├── .gitignore              # Git ignore rules
├── index.html              # HTML shell & font definitions
├── package.json            # Dependencies and scripts
├── THEME.md                # Comprehensive design system documentation
├── vercel.json             # Vercel SPA client routing configuration
└── vite.config.js          # Vite bundler & development proxy setup
```

---

## 4. Getting Started

### Prerequisites
- **Node.js**: `v18.0.0` or higher
- **npm**: `v9.0.0` or higher

### Installation

1. Navigate to the frontend directory:
   ```bash
   cd AetherDrop
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### Running Locally

Start the Vite development server with hot module replacement (HMR):
```bash
npm run dev
```
The application will be available at `http://localhost:5173`.

> **Note**: In local development, `vite.config.js` automatically proxies `/api` requests to `http://localhost:5000`.

### Production Build

Create an optimized, minified production bundle in `dist/`:
```bash
npm run build
```

Preview the production build locally:
```bash
npm run preview
```

---

## 5. Environment Configuration

| Variable | Description | Default |
| :--- | :--- | :--- |
| `VITE_API_URL` | Base URL of the backend API gateway. Leave empty if using relative `/api` paths (same-domain or local proxy). | `""` (defaults to `/api`) |

### Example `.env.local`
```env
VITE_API_URL=https://your-backend.vercel.app/api
```

---

## 6. Deploying to Vercel

The frontend includes a pre-configured `vercel.json` for seamless Single Page Application (SPA) routing:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### Vercel Dashboard Settings
- **Root Directory**: `AetherDrop`
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variables**:
  - `VITE_API_URL`: `https://your-backend.vercel.app/api`

---

## 7. License

MIT License — Built with performance and security for high-speed web relays.
