<script setup lang="ts">
import { computed } from 'vue'
import { Text3D } from '@tresjs/cientos'
import { type GithubProfile } from '../services/github'
import * as THREE from 'three'

const props = defineProps<{
  profile: GithubProfile
  position: [number, number, number]
  avatarPos: THREE.Vector3
  isNight?: boolean
}>()

const emit = defineEmits(['interact'])

const distance = computed(() => {
  const buildingPos = new THREE.Vector3(...props.position)
  return buildingPos.distanceTo(props.avatarPos)
})

const isNearby = computed(() => distance.value < 10)
const isVisibleText = computed(() => distance.value < 35)

// Optimization: Only turn on heavy lights when avatar is close
const shouldShowLights = computed(() => props.isNight && distance.value < 20)
const windowGlow = computed(() => props.isNight ? 1.4 : 0.12)

const handleInteract = () => {
  if (isNearby.value) {
    emit('interact', props.profile)
  }
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).getFullYear().toString()
}
</script>

<template>
  <TresGroup :position="props.position">
    <!-- Stilts (Tiang Panggung) -->
    <TresGroup v-for="x in [-5.5, -1.8, 1.8, 5.5]" :key="'stilt-x'+x">
      <TresMesh v-for="z in [-4.5, 0, 4.5]" :key="'stilt-z'+z" :position="[x, 0.8, z]" cast-shadow>
        <TresCylinderGeometry :args="[0.2, 0.2, 1.6, 8]" />
        <TresMeshStandardMaterial color="#3e2723" :roughness="0.9" />
      </TresMesh>
    </TresGroup>

    <!-- Raised Wooden Platform -->
    <TresMesh :position="[0, 1.7, 0]" cast-shadow receive-shadow>
      <TresBoxGeometry :args="[14, 0.4, 11]" />
      <TresMeshStandardMaterial color="#4e342e" :roughness="0.8" />
    </TresMesh>

    <!-- Main Wooden Structure -->
    <TresMesh :position="[0, 4.4, 0]" cast-shadow @click="handleInteract">
      <TresBoxGeometry :args="[12, 5, 9]" />
      <TresMeshStandardMaterial
        :color="'#8d6e63'"
        :roughness="0.85"
      />
    </TresMesh>

    <!-- Front Porch / Veranda Fence -->
    <TresMesh :position="[0, 2.4, 5.4]" cast-shadow>
      <TresBoxGeometry :args="[13, 1.0, 0.2]" />
      <TresMeshStandardMaterial color="#5d4037" :roughness="0.8" />
    </TresMesh>

    <!-- Traditional Carved Pillars (Front) -->
    <TresMesh v-for="x in [-5.5, -1.8, 1.8, 5.5]" :key="'pillar-'+x" :position="[x, 4.4, 4.8]" cast-shadow>
      <TresCylinderGeometry :args="[0.25, 0.25, 5, 8]" />
      <TresMeshStandardMaterial color="#3e2723" :roughness="0.9" />
    </TresMesh>

    <!-- Proximity Prompt -->
    <Suspense v-if="isNearby">
      <TresGroup :position="[-1.55, 8.5, 0.15]">
        <Text3D
          text="CLICK TO OPEN"
          font="https://raw.githubusercontent.com/Tresjs/assets/main/fonts/FiraCodeRegular.json"
          :size="0.42"
          :height="0.08"
        >
          <TresMeshStandardMaterial :color="'#02b75a'" :emissive="'#000000'" :emissiveIntensity="1" />
        </Text3D>
      </TresGroup>
    </Suspense>

    <!-- Wooden Windows -->
    <template v-for="x in [-3.5, 3.5]" :key="`window-${x}`">
      <TresMesh :position="[x, 4.5, 4.55]">
        <TresBoxGeometry :args="[1.8, 2, 0.1]" />
        <TresMeshStandardMaterial color="#212121" :roughness="0.9" />
      </TresMesh>
    </template>

    <template v-if="shouldShowLights">
      <TresPointLight :position="[0, 4, 7]" :intensity="3" color="#fbbf24" :distance="15" :decay="2" />
    </template>

    <!-- Joglo Roof (Traditional Javanese Roof) -->
    <TresMesh :position="[0, 8.4, 0]" cast-shadow :rotation="[0, Math.PI / 4, 0]">
      <TresConeGeometry :args="[10.5, 3.5, 4]" />
      <TresMeshStandardMaterial color="#3e2723" :roughness="1" />
    </TresMesh>
    <TresMesh :position="[0, 11, 0]" cast-shadow :rotation="[0, Math.PI / 4, 0]">
      <TresConeGeometry :args="[6.5, 2.5, 4]" />
      <TresMeshStandardMaterial color="#3e2723" :roughness="1" />
    </TresMesh>

    <!-- Signboard -->
    <TresGroup :position="[0, 4.0, 4.75]">
      <TresMesh>
        <TresBoxGeometry :args="[6.6, 2.4, 0.18]" />
        <TresMeshStandardMaterial
          :color="'#271300'"
          :roughness="0.9"
        />
      </TresMesh>
      
      <Suspense v-if="isVisibleText">
        <TresGroup :position="[-2.35, 0.7, 0.15]">
          <TresGroup :position="[0.72, 0, 0]">
            <Text3D
              text="TOWN HALL"
              font="https://raw.githubusercontent.com/Tresjs/assets/main/fonts/FiraCodeRegular.json"
              :size="0.48"
              :height="0.08"
            >
              <TresMeshStandardMaterial :color="'#f5deb3'" />
            </Text3D>
          </TresGroup>
          
          <TresGroup :position="[0.18, -0.78, 0]">
            <Text3D
              :text="'FOLLOWERS: ' + props.profile.followers"
              font="https://raw.githubusercontent.com/Tresjs/assets/main/fonts/FiraCodeRegular.json"
              :size="0.23"
              :height="0.04"
            >
              <TresMeshStandardMaterial color="#f5deb3" />
            </Text3D>
          </TresGroup>

          <TresGroup :position="[0.18, -1.3, 0]">
            <Text3D
              :text="'REPOS: ' + props.profile.public_repos"
              font="https://raw.githubusercontent.com/Tresjs/assets/main/fonts/FiraCodeRegular.json"
              :size="0.23"
              :height="0.04"
            >
              <TresMeshStandardMaterial color="#f5deb3" />
            </Text3D>
          </TresGroup>

          <TresGroup :position="[0.18, -1.82, 0]">
            <Text3D
              :text="'EST: ' + formatDate(props.profile.created_at)"
              font="https://raw.githubusercontent.com/Tresjs/assets/main/fonts/FiraCodeRegular.json"
              :size="0.23"
              :height="0.04"
            >
              <TresMeshStandardMaterial color="#f5deb3" />
            </Text3D>
          </TresGroup>
        </TresGroup>
      </Suspense>
    </TresGroup>

    <!-- Wooden Stairs -->
    <TresMesh :position="[0, 0.5, 6.2]" receive-shadow>
      <TresBoxGeometry :args="[4, 1.0, 1.8]" />
      <TresMeshStandardMaterial color="#5d4037" :roughness="0.8" />
    </TresMesh>
    <TresMesh :position="[0, 1.1, 5.6]" receive-shadow>
      <TresBoxGeometry :args="[4, 1.0, 0.8]" />
      <TresMeshStandardMaterial color="#5d4037" :roughness="0.8" />
    </TresMesh>
  </TresGroup>
</template>
