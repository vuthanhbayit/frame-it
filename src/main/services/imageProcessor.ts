import sharp from 'sharp'
import * as path from 'path'
import { removeBackgroundFromFile } from './backgroundRemoval'

export interface FrameConfig {
  size: number
  padding: number
}

export const FRAMES: Record<string, FrameConfig> = {
  frame1: { size: 512, padding: 50 },
  frame2: { size: 512, padding: 70 }
}

export interface ProcessOptions {
  inputPath: string
  outputPath: string
  frameType: string
  bgColor?: string
  removeBackground?: boolean
}

export interface PreviewOptions {
  inputPath: string
  frameType: string
  bgColor?: string
  removeBackground?: boolean
}

export interface BatchOptions {
  images: Array<{ inputPath: string; outputPath: string }>
  frameType: string
  bgColor?: string
  removeBackground?: boolean
}

export interface BatchResult {
  success: number
  failed: number
  errors: string[]
}

function parseBackgroundColor(bgColor?: string): sharp.Color {
  if (!bgColor || bgColor === 'transparent') {
    return { r: 0, g: 0, b: 0, alpha: 0 }
  }

  // Parse hex color
  if (bgColor.startsWith('#')) {
    const hex = bgColor.slice(1)
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
      alpha: 1
    }
  }

  // Named colors
  if (bgColor === 'white') {
    return { r: 255, g: 255, b: 255, alpha: 1 }
  }

  return { r: 0, g: 0, b: 0, alpha: 0 }
}

export async function processImage(options: ProcessOptions): Promise<void> {
  const { inputPath, outputPath, frameType, bgColor, removeBackground: shouldRemoveBg } = options
  const frame = FRAMES[frameType]

  if (!frame) {
    throw new Error(`Unknown frame type: ${frameType}`)
  }

  const containerSize = frame.size - frame.padding * 2

  // 1. Remove background if requested
  let imageInput: Buffer | string = inputPath
  if (shouldRemoveBg) {
    imageInput = await removeBackgroundFromFile(inputPath)
  }

  // 2. Load image and trim transparent pixels
  const trimmedBuffer = await sharp(imageInput).trim().toBuffer({ resolveWithObject: true })

  const { width, height } = trimmedBuffer.info

  // 3. Calculate scale to fit in container (object-fit: contain)
  const scale = Math.min(containerSize / width, containerSize / height)

  const newWidth = Math.round(width * scale)
  const newHeight = Math.round(height * scale)

  // 3. Calculate padding to center in frame
  const padTop = Math.round((frame.size - newHeight) / 2)
  const padLeft = Math.round((frame.size - newWidth) / 2)

  // 4. Build Sharp pipeline
  const background = parseBackgroundColor(bgColor)

  await sharp(trimmedBuffer.data)
    .resize(newWidth, newHeight, { fit: 'fill' })
    .extend({
      top: padTop,
      bottom: frame.size - newHeight - padTop,
      left: padLeft,
      right: frame.size - newWidth - padLeft,
      background
    })
    .png()
    .toFile(outputPath)
}

export async function previewImage(options: PreviewOptions): Promise<string> {
  const { inputPath, frameType, bgColor, removeBackground: shouldRemoveBg } = options
  const frame = FRAMES[frameType]

  if (!frame) {
    throw new Error(`Unknown frame type: ${frameType}`)
  }

  const containerSize = frame.size - frame.padding * 2

  // 1. Remove background if requested
  let imageInput: Buffer | string = inputPath
  if (shouldRemoveBg) {
    imageInput = await removeBackgroundFromFile(inputPath)
  }

  // 2. Load image and trim transparent pixels
  const trimmedBuffer = await sharp(imageInput).trim().toBuffer({ resolveWithObject: true })

  const { width, height } = trimmedBuffer.info

  // 3. Calculate scale to fit in container
  const scale = Math.min(containerSize / width, containerSize / height)

  const newWidth = Math.round(width * scale)
  const newHeight = Math.round(height * scale)

  // 3. Calculate padding to center in frame
  const padTop = Math.round((frame.size - newHeight) / 2)
  const padLeft = Math.round((frame.size - newWidth) / 2)

  // 4. Build Sharp pipeline and return base64
  const background = parseBackgroundColor(bgColor)

  const buffer = await sharp(trimmedBuffer.data)
    .resize(newWidth, newHeight, { fit: 'fill' })
    .extend({
      top: padTop,
      bottom: frame.size - newHeight - padTop,
      left: padLeft,
      right: frame.size - newWidth - padLeft,
      background
    })
    .png()
    .toBuffer()

  return `data:image/png;base64,${buffer.toString('base64')}`
}

export async function processBatch(options: BatchOptions): Promise<BatchResult> {
  const { images, frameType, bgColor, removeBackground } = options
  const errors: string[] = []
  let success = 0

  for (const { inputPath, outputPath } of images) {
    try {
      await processImage({ inputPath, outputPath, frameType, bgColor, removeBackground })
      success++
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err)
      errors.push(`${path.basename(inputPath)}: ${errorMessage}`)
    }
  }

  return {
    success,
    failed: images.length - success,
    errors
  }
}

export function getFrameConfigs(): Record<string, FrameConfig> {
  return FRAMES
}
