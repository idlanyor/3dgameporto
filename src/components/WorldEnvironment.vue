<script setup lang="ts">
import { computed, watch } from 'vue'
import { useTres } from '@tresjs/core'
import * as THREE from 'three'

const { renderer } = useTres()

const skyColor = new THREE.Color('#87ceeb')
const sunIntensity = 1.5
const isNight = computed(() => false)

// Update renderer clear color manually since we are inside context
watch(() => skyColor, (color) => {
  const r = (renderer as any).value || renderer
  if (r) {
    r.setClearColor(color)
    r.toneMapping = THREE.ACESFilmicToneMapping
    r.toneMappingExposure = 1.08
  }
}, { immediate: true })
</script>

<template>
  <TresGroup>
    <!-- Dynamic Day/Night Lighting -->
    <TresAmbientLight :intensity="0.7" color="#ffffff" />
    <TresHemisphereLight
      :args="['#bae6fd', '#4d7c0f', 0.9]"
    />
    <TresDirectionalLight 
      :position="[20, 40, 20]" 
      :intensity="sunIntensity" 
      color="#fff7ed"
      cast-shadow 
      :shadow-mapSize-width="1024"
      :shadow-mapSize-height="1024"
    />
  </TresGroup>
</template>
