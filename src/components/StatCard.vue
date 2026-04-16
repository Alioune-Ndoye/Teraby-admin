<template>
  <div class="card p-5 flex items-start gap-4">
    <div
      class="w-10 h-10 rounded-sm flex items-center justify-center flex-shrink-0"
      :class="iconBg"
    >
      <component :is="icon" :size="18" :class="iconColor" />
    </div>
    <div class="flex-1 min-w-0">
      <p class="font-inter text-xs text-champagne/40 uppercase tracking-wider mb-1">{{ label }}</p>
      <p class="font-playfair text-2xl font-bold text-white">{{ value }}</p>
      <p v-if="change" class="font-inter text-xs mt-1" :class="changeColor">{{ change }}</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  label:  String,
  value:  [String, Number],
  change: String,
  icon:   Object,
  color:  { type: String, default: 'orange' },
})

const colorMap = {
  orange: { icon: 'text-orange-accent', bg: 'bg-orange-accent/10' },
  green:  { icon: 'text-green-400',     bg: 'bg-green-400/10' },
  blue:   { icon: 'text-blue-400',      bg: 'bg-blue-400/10' },
  yellow: { icon: 'text-yellow-400',    bg: 'bg-yellow-400/10' },
}

const iconColor  = computed(() => colorMap[props.color]?.icon || 'text-orange-accent')
const iconBg     = computed(() => colorMap[props.color]?.bg   || 'bg-orange-accent/10')
const changeColor = computed(() =>
  props.change?.startsWith('+') ? 'text-green-400' : 'text-red-400'
)
</script>
