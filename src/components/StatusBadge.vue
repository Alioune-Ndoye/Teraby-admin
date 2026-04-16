<template>
  <span :class="['font-inter text-xs font-semibold border rounded-full px-2.5 py-1', cls]">
    {{ label }}
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ status: String })

const map = {
  pending:   { label: 'En attente', cls: 'badge-pending' },
  accepted:  { label: 'Accepté',    cls: 'badge-accepted' },
  declined:  { label: 'Refusé',     cls: 'badge-declined' },
  completed: { label: 'Terminé',    cls: 'badge-completed' },
}

const label = computed(() => map[props.status]?.label || props.status)
const cls   = computed(() => map[props.status]?.cls   || 'badge-pending')
</script>
