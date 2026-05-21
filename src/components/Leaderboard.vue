<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { Text3D } from '@tresjs/cientos'
import { fetchRepos, calculateStats, type GithubStats } from '../services/github'
import * as THREE from 'three'

const props = defineProps<{
  position: [number, number, number]
  isNight?: boolean
  avatarPos: THREE.Vector3
}>()

const stats = ref<GithubStats | null>(null)

onMounted(async () => {
  const repos = await fetchRepos()
  stats.value = calculateStats(repos)
})

const distance = computed(() => {
  const billboardPos = new THREE.Vector3(...props.position)
  return billboardPos.distanceTo(props.avatarPos)
})

const isVisibleText = computed(() => distance.value < 45)
const leaderboardTitleX = -6.6
const statsTextX = -6.7
const languageTitleX = -6.7
const languageRowX = -6.25
</script>

<template>
  <TresGroup :position="props.position">
    <!-- Foundation -->
    <TresMesh :position="[0, 0.25, 0]" receive-shadow>
      <TresBoxGeometry :args="[21, 0.5, 3.2]" />
      <TresMeshStandardMaterial :color="props.isNight ? '#111827' : '#cbd5e1'" :roughness="0.72" />
    </TresMesh>

    <!-- Main Pillars -->
    <TresMesh :position="[-8.8, 7.8, 0]" cast-shadow>
      <TresCylinderGeometry :args="[0.42, 0.58, 15.6, 12]" />
      <TresMeshStandardMaterial :color="props.isNight ? '#0f172a' : '#475569'" :metalness="0.2" :roughness="0.45" />
    </TresMesh>
    <TresMesh :position="[8.8, 7.8, 0]" cast-shadow>
      <TresCylinderGeometry :args="[0.42, 0.58, 15.6, 12]" />
      <TresMeshStandardMaterial :color="props.isNight ? '#0f172a' : '#475569'" :metalness="0.2" :roughness="0.45" />
    </TresMesh>

    <TresMesh :position="[0, 15.8, 0]" cast-shadow>
      <TresBoxGeometry :args="[19.5, 0.65, 1.2]" />
      <TresMeshStandardMaterial :color="props.isNight ? '#0f172a' : '#334155'" :roughness="0.38" />
    </TresMesh>

    <TresMesh :position="[0, 6.2, 0.47]">
      <TresBoxGeometry :args="[19.2, 0.16, 0.16]" />
      <TresMeshStandardMaterial color="#22d3ee" :emissive="'#22d3ee'" :emissiveIntensity="props.isNight ? 2.2 : 0.25" />
    </TresMesh>

    <!-- Billboard Screen -->
    <TresGroup :position="[0, 12, 0.6]">
      <TresMesh cast-shadow>
        <TresBoxGeometry :args="[18, 10, 0.2]" />
        <TresMeshStandardMaterial
          :color="props.isNight ? '#020617' : '#172033'"
          :emissive="props.isNight ? '#061527' : '#000000'"
          :emissiveIntensity="props.isNight ? 0.7 : 0"
          :roughness="0.24"
          :metalness="0.25"
        />
      </TresMesh>

      <TresMesh :position="[0, 0, 0.13]">
        <TresBoxGeometry :args="[17.2, 9.2, 0.05]" />
        <TresMeshStandardMaterial
          color="#0f172a"
          :transparent="true"
          :opacity="0.72"
          :emissive="props.isNight ? '#0e7490' : '#000000'"
          :emissiveIntensity="props.isNight ? 0.45 : 0"
        />
      </TresMesh>

      <!-- Content -->
      <Suspense v-if="isVisibleText && stats">
        <TresGroup :position="[0, 3.2, 0.15]">
          <!-- Title -->
          <TresGroup :position="[leaderboardTitleX, 0, 0]">
            <Text3D
              text="GLOBAL LEADERBOARD"
              font="https://raw.githubusercontent.com/Tresjs/assets/main/fonts/FiraCodeRegular.json"
              :size="0.56"
              :height="0.08"
            >
              <TresMeshStandardMaterial :color="props.isNight ? '#ffd700' : '#ffffff'" :emissive="props.isNight ? '#ffd700' : '#000000'" :emissiveIntensity="0.5" />
            </Text3D>
          </TresGroup>

          <!-- Total Stars Section -->
          <TresGroup :position="[statsTextX, -1.6, 0]">
            <Text3D
              :text="'TOTAL STARS: ' + stats.totalStars"
              font="https://raw.githubusercontent.com/Tresjs/assets/main/fonts/FiraCodeRegular.json"
              :size="0.4"
              :height="0.04"
            >
              <TresMeshStandardMaterial color="#ffffff" />
            </Text3D>
          </TresGroup>

          <!-- Top Languages Section -->
          <TresGroup :position="[0, -3.25, 0]">
            <TresGroup :position="[languageTitleX, 0, 0]">
             <Text3D
              text="TOP LANGUAGES:"
              font="https://raw.githubusercontent.com/Tresjs/assets/main/fonts/FiraCodeRegular.json"
              :size="0.36"
              :height="0.04"
            >
              <TresMeshStandardMaterial color="#00a2ff" />
            </Text3D>
            </TresGroup>

            <TresGroup v-for="(lang, i) in stats.topLanguages" :key="lang[0]" :position="[languageRowX, -0.8 - (i * 0.68), 0]">
              <Text3D
                :text="`${i + 1}. ${lang[0].toUpperCase()} (${lang[1]})`"
                font="https://raw.githubusercontent.com/Tresjs/assets/main/fonts/FiraCodeRegular.json"
                :size="0.28"
                :height="0.02"
              >
                <TresMeshStandardMaterial color="#ffffff" />
              </Text3D>
            </TresGroup>
          </TresGroup>
        </TresGroup>
      </Suspense>

      <!-- Neon Border (Night Only) -->
      <template v-if="props.isNight">
        <TresMesh :position="[0, 0, -0.1]">
          <TresBoxGeometry :args="[18.5, 10.5, 0.1]" />
          <TresMeshStandardMaterial color="#22d3ee" :emissive="'#22d3ee'" :emissiveIntensity="2" />
        </TresMesh>
        <TresPointLight :position="[0, 3, 4]" :intensity="2.2" color="#22d3ee" :distance="16" :decay="2" />
      </template>
    </TresGroup>
  </TresGroup>
</template>
