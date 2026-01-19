<script lang="ts" setup>
import { ref, onMounted, watch } from 'vue'
import { Icon } from '@iconify/vue'
import ImageUploader from './components/ImageUploader.vue'
import FrameSelector from './components/FrameSelector.vue'
import BackgroundSelector from './components/BackgroundSelector.vue'
import ImageGrid from './components/ImageGrid.vue'
import ExportPanel from './components/ExportPanel.vue'

interface FrameConfig {
  size: number
  padding: number
}

interface ImageItem {
  path: string
  name: string
  preview: string | null
  loading: boolean
  error: string | null
}

// State
const frames = ref<Record<string, FrameConfig>>({})
const selectedFrame = ref('frame1')
const bgColor = ref('transparent')
const removeBackground = ref(true)
const images = ref<ImageItem[]>([])
const outputDir = ref<string | null>(null)
const isExporting = ref(false)
const exportProgress = ref(0)

// Load frame configs on mount
onMounted(async () => {
  frames.value = await window.api.getFrameConfigs()
})

// Handle files selected
const handleFilesSelected = async (paths: string[]) => {
  const newImages: ImageItem[] = paths.map((path) => ({
    path,
    // Handle both Unix (/) and Windows (\) path separators
    name: path.split(/[/\\]/).pop() || path,
    preview: null,
    loading: true,
    error: null
  }))

  images.value = [...images.value, ...newImages]

  // Generate previews for new images
  for (let i = images.value.length - paths.length; i < images.value.length; i++) {
    await generatePreview(i)
  }
}

// Generate preview for single image
const generatePreview = async (index: number) => {
  const image = images.value[index]
  if (!image) return

  try {
    const result = await window.api.previewImage({
      inputPath: image.path,
      frameType: selectedFrame.value,
      bgColor: bgColor.value,
      removeBackground: removeBackground.value
    })

    if (result.success && result.data) {
      images.value[index].preview = result.data
      images.value[index].loading = false
    } else {
      images.value[index].error = result.error || 'Failed to generate preview'
      images.value[index].loading = false
    }
  } catch (err) {
    images.value[index].error = err instanceof Error ? err.message : 'Unknown error'
    images.value[index].loading = false
  }
}

// Regenerate all previews when frame or background changes
const regenerateAllPreviews = async () => {
  for (let i = 0; i < images.value.length; i++) {
    images.value[i].loading = true
    images.value[i].preview = null
    images.value[i].error = null
  }

  for (let i = 0; i < images.value.length; i++) {
    await generatePreview(i)
  }
}

// Watch for frame/background/removeBackground changes
watch([selectedFrame, bgColor, removeBackground], () => {
  if (images.value.length > 0) {
    regenerateAllPreviews()
  }
})

// Remove image
const removeImage = (index: number) => {
  images.value.splice(index, 1)
}

// Clear all images
const clearAllImages = () => {
  images.value = []
}

// Select output folder
const selectOutputFolder = async () => {
  const folder = await window.api.selectFolder()
  if (folder) {
    outputDir.value = folder
  }
}

// Export all images
const exportAll = async () => {
  if (!outputDir.value || images.value.length === 0) return

  isExporting.value = true
  exportProgress.value = 0

  try {
    const inputPaths = images.value.map((img) => img.path)
    const imagePaths = await window.api.generateOutputPaths({
      inputPaths,
      outputDir: outputDir.value
    })

    const result = await window.api.processBatch({
      images: imagePaths,
      frameType: selectedFrame.value,
      bgColor: bgColor.value,
      removeBackground: removeBackground.value
    })

    exportProgress.value = 100

    if (result.failed > 0) {
      alert(`Export completed!\n\nSuccess: ${result.success}\nFailed: ${result.failed}\n\nErrors:\n${result.errors.join('\n')}`)
    } else {
      alert(`Export completed!\n\nAll ${result.success} images exported successfully.`)
    }
  } catch (err) {
    alert(`Export failed: ${err instanceof Error ? err.message : 'Unknown error'}`)
  } finally {
    isExporting.value = false
    exportProgress.value = 0
  }
}
</script>

<template>
  <div class="min-h-screen bg-gray-900 text-white p-6">
    <div class="max-w-4xl mx-auto space-y-6">
      <!-- Header -->
      <div class="text-center">
        <h1 class="text-2xl font-bold text-gray-100">FrameIt</h1>
        <p class="text-gray-500 text-sm mt-1">Frame your product images with perfect padding</p>
      </div>

      <!-- Image Uploader -->
      <ImageUploader @files-selected="handleFilesSelected" />

      <!-- Settings -->
      <div class="grid grid-cols-2 gap-6">
        <FrameSelector
          v-model="selectedFrame"
          :frames="frames"
        />
        <BackgroundSelector v-model="bgColor" />
      </div>

      <!-- Remove Background Toggle -->
      <div class="flex items-center justify-between bg-gray-800/50 rounded-xl p-4">
        <div class="flex items-center gap-3">
          <Icon class="w-5 h-5 text-blue-400" icon="lucide:eraser" />
          <div>
            <p class="text-sm font-medium text-gray-200">Auto Remove Background</p>
            <p class="text-xs text-gray-500">Use AI to remove image background</p>
          </div>
        </div>
        <button
          :class="removeBackground ? 'bg-blue-500' : 'bg-gray-600'"
          class="relative w-12 h-6 rounded-full transition-colors duration-200"
          @click="removeBackground = !removeBackground"
        >
          <span
            :class="removeBackground ? 'translate-x-1' : '-translate-x-5'"
            class="absolute top-1 w-4 h-4 bg-white rounded-full transition-transform duration-200"
          />
        </button>
      </div>

      <!-- Image Grid Header -->
      <div v-if="images.length > 0" class="flex items-center justify-between">
        <span class="text-sm font-medium text-gray-300">
          Images ({{ images.length }})
        </span>
        <button
          class="flex items-center gap-1.5 px-3 py-1.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
          @click="clearAllImages"
        >
          <Icon class="w-4 h-4" icon="lucide:trash-2" />
          <span>Clear All</span>
        </button>
      </div>

      <!-- Image Grid -->
      <ImageGrid
        :images="images"
        @remove="removeImage"
      />

      <!-- Export Panel -->
      <ExportPanel
        :image-count="images.length"
        :is-exporting="isExporting"
        :output-dir="outputDir"
        :progress="exportProgress"
        @export="exportAll"
        @select-folder="selectOutputFolder"
      />
    </div>
  </div>
</template>
