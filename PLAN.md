# FrameIt - Project Plan

## 1. Tổng quan dự án

Desktop app cho phép upload nhiều ảnh sản phẩm (đã tách nền) và xuất ra ảnh với frame chuẩn hóa.

**Stack:** Electron + Vue 3 + Vite + Node.js (Sharp)

---

## 2. Yêu cầu chi tiết

### 2.1 Input
- Nhiều ảnh cùng lúc (drag & drop hoặc file picker)
- Ảnh đã tách nền (PNG với transparent background)
- Các loại sản phẩm: laptop, balo, chuột, bàn phím...
- Kích thước ảnh đa dạng: vuông, 4:3, 16:9, v.v.

### 2.2 Frame Types
| Frame | Output Size | Padding | Vùng chứa ảnh |
|-------|-------------|---------|---------------|
| Frame 1 | 512x512 | 30px | 452x452 |
| Frame 2 | 512x512 | 50px | 412x412 |

### 2.3 Output
- Ảnh PNG 512x512
- Object được căn giữa trong vùng padding
- Background transparent hoặc màu tùy chọn
- Lưu trực tiếp vào folder local

---

## 3. Kiến trúc Electron

```
┌─────────────────────────────────────────────────────────────┐
│                      ELECTRON APP                            │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────┐    ┌─────────────────────────────┐ │
│  │   MAIN PROCESS      │    │     RENDERER PROCESS        │ │
│  │   (Node.js)         │◄──►│     (Vue + Vite)            │ │
│  │                     │IPC │                             │ │
│  │  - Sharp processing │    │  - UI Components            │ │
│  │  - File system      │    │  - Drag & Drop              │ │
│  │  - Native dialogs   │    │  - Preview                  │ │
│  └─────────────────────┘    └─────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### 3.1 Ưu điểm Electron Desktop App
| Tiêu chí | Electron | Web App |
|----------|----------|---------|
| Xử lý ảnh | Sharp (native, cực nhanh) | Canvas API (chậm hơn) |
| File access | Trực tiếp filesystem | Upload/Download qua HTTP |
| Batch export | Ghi thẳng vào folder | Phải zip rồi download |
| Offline | Hoàn toàn offline | Cần server |
| Performance | Tốt hơn với ảnh lớn | Giới hạn bởi browser |

---

## 4. Công nghệ

### 4.1 Stack chính
| Thành phần | Công nghệ |
|------------|-----------|
| Desktop Framework | Electron |
| Frontend | Vue 3 + Vite + TypeScript |
| UI Styling | Tailwind CSS |
| State Management | Pinia |
| Image Processing | Sharp (Node.js) |
| IPC Communication | Electron IPC |
| Build Tool | electron-builder |

### 4.2 Dependencies
```json
{
  "dependencies": {
    "vue": "^3.4",
    "sharp": "^0.33",
    "pinia": "^2.1"
  },
  "devDependencies": {
    "electron": "^28",
    "vite": "^5",
    "electron-builder": "^24",
    "vite-plugin-electron": "^0.28",
    "vite-plugin-electron-renderer": "^0.14",
    "tailwindcss": "^3.4",
    "typescript": "^5",
    "@vitejs/plugin-vue": "^5"
  }
}
```

---

## 5. Cấu trúc thư mục

```
frame-it/
├── electron/
│   ├── main.ts                 # Electron main process entry
│   ├── preload.ts              # Preload script (expose APIs)
│   └── services/
│       ├── imageProcessor.ts   # Sharp processing logic
│       └── fileManager.ts      # File system operations
├── src/
│   ├── components/
│   │   ├── ImageUploader.vue   # Drag & drop upload
│   │   ├── FrameSelector.vue   # Chọn frame type
│   │   ├── ImagePreview.vue    # Preview ảnh đã xử lý
│   │   ├── ImageGrid.vue       # Grid hiển thị nhiều ảnh
│   │   └── ExportPanel.vue     # Export options
│   ├── composables/
│   │   └── useElectronApi.ts   # IPC wrapper composable
│   ├── stores/
│   │   └── imageStore.ts       # Pinia store
│   ├── types/
│   │   └── index.ts            # TypeScript interfaces
│   ├── constants/
│   │   └── frames.ts           # Frame configurations
│   ├── App.vue
│   └── main.ts
├── public/
├── package.json
├── vite.config.ts
├── electron-builder.json
├── tailwind.config.js
└── tsconfig.json
```

---

## 6. Workflow xử lý ảnh

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│ Vue UI       │     │ IPC Bridge   │     │ Main Process │
│ Drop images  │────►│ Send paths   │────►│ Sharp        │
└──────────────┘     └──────────────┘     └──────────────┘
                                                 │
                     ┌───────────────────────────┘
                     ▼
              ┌──────────────────────┐
              │ Sharp Pipeline:      │
              │ 1. sharp(input)      │
              │ 2. .trim()           │  ← Auto detect bounding box
              │ 3. .resize()         │  ← Fit to container
              │ 4. .extend()         │  ← Add padding, center
              │ 5. .png().toFile()   │  ← Save output
              └──────────────────────┘
```

