<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="$emit('cancel')" />
        <div class="relative card p-6 w-full max-w-sm">
          <h3 class="font-playfair text-lg font-bold text-white mb-2">{{ title }}</h3>
          <p class="font-inter text-sm text-champagne/60 mb-6">{{ message }}</p>
          <div class="flex gap-3 justify-end">
            <button class="btn-ghost" @click="$emit('cancel')">Annuler</button>
            <button class="btn-primary" @click="$emit('confirm')">{{ confirmLabel }}</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
defineProps({
  show:         Boolean,
  title:        { type: String, default: 'Confirmation' },
  message:      { type: String, default: 'Êtes-vous sûr ?' },
  confirmLabel: { type: String, default: 'Confirmer' },
})
defineEmits(['confirm', 'cancel'])
</script>

<style scoped>
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>
