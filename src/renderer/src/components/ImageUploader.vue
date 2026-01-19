<script lang="ts" setup>
import { ref } from 'vue'
import { Icon } from '@iconify/vue'

const emit = defineEmits<{
  (e: 'files-selected', paths: string[]): void
}>()

const isDragOver = ref(false)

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
</script>

<template>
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
    </div>
  </div>
</template>