**Lưu ý:** Sharp có sẵn method `.trim()` để auto-detect và crop transparent pixels - không cần tự implement bounding box detection!

---

## 7. IPC API Design

### 7.1 Main Process Handlers (electron/main.ts)
```typescript
// Preview single image (return base64)
ipcMain.handle('preview-image', async (event, {
  inputPath: string,
  frameType: 'frame1' | 'frame2',
  bgColor?: string
}) => string) // base64 data URL

// Process & save single image
ipcMain.handle('process-image', async (event, {
  inputPath: string,
  outputPath: string,
  frameType: 'frame1' | 'frame2',
  bgColor?: string
}) => { success: boolean, error?: string })

// Process batch images
ipcMain.handle('process-batch', async (event, {
  images: Array<{ inputPath: string, outputPath: string }>,
  frameType: 'frame1' | 'frame2',
  bgColor?: string
}) => BatchResult)

// Native dialog: select output folder
ipcMain.handle('select-folder', async () => string | null)

// Native dialog: select images
ipcMain.handle('select-images', async () => string[] | null)
```

### 7.2 Preload Script (electron/preload.ts)
```typescript
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  previewImage: (opts) => ipcRenderer.invoke('preview-image', opts),
  processImage: (opts) => ipcRenderer.invoke('process-image', opts),
  processBatch: (opts) => ipcRenderer.invoke('process-batch', opts),
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  selectImages: () => ipcRenderer.invoke('select-images'),
});
```

### 7.3 Vue Composable (src/composables/useElectronApi.ts)
```typescript
export function useElectronApi() {
  const api = window.electronAPI;

  return {
    previewImage: api.previewImage,
    processImage: api.processImage,
    processBatch: api.processBatch,
    selectFolder: api.selectFolder,
    selectImages: api.selectImages,
  };
}
```

---

## 8. Core Logic - Sharp Processing

### 8.1 Frame Config
```typescript
// electron/services/imageProcessor.ts
interface FrameConfig {
  size: number;
  padding: number;
}

const FRAMES: Record<string, FrameConfig> = {
  frame1: { size: 512, padding: 30 },
  frame2: { size: 512, padding: 50 },
};
```

### 8.2 Process Image Function
```typescript
import sharp from 'sharp';

export async function processImage(
  inputPath: string,
  outputPath: string,
  frameType: string,
  bgColor: string = 'transparent'
): Promise<void> {
  const frame = FRAMES[frameType];
  const containerSize = frame.size - frame.padding * 2;

  // 1. Load image và trim transparent pixels
  const trimmed = sharp(inputPath).trim();
  const metadata = await trimmed.metadata();

  // 2. Tính scale để fit vào container (object-fit: contain)
  const scale = Math.min(
    containerSize / metadata.width!,
    containerSize / metadata.height!
  );

  const newWidth = Math.round(metadata.width! * scale);
  const newHeight = Math.round(metadata.height! * scale);

  // 3. Tính padding để center trong frame
  const padTop = Math.round((frame.size - newHeight) / 2);
  const padLeft = Math.round((frame.size - newWidth) / 2);

  // 4. Build Sharp pipeline
  const background = bgColor === 'transparent'
    ? { r: 0, g: 0, b: 0, alpha: 0 }
    : bgColor;

  await sharp(inputPath)
    .trim()
    .resize(newWidth, newHeight, { fit: 'fill' })
    .extend({
      top: padTop,
      bottom: frame.size - newHeight - padTop,
      left: padLeft,
      right: frame.size - newWidth - padLeft,
      background,
    })
    .png()
    .toFile(outputPath);
}
```

