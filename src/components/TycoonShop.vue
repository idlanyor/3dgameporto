<script setup lang="ts">
import { computed } from 'vue'
import { Text3D } from '@tresjs/cientos'
import { type GithubRepo } from '../services/github'
import * as THREE from 'three'

const props = defineProps<{
  repo: GithubRepo
  position: [number, number, number]
  avatarPos: THREE.Vector3
  isNight?: boolean
}>()

const emit = defineEmits(['interact'])

const distance = computed(() => {
  const shopPos = new THREE.Vector3(...props.position)
  return shopPos.distanceTo(props.avatarPos)
})

const isNearby = computed(() => distance.value < 6)
const isVisibleText = computed(() => distance.value < 25)

// Optimization: Light culling
const shouldShowLights = computed(() => props.isNight && distance.value < 15)

const shopTier = computed(() => {
  if (props.repo.stargazers_count > 20) return 3
  if (props.repo.stargazers_count > 5) return 2
  return 1
})

const accentColor = computed(() => {
  const palette = ['#22d3ee', '#34d399', '#fbbf24', '#fb7185', '#a78bfa']
  return palette[props.repo.id % palette.length]
})

const bodyColor = computed(() => {
  if (props.isNight) return isNearby.value ? '#263245' : '#1a2433'
  return isNearby.value ? '#eef6ff' : '#d9e2ee'
})

const shopHeight = computed(() => shopTier.value * 1.45 + 1.2)
const repoLabel = computed(() => props.repo.name.substring(0, 12).toUpperCase())

const handleInteract = () => {
  if (isNearby.value) {
    emit('interact', props.repo)
  }
}
</script>

