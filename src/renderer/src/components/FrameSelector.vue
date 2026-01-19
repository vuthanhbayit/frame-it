<script lang="ts" setup>
import { computed } from 'vue'

interface FrameConfig {
  size: number
  padding: number
}

const props = defineProps<{
  modelValue: string
  frames: Record<string, FrameConfig>
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const frameList = computed(() => {
  return Object.entries(props.frames).map(([key, config]) => ({
    key,
    label: `Frame ${key.replace('frame', '')}`,
    description: `${config.size}x${config.size}, padding ${config.padding}px`,
    containerSize: config.size - config.padding * 2
  }))
})

const selectFrame = (key: string) => {
  emit('update:modelValue', key)
}
</script>

<template>
  <div class="space-y-2">
    <label class="block text-sm font-medium text-gray-300">Frame Type</label>
    <div class="flex gap-3">
      <button
        v-for="frame in frameList"
        :key="frame.key"
        class="flex-1 p-3 rounded-lg border-2 transition-all duration-200 text-left"
        :class="[
          modelValue === frame.key
            ? 'border-blue-500 bg-blue-500/10'
            : 'border-gray-600 hover:border-gray-500 bg-gray-800/50'
        ]"
        @click="selectFrame(frame.key)"
      >
        <div class="flex items-center gap-2">
          <div
            class="w-4 h-4 rounded-full border-2 flex items-center justify-center"
            :class="modelValue === frame.key ? 'border-blue-500' : 'border-gray-500'"
          >
            <div
              v-if="modelValue === frame.key"
              class="w-2 h-2 rounded-full bg-blue-500"
            />
          </div>
          <span class="font-medium text-gray-200">{{ frame.label }}</span>
        </div>
        <p class="text-xs text-gray-500 mt-1 ml-6">{{ frame.description }}</p>
      </button>
    </div>
  </div>
</template>
