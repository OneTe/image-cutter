# ImageCutter - Intelligent Image Slicing Tool
![example](https://github.com/user-attachments/assets/75b1fff6-23ef-41e3-aa09-bbcadfc8ddd5)
ImageCutter is a professional, high-performance browser-based tool designed for splitting image, expression packs, and multi-action images into individual files or animated GIFs. Featuring a modern Glassmorphism UI, it provides a seamless, precision-driven experience for designers and developers.

## ✨ Key Features

- **Interactive Precision Slicing**: Define your grid using standard rows/cols, then fine-tune by **dragging the grid lines** directly on the image for perfect alignment.
- **Modern Glassmorphism UI**: A clean,通透 (transparent) interface with mint green accents, soft gradients, and a responsive sidebar layout.
- **Multi-Frame Support**: Upload multiple images at once to apply the same slicing logic across different expression frames.
- **Smart Trimming & BG Removal**: Automatically remove white backgrounds and adjust pixel-level margins to eliminate unwanted borders.
- **Advanced Export Options**:
  - **Batch ZIP**: Download all slices in a single organized archive.
  - **Grouped Export**: Export corresponding slices from multiple frames as grouped assets.
  - **GIF Generation**: Automatically convert sliced frames into optimized animated GIFs with custom delay and size limits.
- **Config Persistence**: Save your precision crop configurations and apply them instantly to other images.
- **Privacy Guaranteed**: 100% client-side processing. Your images never leave your computer.

## 🛠️ Tech Stack

- **Framework**: [React 19](https://react.dev/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Core Libraries**:
  - [`gifenc`](https://github.com/mattdesl/gifenc): High-quality GIF encoding.
  - [`jszip`](https://stuk.github.io/jszip/): Browser-side ZIP generation.
  - [`file-saver`](https://github.com/eligrey/FileSaver.js/): Triggering local downloads.

## 📦 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or pnpm

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/OneTe/image-cutter
   cd image-cutter
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

## 📖 How to Use

1. **Upload**: Drag and drop one or more images onto the dashboard.
2. **Grid Setup**: 
   - Set the initial **Rows/Cols**.
   - **Drag the green lines** in the preview to align precisely with your images.
3. **Enhance**: 
   - Use **Trim Settings** to crop internal margins.
   - Enable **Remove White Background** for cleaner PNG assets.
4. **Export**: 
   - Preview generated slices in the bottom panel.
   - Use **Download All**, **Grouped Export**, or **Export GIFs** depending on your project needs.

## 📂 Project Structure

```
├── components/          # Modern UI Components
│   ├── Sidebar.tsx      # Glassmorphism navigation
│   ├── ImageCanvas.tsx  # Interactive editor with draggable grid
│   ├── SettingsSidebar.tsx# Grouped configuration panels
│   ├── SlicesPreview.tsx # Responsive generated assets grid
│   ├── ImageUploader.tsx# Drag-and-drop input
│   ├── Toast.tsx        # Global feedback system
│   └── Toggle.tsx       # Mint-green custom switches
├── utils/
│   ├── imageProcessing.ts # Slicing & ZIP logic
│   ├── gifExport.ts      # GIF encoding engine
│   └── cutGeometry.ts    # Draggable line & math logic
├── App.tsx              # Main state orchestrator
├── constants.ts         # Multi-language & config strings
└── types.ts             # TypeScript definitions
```

## 📄 License

This project is licensed under the MIT License.
