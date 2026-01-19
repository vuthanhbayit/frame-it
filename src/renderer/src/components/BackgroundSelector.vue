<script lang="ts" setup>
import { ref, watch } from 'vue'

const props = defineProps<{
  modelValue: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const options = [
  { value: 'transparent', label: 'Transparent' },
  { value: 'white', label: 'White' },
  { value: 'custom', label: 'Custom' }
]

const selectedOption = ref(
  props.modelValue === 'transparent' || props.modelValue === 'white'
    ? props.modelValue
    : 'custom'
)

const customColor = ref(
  props.modelValue !== 'transparent' && props.modelValue !== 'white'
    ? props.modelValue
    : '#ffffff'
)

watch(selectedOption, (newVal) => {
  if (newVal === 'transparent' || newVal === 'white') {
    emit('update:modelValue', newVal)
  } else {
    emit('update:modelValue', customColor.value)
  }
})

watch(customColor, (newVal) => {
  if (selectedOption.value === 'custom') {
    emit('update:modelValue', newVal)
  }
})

const selectOption = (value: string) => {
  selectedOption.value = value
}
</script>

<template>
  <div class="space-y-2">
    <label class="block text-sm font-medium text-gray-300">Background</label>
    <div class="flex gap-3">
      <button
        v-for="option in options"
        :key="option.value"
        class="px-4 py-2 rounded-lg border-2 transition-all duration-200 flex items-center gap-2"
        :class="[
          selectedOption === option.value
            ? 'border-blue-500 bg-blue-500/10'
            : 'border-gray-600 hover:border-gray-500 bg-gray-800/50'
        ]"
        @click="selectOption(option.value)"
      >
        <!-- Color preview -->
        <div
          v-if="option.value === 'transparent'"
          class="w-4 h-4 rounded border border-gray-500"
          style="background-image: linear-gradient(45deg, #666 25%, transparent 25%), linear-gradient(-45deg, #666 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #666 75%), linear-gradient(-45deg, transparent 75%, #666 75%); background-size: 8px 8px; background-position: 0 0, 0 4px, 4px -4px, -4px 0px;"
        />
        <div
          v-else-if="option.value === 'white'"
          class="w-4 h-4 rounded border border-gray-500 bg-white"
        />
        <div
          v-else
          class="w-4 h-4 rounded border border-gray-500"
          :style="{ backgroundColor: customColor }"
        />

        <span class="text-sm text-gray-300">{{ option.label }}</span>
      </button>

      <!-- Custom color picker -->
      <input
        v-if="selectedOption === 'custom'"
        v-model="customColor"
        type="color"
        class="w-10 h-10 rounded border-2 border-gray-600 cursor-pointer"
      />
    </div>
  </div>
</template>
