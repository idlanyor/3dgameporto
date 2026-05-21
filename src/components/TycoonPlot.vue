<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { fetchRepos, type GithubRepo } from '../services/github'
import TycoonShop from './TycoonShop.vue'
import * as THREE from 'three'

const props = defineProps<{
  avatarPos: THREE.Vector3
  isNight?: boolean
}>()

const repos = ref<GithubRepo[]>([])

onMounted(async () => {
  try {
    repos.value = await fetchRepos()
  } catch (error) {
    console.error('Failed to fetch repos:', error)
  }
})

const emit = defineEmits(['interact'])

const getShopPosition = (index: number): [number, number, number] => {
  const row = Math.floor(index / 4)
  const col = index % 4
  return [(col - 1.5) * 11, 0, 24 + row * 12]
}
</script>

<template>
  <TresGroup>
    <TresMesh :position="[0, 0.2, 24]" receive-shadow>
      <TresBoxGeometry :args="[49, 0.16, 7]" />
      <TresMeshStandardMaterial color="#94a3b8" :roughness="0.72" />
    </TresMesh>
    <TresMesh :position="[0, 0.22, 36]" receive-shadow>
      <TresBoxGeometry :args="[49, 0.16, 7]" />
      <TresMeshStandardMaterial color="#94a3b8" :roughness="0.72" />
    </TresMesh>
    <TresMesh :position="[0, 0.24, 48]" receive-shadow>
      <TresBoxGeometry :args="[49, 0.16, 7]" />
      <TresMeshStandardMaterial color="#94a3b8" :roughness="0.72" />
    </TresMesh>

    <TresMesh v-for="x in [-16.5, -5.5, 5.5, 16.5]" :key="x" :position="[x, 0.34, 36]" receive-shadow>
      <TresBoxGeometry :args="[0.24, 0.18, 36]" />
      <TresMeshStandardMaterial color="#22d3ee" :emissive="props.isNight ? '#22d3ee' : '#000000'" :emissiveIntensity="props.isNight ? 0.75 : 0" />
    </TresMesh>

    <TycoonShop 
      v-for="(repo, index) in repos" 
      :key="repo.id" 
      :repo="repo" 
      :position="getShopPosition(index)"
      :avatar-pos="props.avatarPos"
      :isNight="props.isNight"
      @interact="(data: any) => emit('interact', data)"
    />
  </TresGroup>
</template>
