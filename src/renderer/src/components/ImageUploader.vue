<script lang="ts" setup>
import { ref } from 'vue'
import { Icon } from '@iconify/vue'

const emit = defineEmits<{
  (e: 'files-selected', paths: string[]): void
}>()

const isDragOver = ref(false)
const urlInput = ref('')
const showUrlInput = ref(false)

const handleDragOver = (e: DragEvent) => {
  e.preventDefault()
  isDragOver.value = true
}

const handleDragLeave = () => {
  isDragOver.value = false
}

const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  isDragOver.value = false

  const files = e.dataTransfer?.files
  if (files && files.length > 0) {
    const paths = Array.from(files)
      .filter((f) => f.type.startsWith('image/'))
      .map((f) => {
        // Electron adds 'path' property to File objects when dragged from filesystem
        // This is more reliable than webUtils.getPathForFile() on Windows
        const filePath = (f as File & { path?: string }).path
        if (filePath) return filePath
        // Fallback to webUtils.getPathForFile()
        return window.api.getPathForFile(f)
      })
      .filter((path) => path && path.length > 0) // Filter out empty paths

    if (paths.length > 0) {
      emit('files-selected', paths)
    }
  }
}

const handleBrowse = async () => {
  const paths = await window.api.selectImages()
  if (paths && paths.length > 0) {
    emit('files-selected', paths)
  }
}

const toggleUrlInput = (e: Event) => {
  e.stopPropagation()
  showUrlInput.value = !showUrlInput.value
}

const handleUrlSubmit = (e: Event) => {
  e.stopPropagation()
  if (!urlInput.value.trim()) return

  // Split by newlines to support multiple URLs
  const urls = urlInput.value
    .split('\n')
    .map((url) => url.trim())
    .filter((url) => url.length > 0 && (url.startsWith('http://') || url.startsWith('https://')))

  if (urls.length > 0) {
    emit('files-selected', urls)
    urlInput.value = ''
    showUrlInput.value = false
  }
}

const handleInputClick = (e: Event) => {
  e.stopPropagation()
}
</script>

<template>
  <div class="space-y-3">
    <!-- Drop Zone -->
    <div
      class="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200"
      :class="[
        isDragOver
          ? 'border-blue-500 bg-blue-500/10'
          : 'border-gray-600 hover:border-gray-500 bg-gray-800/50'
      ]"
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
      @drop="handleDrop"
      @click="handleBrowse"
    >
      <div class="flex flex-col items-center gap-3">
        <Icon
          icon="lucide:upload-cloud"
          class="w-12 h-12"
          :class="isDragOver ? 'text-blue-400' : 'text-gray-400'"
        />
        <div>
          <p class="text-gray-300 font-medium">Drag & Drop images here</p>
          <p class="text-gray-500 text-sm mt-1">or click to browse</p>
        </div>
        <p class="text-gray-600 text-xs mt-2">Supports PNG, JPG, JPEG, WebP</p>

        <!-- URL Input Toggle -->
        <button
          class="flex items-center gap-2 px-4 py-2 mt-2 text-sm text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 rounded-lg transition-colors"
          @click="toggleUrlInput"
        >
          <Icon icon="lucide:link" class="w-4 h-4" />
          <span>{{ showUrlInput ? 'Hide URL input' : 'Or paste image URL' }}</span>
        </button>
      </div>
    </div>

    <!-- URL Input Area -->
    <div
      v-if="showUrlInput"
      class="bg-gray-800/50 rounded-xl p-4 space-y-3"
      @click="handleInputClick"
    >
      <div class="flex items-center gap-2 text-sm text-gray-400">
        <Icon icon="lucide:link" class="w-4 h-4" />
        <span>Paste image URLs (one per line)</span>
      </div>
      <textarea
        v-model="urlInput"
        class="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-3 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none"
        rows="4"
        placeholder="https://example.com/image1.png&#10;https://example.com/image2.jpg"
        @click="handleInputClick"
        @keydown.enter.ctrl="handleUrlSubmit"
      />
      <div class="flex items-center justify-between">
        <p class="text-xs text-gray-500">Press Ctrl+Enter to add or click the button</p>
        <button
          class="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
          @click="handleUrlSubmit"
        >
          <Icon icon="lucide:plus" class="w-4 h-4" />
          <span>Add URLs</span>
        </button>
      </div>
    </div>
  </div>
</template>
