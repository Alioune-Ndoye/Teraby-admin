<template>
  <aside
    class="fixed left-0 top-0 h-full bg-navy-deeper border-r border-white/5 z-30 flex flex-col transition-all duration-300"
    :class="collapsed ? 'w-16' : 'w-56'"
  >
    <!-- Logo -->
    <div class="flex items-center gap-3 px-4 py-5 border-b border-white/5">
      <img
        src="/logo.png"
        alt="Teraby"
        class="h-8 w-auto flex-shrink-0 transition-all duration-300"
        :class="collapsed ? 'mx-auto' : ''"
        @error="(e) => e.target.style.display = 'none'"
      />
      <span v-if="!collapsed" class="font-playfair text-base font-bold text-white whitespace-nowrap">
        Admin
      </span>
    </div>

    <!-- Nav -->
    <nav class="flex-1 py-4 space-y-0.5 overflow-y-auto">
      <router-link
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="flex items-center gap-3 px-4 py-2.5 mx-2 rounded-sm transition-all duration-200 group"
        :class="[
          $route.path === item.to
            ? 'bg-orange-accent/10 text-orange-accent border border-orange-accent/20'
            : 'text-champagne/50 hover:text-champagne hover:bg-white/5 border border-transparent'
        ]"
      >
        <component :is="item.icon" :size="18" class="flex-shrink-0" />
        <span v-if="!collapsed" class="font-inter text-sm font-medium whitespace-nowrap">
          {{ item.label }}
        </span>
        <!-- Badge -->
        <span
          v-if="!collapsed && item.badge"
          class="ml-auto text-[10px] bg-orange-accent text-white rounded-full px-1.5 py-0.5 font-bold"
        >
          {{ item.badge }}
        </span>
      </router-link>
    </nav>

    <!-- Collapse toggle -->
    <button
      @click="$emit('toggle')"
      class="flex items-center justify-center h-10 border-t border-white/5 text-champagne/30 hover:text-champagne transition-colors"
    >
      <svg
        :style="{ transform: collapsed ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s' }"
        width="16" height="16" viewBox="0 0 16 16" fill="currentColor"
      >
        <path d="M11 8L6 3l-.7.7L9.6 8 5.3 12.3l.7.7z"/>
      </svg>
    </button>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { useBookingsStore } from '../stores/bookings.js'

// Lucide-style inline SVG icons as render functions
import {
  LayoutDashboard, Calendar, CalendarDays, ImagePlus, Users, Settings, Bot, ImageIcon
} from './icons.js'

const props = defineProps({ collapsed: Boolean })
defineEmits(['toggle'])

const bookingsStore = useBookingsStore()
const pendingCount  = computed(() => bookingsStore.pending.length || null)

const navItems = computed(() => [
  { to: '/dashboard',  label: 'Vue d\'ensemble', icon: LayoutDashboard },
  { to: '/bookings',   label: 'Réservations',    icon: Calendar,     badge: pendingCount.value },
  { to: '/schedule',   label: 'Planning',         icon: CalendarDays },
  { to: '/gallery',    label: 'Galerie',           icon: ImagePlus },
  { to: '/team',                label: 'Équipe',            icon: Users },
  { to: '/service-backgrounds', label: 'Fonds de Services',  icon: ImageIcon },
  { to: '/agents',              label: 'Agents IA',          icon: Bot },
  { to: '/settings',   label: 'Paramètres',        icon: Settings },
])
</script>
