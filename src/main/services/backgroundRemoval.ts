import { removeBackground, Config } from '@imgly/background-removal-node'
import * as fs from 'fs'
import * as path from 'path'
import { app } from 'electron'

// Cache directory for model files
const MODEL_CACHE_DIR = path.join(app.getPath('userData'), 'models')

// Ensure cache directory exists
if (!fs.existsSync(MODEL_CACHE_DIR)) {
  fs.mkdirSync(MODEL_CACHE_DIR, { recursive: true })
}

// Get the correct path to @imgly resources in production build
function getPublicPath(): string | undefined {
  if (app.isPackaged) {
    // In packaged app, resources are in app.asar.unpacked
    const unpackedPath = path.join(
      path.dirname(app.getAppPath()),
      'app.asar.unpacked',
      'node_modules',
      '@imgly',
      'background-removal-node',
      'dist'
    )
    return `file://${unpackedPath}/`
  }
  return undefined // Use default in development
}

const config: Config = {
  debug: false,
  model: 'medium', // 'small' | 'medium' | 'large'
  output: {
    format: 'image/png',
    quality: 1
  },
  publicPath: getPublicPath()
}

/**
 * Remove background from image buffer
 * @param inputBuffer - Input image buffer (PNG, JPG, etc.)
 * @returns Buffer with transparent background (PNG)
 */
export async function removeBackgroundFromBuffer(inputBuffer: Buffer): Promise<Buffer> {
  // Convert Buffer to Uint8Array then to Blob for the library
  const uint8Array = new Uint8Array(inputBuffer)
  const blob = new Blob([uint8Array], { type: 'image/png' })

  // Remove background
  const resultBlob = await removeBackground(blob, config)

  // Convert Blob back to Buffer
  const arrayBuffer = await resultBlob.arrayBuffer()
  return Buffer.from(arrayBuffer)
}

/**
 * Remove background from image file
 * @param inputPath - Path to input image
 * @returns Buffer with transparent background (PNG)
 */
export async function removeBackgroundFromFile(inputPath: string): Promise<Buffer> {
  const inputBuffer = fs.readFileSync(inputPath)
  return removeBackgroundFromBuffer(inputBuffer)
}