<template>
  <TresGroup :position="props.position">
    <!-- Proximity Prompt -->
    <Suspense v-if="isNearby">
      <TresGroup :position="[-0.9, shopHeight + 1.55, 0.4]">
        <Text3D
          text="CLICK TO OPEN"
          font="https://raw.githubusercontent.com/Tresjs/assets/main/fonts/FiraCodeRegular.json"
          :size="0.22"
          :height="0.04"
        >
          <TresMeshStandardMaterial :color="accentColor" :emissive="props.isNight ? accentColor : '#000000'" :emissiveIntensity="props.isNight ? 1.2 : 0.2" />
        </Text3D>
      </TresGroup>
    </Suspense>

    <!-- Plot pad -->
    <TresMesh :position="[0, 0.08, 0.25]" receive-shadow @click="handleInteract">
      <TresCylinderGeometry :args="[3.7, 3.7, 0.16, 8]" />
      <TresMeshStandardMaterial :color="props.isNight ? '#111827' : '#cbd5e1'" :roughness="0.72" />
    </TresMesh>
    <TresMesh :position="[0, 0.18, 0.25]" receive-shadow>
      <TresTorusGeometry :args="[3.72, 0.08, 8, 8]" />
      <TresMeshStandardMaterial :color="accentColor" :emissive="props.isNight ? accentColor : '#000000'" :emissiveIntensity="props.isNight ? 1.25 : 0.1" />
    </TresMesh>

    <!-- Main Building -->
    <TresMesh :position="[0, shopHeight / 2, 0]" cast-shadow @click="handleInteract">
      <TresBoxGeometry :args="[4.2, shopHeight, 2.4]" />
      <TresMeshStandardMaterial :color="bodyColor" :roughness="0.58" :metalness="0.05" />
    </TresMesh>

    <!-- Front glass -->
    <TresMesh :position="[0, shopHeight / 2 + 0.15, 1.24]" cast-shadow @click="handleInteract">
      <TresBoxGeometry :args="[3.35, shopHeight - 0.95, 0.12]" />
      <TresMeshStandardMaterial
        :color="props.isNight ? accentColor : '#bae6fd'"
        :transparent="true"
        :opacity="props.isNight ? 0.48 : 0.38"
        :emissive="props.isNight ? accentColor : '#e0f2fe'"
        :emissiveIntensity="props.isNight ? 1.15 : 0.08"
        :roughness="0.16"
        :metalness="0.2"
      />
    </TresMesh>

    <!-- Neon Decoration (Optimized) -->
    <template v-if="shouldShowLights">
      <TresMesh :position="[0, 0.5, 1.05]">
        <TresBoxGeometry :args="[3.5, 0.1, 0.1]" />
        <TresMeshStandardMaterial :color="accentColor" :emissive="accentColor" :emissiveIntensity="3" />
      </TresMesh>
      <TresPointLight :position="[0, 1.5, 2]" :intensity="2" :color="accentColor" :distance="7" :decay="2" />
    </template>

    <template v-if="shopTier >= 2">
      <TresMesh :position="[0, shopHeight + 0.35, 0]" cast-shadow>
        <TresBoxGeometry :args="[4.8, 0.5, 2.9]" />
        <TresMeshStandardMaterial :color="accentColor" :emissive="props.isNight ? accentColor : '#000000'" :emissiveIntensity="props.isNight ? 0.8 : 0" :roughness="0.38" />
      </TresMesh>
    </template>

    <template v-if="shopTier === 3">
      <TresMesh :position="[0, shopHeight + 1.05, 0]" cast-shadow>
        <TresCylinderGeometry :args="[1.1, 1.45, 1.2, 6]" />
        <TresMeshStandardMaterial :color="props.isNight ? '#fbbf24' : '#f59e0b'" :emissive="props.isNight ? '#f59e0b' : '#000000'" :emissiveIntensity="props.isNight ? 0.9 : 0" :metalness="0.55" :roughness="0.24" />
      </TresMesh>
    </template>

    <TresMesh :position="[0, shopHeight + 0.05, 0.25]" cast-shadow>
      <TresBoxGeometry :args="[4.65, 0.24, 2.85]" />
      <TresMeshStandardMaterial :color="accentColor" :roughness="0.35" />
    </TresMesh>

    <!-- Signboard -->
    <TresGroup :position="[0, shopHeight + 0.95, 1.08]" @click="handleInteract">
      <TresMesh cast-shadow>
        <TresBoxGeometry :args="[3.7, 1.15, 0.14]" />
        <TresMeshStandardMaterial :color="props.isNight ? '#0f172a' : '#f8fafc'" :roughness="0.42" />
      </TresMesh>
      
      <Suspense v-if="isVisibleText">
        <TresGroup :position="[-1.38, 0.18, 0.1]">
          <Text3D
            :text="repoLabel"
            font="https://raw.githubusercontent.com/Tresjs/assets/main/fonts/FiraCodeRegular.json"
            :size="0.14"
            :height="0.03"
          >
            <TresMeshStandardMaterial :color="props.isNight ? accentColor : '#0f172a'" :emissive="props.isNight ? accentColor : '#000000'" :emissiveIntensity="props.isNight ? 0.7 : 0" />
          </Text3D>
          
          <TresGroup :position="[0.12, -0.3, 0]">
            <Text3D
              :text="'STARS: ' + props.repo.stargazers_count"
              font="https://raw.githubusercontent.com/Tresjs/assets/main/fonts/FiraCodeRegular.json"
              :size="0.12"
              :height="0.02"
            >
              <TresMeshStandardMaterial :color="props.isNight ? '#e2e8f0' : '#334155'" />
            </Text3D>
          </TresGroup>
        </TresGroup>
      </Suspense>
    </TresGroup>

    <!-- Clickable Zone -->
    <TresMesh :position="[0, 0.05, 1.5]" @click="handleInteract">
      <TresCylinderGeometry :args="[1, 1, 0.1, 32]" />
      <TresMeshStandardMaterial :color="accentColor" :emissive="props.isNight ? accentColor : '#000000'" :emissiveIntensity="props.isNight ? 0.9 : 0" :transparent="true" :opacity="isNearby ? 0.78 : 0.28" />
    </TresMesh>
  </TresGroup>
</template>
