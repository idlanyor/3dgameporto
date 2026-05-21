<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Gamepad2, Maximize2, MonitorSmartphone, Play, Sparkles } from 'lucide-vue-next'

const emit = defineEmits(['start'])
const isMobile = ref(false)

onMounted(() => {
  isMobile.value = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
})

const startExperience = async () => {
  // Request Landscape for Mobile
  if (isMobile.value && (screen.orientation as any)?.lock) {
    try {
      await (screen.orientation as any).lock('landscape')
    } catch (e) {
      console.warn('Orientation lock failed:', e)
    }
  }
  
  // Request Fullscreen if possible for better experience
  try {
    if (document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen()
    }
  } catch (e) {
    console.warn('Fullscreen request failed:', e)
  }

  emit('start')
}
</script>

<template>
  <div class="fixed inset-0 z-[100] overflow-hidden bg-slate-950 text-white">
    <div class="absolute inset-0 bg-[linear-gradient(120deg,rgba(14,165,233,0.24),transparent_36%,rgba(16,185,129,0.2)_72%,transparent)]"></div>
    <div class="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,255,255,0.14),transparent_18rem)]"></div>

    <div class="relative flex min-h-screen flex-col items-center justify-center px-5 py-8 text-center">
      <div class="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-slate-900/60 px-3 py-2 text-xs font-bold text-cyan-100 shadow-2xl backdrop-blur-xl">
        <Sparkles class="h-4 w-4 text-cyan-300" />
        GitHub Tycoon World
      </div>

      <section class="ui-panel w-full max-w-[480px] p-5 sm:p-7">
        <div class="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-lg border border-cyan-200/25 bg-cyan-300/12 text-cyan-200 shadow-[0_0_38px_rgba(34,211,238,0.24)]">
          <Gamepad2 class="h-8 w-8" />
        </div>

        <h1 class="text-4xl font-black leading-none tracking-normal sm:text-5xl">Welcome to Tycoon</h1>
        <p class="mx-auto mt-4 max-w-sm text-sm font-semibold leading-6 text-slate-300">
          Jelajahi kota portfolio 3D, buka shop repository, dan lihat statistik GitHub sebagai dunia interaktif.
        </p>

        <div class="my-6 grid grid-cols-2 gap-2 text-left">
          <div class="rounded-lg border border-white/10 bg-white/[0.06] p-3">
            <MonitorSmartphone class="mb-2 h-5 w-5 text-emerald-300" />
            <p class="text-xs font-bold text-slate-200">Landscape mode</p>
            <p class="mt-1 text-[11px] leading-4 text-slate-400">Direkomendasikan untuk mobile.</p>
          </div>
          <div class="rounded-lg border border-white/10 bg-white/[0.06] p-3">
            <Maximize2 class="mb-2 h-5 w-5 text-amber-300" />
            <p class="text-xs font-bold text-slate-200">Fullscreen</p>
            <p class="mt-1 text-[11px] leading-4 text-slate-400">Aktif saat play jika browser mendukung.</p>
          </div>
        </div>

        <button @click="startExperience" class="ui-button w-full text-base">
          <Play class="h-5 w-5 fill-slate-950" />
          Play Now
      </button>

        <div class="mt-4 text-[11px] font-bold uppercase tracking-normal text-slate-500">
          Powered by idlanyor
        </div>
      </section>
    </div>
  </div>
</template>
