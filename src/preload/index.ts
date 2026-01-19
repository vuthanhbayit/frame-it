import { contextBridge, ipcRenderer, webUtils } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Types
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

// Custom APIs for renderer
const api = {
  getFrameConfigs: (): Promise<Record<string, FrameConfig>> =>
    ipcRenderer.invoke('get-frame-configs'),

  selectImages: (): Promise<string[] | null> => ipcRenderer.invoke('select-images'),

  selectFolder: (): Promise<string | null> => ipcRenderer.invoke('select-folder'),

  previewImage: (options: {
    inputPath: string
    frameType: string
    bgColor?: string
    removeBackground?: boolean
  }): Promise<PreviewResult> => ipcRenderer.invoke('preview-image', options),

  processImage: (options: {
    inputPath: string
    outputPath: string
    frameType: string
    bgColor?: string
    removeBackground?: boolean
  }): Promise<ProcessResult> => ipcRenderer.invoke('process-image', options),

  processBatch: (options: {
    images: ImagePath[]
    frameType: string
    bgColor?: string
    removeBackground?: boolean
  }): Promise<BatchResult> => ipcRenderer.invoke('process-batch', options),

  generateOutputPaths: (options: {
    inputPaths: string[]
    outputDir: string
  }): Promise<ImagePath[]> => ipcRenderer.invoke('generate-output-paths', options),

  getPathForFile: (file: File): string => webUtils.getPathForFile(file)
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
