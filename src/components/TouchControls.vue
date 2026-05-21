<script setup lang="ts">
import { ref, onMounted } from 'vue'

const emit = defineEmits(['move', 'jump'])

const isMobile = ref(false)
const baseRef = ref<HTMLElement | null>(null)

const joystickTouchId = ref<number | null>(null)
const stickPos = ref({ x: 0, y: 0 })
const maxRadius = 50

onMounted(() => {
  isMobile.value = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
})

const handleTouchStart = (e: TouchEvent) => {
  // Find the touch that started inside the joystick base
  for (let i = 0; i < e.changedTouches.length; i++) {
    const touch = e.changedTouches[i]
    if (baseRef.value) {
      const rect = baseRef.value.getBoundingClientRect()
      if (
        touch.clientX >= rect.left &&
        touch.clientX <= rect.right &&
        touch.clientY >= rect.top &&
        touch.clientY <= rect.bottom
      ) {
        joystickTouchId.value = touch.identifier
        updateJoystick(touch)
        break
      }
    }
  }
}

const handleTouchMove = (e: TouchEvent) => {
  if (joystickTouchId.value === null) return
  
  // Find our specific joystick touch
  for (let i = 0; i < e.changedTouches.length; i++) {
    const touch = e.changedTouches[i]
    if (touch.identifier === joystickTouchId.value) {
      updateJoystick(touch)
      break
    }
  }
}

const updateJoystick = (touch: Touch) => {
  if (!baseRef.value) return
  
  const rect = baseRef.value.getBoundingClientRect()
  const centerX = rect.left + rect.width / 2
  const centerY = rect.top + rect.height / 2
  
  let dx = touch.clientX - centerX
  let dy = touch.clientY - centerY
  
  const distance = Math.sqrt(dx * dx + dy * dy)
  
  if (distance > maxRadius) {
    const ratio = maxRadius / distance
    dx *= ratio
    dy *= ratio
  }
  
  stickPos.value = { x: dx, y: dy }
  
  emit('move', {
    x: dx / maxRadius,
    y: -dy / maxRadius
  })
}

const handleTouchEnd = (e: TouchEvent) => {
  for (let i = 0; i < e.changedTouches.length; i++) {
    const touch = e.changedTouches[i]
    if (touch.identifier === joystickTouchId.value) {
      joystickTouchId.value = null
      stickPos.value = { x: 0, y: 0 }
      emit('move', { x: 0, y: 0 })
      break
    }
  }
}
</script>

<template>
  <div v-if="isMobile" class="fixed inset-0 pointer-events-none z-[150]">
    <!-- Custom Joystick with Multi-touch support -->
    <div 
      ref="baseRef"
      class="absolute bottom-12 left-12 w-[120px] h-[120px] bg-white/10 rounded-full border-4 border-white/20 pointer-events-auto flex items-center justify-center"
      @touchstart="handleTouchStart"
      @touchmove="handleTouchMove"
      @touchend="handleTouchEnd"
      @touchcancel="handleTouchEnd"
      style="touch-action: none;"
    >
      <div 
        class="w-[60px] h-[60px] bg-white/80 rounded-full shadow-lg transition-transform duration-75"
        :style="{ transform: `translate(${stickPos.x}px, ${stickPos.y}px)` }"
      ></div>
    </div>

    <!-- Jump Button -->
    <button 
      @touchstart.prevent.stop="emit('jump')" 
      class="absolute bottom-12 right-12 w-20 h-20 bg-white/20 rounded-full border-4 border-white/40 pointer-events-auto flex items-center justify-center active:scale-90 active:bg-white/40 transition-all shadow-lg z-[160]"
    >
      <div class="text-2xl font-black text-white pointer-events-none uppercase italic">Jump</div>
    </button>
  </div>
</template>
