<script lang="ts" setup>
import { Icon } from '@iconify/vue'

const props = defineProps<{
  outputDir: string | null
  imageCount: number
  isExporting: boolean
  progress: number
}>()

const emit = defineEmits<{
  (e: 'select-folder'): void
  (e: 'export'): void
}>()

const shortenPath = (path: string | null) => {
  if (!path) return 'Not selected'
  const parts = path.split('/')
  if (parts.length > 3) {
    return `~/${parts.slice(-2).join('/')}`
  }
  return path
}
</script>

<template>
  <div class="space-y-4">
    <!-- Output folder selection -->
    <div class="space-y-2">
      <label class="block text-sm font-medium text-gray-300">Output Folder</label>
      <div class="flex gap-2">
        <div
          class="flex-1 px-4 py-2 rounded-lg bg-gray-800 border border-gray-600 text-gray-400 text-sm truncate"
        >
          {{ shortenPath(outputDir) }}
        </div>
        <button
          class="px-4 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-300 transition-colors flex items-center gap-2"
          @click="emit('select-folder')"
        >
          <Icon icon="lucide:folder-open" class="w-4 h-4" />
          <span>Browse</span>
        </button>
      </div>
    </div>

    <!-- Export button -->
    <button
      class="w-full py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2"
      :class="[
        imageCount > 0 && outputDir && !isExporting
          ? 'bg-blue-600 hover:bg-blue-500 text-white'
          : 'bg-gray-700 text-gray-500 cursor-not-allowed'
      ]"
      :disabled="imageCount === 0 || !outputDir || isExporting"
      @click="emit('export')"
    >
      <template v-if="isExporting">
        <Icon icon="lucide:loader-2" class="w-5 h-5 animate-spin" />
        <span>Exporting... {{ progress }}%</span>
      </template>
      <template v-else>
        <Icon icon="lucide:download" class="w-5 h-5" />
        <span>Export All ({{ imageCount }} images)</span>
      </template>
    </button>

    <!-- Progress bar -->
    <div v-if="isExporting" class="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
      <div
        class="h-full bg-blue-500 transition-all duration-300"
        :style="{ width: `${progress}%` }"
      />
    </div>
  </div>
</template>
