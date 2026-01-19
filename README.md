# FrameIt

A desktop application to frame your product images with perfect padding. Built with Electron, Vue 3, and TypeScript.

## Features

- Drag & drop or browse to select images
- Multiple frame sizes with customizable padding
- Background color selection (transparent, white, or custom colors)
- AI-powered automatic background removal
- Batch processing for multiple images
- Real-time preview
- Export to PNG format
- Cross-platform support (macOS, Windows, Linux)

## Tech Stack

- **Electron** - Desktop application framework
- **Vue 3** - Progressive JavaScript framework
- **TypeScript** - Type-safe JavaScript
- **Vite** - Next generation build tool
- **Tailwind CSS** - Utility-first CSS framework
- **Sharp** - High-performance image processing
- **@imgly/background-removal-node** - AI background removal

## Development

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm

### Install Dependencies

```bash
pnpm install
```

### Development Mode

```bash
pnpm dev
```

### Build

```bash
# For macOS
pnpm build:mac

# For Windows
pnpm build:win

# For Linux
pnpm build:linux
```

## Usage

1. **Select Images**: Drag & drop images into the app or click to browse
2. **Choose Frame**: Select a frame size from the available options
3. **Set Background**: Choose transparent, white, or a custom background color
4. **Remove Background**: Toggle AI background removal (optional)
5. **Preview**: View real-time preview of your framed images
6. **Export**: Select output folder and export all images

## Recommended IDE Setup

- [VSCode](https://code.visualstudio.com/)
- [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)
- [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)
- [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar)

## License

MIT

## Author

vuthanhbayit@gmail.com
