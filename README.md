# VibeArchitect 🎨

> Transform app ideas into production-ready PRDs, Master Prompts for vibe coding, and Cursor Rules — powered by AI.

[![Next.js](https://img.shields.io/badge/Next.js-16.1-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)

## ✨ Features

- **🎯 AI-Generated PRDs** - Transform simple app ideas into comprehensive Product Requirement Documents
- **🧙 Vibe Coding Master Prompts** - Create project-specific prompts for AI code editors (Cursor, Windsurf)
- **📋 Cursor Rules** - Generate `.cursorrules` tailored to your tech stack and project style
- **🎨 Aurora Theme UI** - Beautiful, modern interface with glassmorphism and smooth animations
- **🔒 Secure Storage** - Client-side encrypted API key storage with AES-256
- **🌙 Dark Mode** - Full dark mode support with system preference detection
- **📦 Export/Import** - Backup and restore your generated artifacts
- **⚡ Streaming** - Real-time generation with live progress updates

## 🚀 Quick Start

### Prerequisites

- Node.js 20+ or Bun 1.1+
- Google Gemini API key ([Get one free](https://ai.google.dev/))

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/vibearchitect.git
cd vibearchitect

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and start creating!

### First-Time Setup

1. Click the **Settings** icon (⚙️) in the top-right corner
2. Enter your Google Gemini API key
3. Choose your preferred AI model (Gemini 1.5 Pro recommended)
4. Start generating PRDs!

## 🎯 How It Works

1. **Describe Your App** - Enter your app idea, target platform, and design vibe
2. **Generate PRD** - AI creates a comprehensive Product Requirement Document
3. **Review & Refine** - Edit the PRD and customize as needed
4. **Generate Assets** - Create Master Prompts and Cursor Rules from your PRD
5. **Export & Use** - Download and use with AI code editors

## 🛠️ Tech Stack

- **Framework:** Next.js 16.1 (App Router)
- **UI:** React 19, Tailwind CSS 4, Framer Motion
- **AI:** Google Gemini API
- **Validation:** Zod
- **Theme:** next-themes
- **Icons:** Lucide React
- **Markdown:** react-markdown, rehype-highlight

## 📦 Build & Deploy

### Production Build

```bash
npm run build
npm start
```

### Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/vibearchitect)

The easiest way to deploy VibeArchitect is with [Vercel](https://vercel.com):

```bash
npm i -g vercel
vercel
```

## 🎨 Design Vibes

Choose from pre-defined design systems or create custom ones:

- **Modern/Bold** - Vibrant gradients, bold typography, high contrast
- **Professional/Enterprise** - Clean lines, muted tones, data-centric
- **Playful/Fun** - Bright colors, rounded corners, micro-animations
- **Custom** - Define your own vibe

## 🔐 Security

- **Client-Side Only** - All processing happens in your browser
- **Encrypted Storage** - API keys encrypted with AES-256 GCM
- **No Backend** - Your data never touches our servers
- **Session-Scoped Keys** - Encryption keys are session-specific

## 📄 License

MIT License - see [LICENSE](./LICENSE) for details

## 🤝 Contributing

Contributions are welcome! Feel free to:

- Report bugs
- Suggest features
- Submit pull requests
- Improve documentation

## 💡 Inspiration

VibeArchitect was born from the need to bridge the gap between product ideas and AI-assisted development. Instead of generic prompts, get project-specific, vibe-aligned specifications for your AI code editor.

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Powered by [Google Gemini](https://ai.google.dev/)
- UI components inspired by [shadcn/ui](https://ui.shadcn.com/)

---

**Ready to architect your next app?** [Get Started →](http://localhost:3000)
