<script lang="ts" setup>
import { ref } from 'vue'
import { Icon } from '@iconify/vue'

interface ImageItem {
  path: string
  name: string
  preview: string | null
  loading: boolean
  error: string | null
}

const props = defineProps<{
  images: ImageItem[]
}>()

const emit = defineEmits<{
  (e: 'remove', index: number): void
}>()

const selectedIndex = ref<number | null>(null)

const selectImage = (index: number) => {
  selectedIndex.value = selectedIndex.value === index ? null : index
}

const removeImage = (index: number, event: Event) => {
  event.stopPropagation()
  emit('remove', index)
  if (selectedIndex.value === index) {
    selectedIndex.value = null
  }
}
</script>

<template>
  <div v-if="images.length > 0">
    <div class="grid grid-cols-5 gap-3">
      <div
        v-for="(image, index) in images"
        :key="image.path"
        class="relative aspect-square rounded-lg border-2 overflow-hidden cursor-pointer transition-all duration-200 group"
        :class="[
          selectedIndex === index
            ? 'border-blue-500 ring-2 ring-blue-500/50'
            : 'border-gray-600 hover:border-gray-500'
        ]"
        @click="selectImage(index)"
      >
        <!-- Loading state -->
        <div
          v-if="image.loading"
          class="absolute inset-0 flex items-center justify-center bg-gray-800"
        >
          <Icon icon="lucide:loader-2" class="w-6 h-6 text-gray-400 animate-spin" />
        </div>

        <!-- Error state -->
        <div
          v-else-if="image.error"
          class="absolute inset-0 flex flex-col items-center justify-center bg-gray-800 p-2"
        >
          <Icon icon="lucide:alert-circle" class="w-6 h-6 text-red-400" />
          <p class="text-xs text-red-400 text-center mt-1 line-clamp-2">{{ image.error }}</p>
        </div>

        <!-- Preview image -->
        <img
          v-else-if="image.preview"
          :src="image.preview"
          :alt="image.name"
          class="w-full h-full object-contain"
          style="background-image: linear-gradient(45deg, #333 25%, transparent 25%), linear-gradient(-45deg, #333 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #333 75%), linear-gradient(-45deg, transparent 75%, #333 75%); background-size: 16px 16px; background-position: 0 0, 0 8px, 8px -8px, -8px 0px;"
        />

        <!-- Fallback -->
        <div
          v-else
          class="absolute inset-0 flex items-center justify-center bg-gray-800"
        >
          <Icon icon="lucide:image" class="w-8 h-8 text-gray-500" />
        </div>

        <!-- Remove button -->
        <button
          class="absolute top-1 right-1 p-1 rounded-full bg-gray-900/80 text-gray-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
          @click="removeImage(index, $event)"
        >
          <Icon icon="lucide:x" class="w-4 h-4" />
        </button>

        <!-- Filename -->
        <div class="absolute bottom-0 left-0 right-0 px-2 py-1 bg-gray-900/80">
          <p class="text-xs text-gray-300 truncate">{{ image.name }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
