import { ElectronAPI } from '@electron-toolkit/preload'

interface FrameConfig {
  size: number
  padding: number
}

interface PreviewResult {
  success: boolean
  data?: string
  error?: string
}

interface ProcessResult {
  success: boolean
  error?: string
}

interface BatchResult {
  success: number
  failed: number
  errors: string[]
}

interface ImagePath {
  inputPath: string
  outputPath: string
}

interface FrameItAPI {
  getFrameConfigs: () => Promise<Record<string, FrameConfig>>
  selectImages: () => Promise<string[] | null>
  selectFolder: () => Promise<string | null>
  previewImage: (options: {
    inputPath: string
    frameType: string
    bgColor?: string
    removeBackground?: boolean
  }) => Promise<PreviewResult>
  processImage: (options: {
    inputPath: string
    outputPath: string
    frameType: string
    bgColor?: string
    removeBackground?: boolean
  }) => Promise<ProcessResult>
  processBatch: (options: {
    images: ImagePath[]
    frameType: string
    bgColor?: string
    removeBackground?: boolean
  }) => Promise<BatchResult>
  generateOutputPaths: (options: {
    inputPaths: string[]
    outputDir: string
  }) => Promise<ImagePath[]>
  getPathForFile: (file: File) => string
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: FrameItAPI
  }
}