### 8.3 Preview Function (return base64)
```typescript
export async function previewImage(
  inputPath: string,
  frameType: string,
  bgColor?: string
): Promise<string> {
  const frame = FRAMES[frameType];
  const containerSize = frame.size - frame.padding * 2;

  const trimmed = sharp(inputPath).trim();
  const metadata = await trimmed.metadata();

  const scale = Math.min(
    containerSize / metadata.width!,
    containerSize / metadata.height!
  );

  const newWidth = Math.round(metadata.width! * scale);
  const newHeight = Math.round(metadata.height! * scale);
  const padTop = Math.round((frame.size - newHeight) / 2);
  const padLeft = Math.round((frame.size - newWidth) / 2);

  const background = bgColor === 'transparent'
    ? { r: 0, g: 0, b: 0, alpha: 0 }
    : bgColor;

  const buffer = await sharp(inputPath)
    .trim()
    .resize(newWidth, newHeight, { fit: 'fill' })
    .extend({
      top: padTop,
      bottom: frame.size - newHeight - padTop,
      left: padLeft,
      right: frame.size - newWidth - padLeft,
      background,
    })
    .png()
    .toBuffer();

  return `data:image/png;base64,${buffer.toString('base64')}`;
}
```

### 8.4 Batch Processing
```typescript
export async function processBatch(
  images: Array<{ inputPath: string; outputPath: string }>,
  frameType: string,
  bgColor?: string
): Promise<{ success: number; failed: number; errors: string[] }> {
  const errors: string[] = [];
  let success = 0;

  for (const { inputPath, outputPath } of images) {
    try {
      await processImage(inputPath, outputPath, frameType, bgColor);
      success++;
    } catch (err) {
      errors.push(`${inputPath}: ${err.message}`);
    }
  }

  return {
    success,
    failed: images.length - success,
    errors,
  };
}
```

---

## 9. Công việc cần thực hiện

### Phase 1: Setup Project
- [ ] Khởi tạo Vite + Vue 3 + TypeScript
- [ ] Tích hợp Electron (vite-plugin-electron)
- [ ] Setup Tailwind CSS
- [ ] Cấu hình electron-builder
- [ ] Setup TypeScript cho cả main & renderer

### Phase 2: Electron Main Process
- [ ] Setup main.ts (create window, load app)
- [ ] Setup preload.ts (expose IPC APIs)
- [ ] Implement imageProcessor service với Sharp
- [ ] Implement IPC handlers
- [ ] Native dialogs (select folder, select files)

### Phase 3: Vue UI Components
- [ ] ImageUploader.vue - Drag & drop zone
- [ ] FrameSelector.vue - Radio buttons chọn frame
- [ ] ImageGrid.vue - Grid preview nhiều ảnh
- [ ] ImagePreview.vue - Preview single image
- [ ] ExportPanel.vue - Output folder & export button
- [ ] Setup Pinia store

### Phase 4: Integration
- [ ] Kết nối Vue components với IPC APIs
- [ ] Preview realtime khi drop ảnh
- [ ] Preview update khi đổi frame type
- [ ] Single export
- [ ] Batch export với progress

### Phase 5: Polish & Build
- [ ] Loading states & progress bar
- [ ] Error handling & notifications
- [ ] App icon
- [ ] Build macOS (.dmg)
- [ ] Build Windows (.exe)
- [ ] Build Linux (.AppImage)

---

## 10. UI Mockup

```
┌─────────────────────────────────────────────────────────────┐
│  FrameIt                                          [—][□][×] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                                                     │   │
│  │         Drag & Drop images here                     │   │
│  │              or click to browse                     │   │
│  │                    📁                               │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─ Frame ─────────────────────────────────────────────┐   │
│  │  ● Frame 1 (padding 30px)                           │   │
│  │  ○ Frame 2 (padding 50px)                           │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─ Background ────────────────────────────────────────┐   │
│  │  ● Transparent  ○ White  ○ Custom: [#ffffff]        │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Images (5):                                                │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐             │
│  │ 🖼️   │ │ 🖼️   │ │ 🖼️   │ │ 🖼️   │ │ 🖼️   │             │
│  │laptop│ │mouse │ │keybd │ │bag   │ │phone │             │
│  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘             │
│                                                             │
│  Output: ~/Desktop/output                    [📁 Browse]   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Export All (5 images)                  │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 11. Mở rộng tương lai

- [ ] Custom frame size (input width x height)
- [ ] Custom padding slider
- [ ] Preset management (save/load settings)
- [ ] Batch rename pattern ({name}_framed, {index}_product, etc.)
- [ ] Shadow/drop shadow effect
- [ ] Border/stroke options
- [ ] Image quality settings
- [ ] Watch folder mode (auto process khi có ảnh mới)
- [ ] Keyboard shortcuts
- [ ] Dark mode UI
- [ ] Auto-updater
