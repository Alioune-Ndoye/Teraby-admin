<template>
  <header class="h-14 bg-navy-deeper border-b border-white/5 flex items-center justify-between px-6 flex-shrink-0">
    <h1 class="font-playfair text-lg font-bold text-white">{{ title }}</h1>

    <div class="flex items-center gap-4">
      <!-- WS status -->
      <div class="flex items-center gap-1.5 text-xs font-inter">
        <span
          class="w-1.5 h-1.5 rounded-full"
          :class="connected ? 'bg-green-400 animate-pulse' : 'bg-red-400'"
        />
        <span :class="connected ? 'text-green-400' : 'text-red-400'">
          {{ connected ? 'En direct' : 'Déconnecté' }}
        </span>
      </div>

      <!-- Date -->
      <span class="text-xs font-inter text-champagne/40 hidden sm:block">
        {{ today }}
      </span>
    </div>
  </header>
</template>

<script setup>
defineProps({ title: String, connected: Boolean })

const today = new Date().toLocaleDateString('fr-FR', {
  weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
})
</script>
