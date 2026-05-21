<script setup lang="ts">
import { ref, onMounted, shallowRef, watchEffect } from 'vue'
import { fetchContributions, type ContributionDay } from '../services/github'
import * as THREE from 'three'

const contributions = ref<ContributionDay[]>([])
const imRef = shallowRef<THREE.InstancedMesh>()

// Use pre-defined geometry and material to avoid TS null issues in :args
const boxGeo = new THREE.BoxGeometry(0.3, 0.1, 0.3)
const baseMat = new THREE.MeshStandardMaterial()

onMounted(async () => {
  contributions.value = await fetchContributions()
})

const getLevelColor = (level: number) => {
  switch (level) {
    case 1: return new THREE.Color('#0f766e')
    case 2: return new THREE.Color('#10b981')
    case 3: return new THREE.Color('#34d399')
    case 4: return new THREE.Color('#a7f3d0')
    default: return new THREE.Color('#1e293b')
  }
}

watchEffect(() => {
  if (imRef.value && contributions.value.length > 0) {
    const dummy = new THREE.Object3D()
    contributions.value.forEach((day, i) => {
      const week = Math.floor(i / 7)
      const dayOfWeek = i % 7
      
      const x = week * 0.4 - 10
      const z = dayOfWeek * 0.4 - 1.4
      const height = 0.1 + (day.level * 0.3)
      
      dummy.position.set(x, height / 2, z)
      dummy.scale.set(1, height / 0.1, 1)
      dummy.updateMatrix()
      
      imRef.value!.setMatrixAt(i, dummy.matrix)
      imRef.value!.setColorAt(i, getLevelColor(day.level))
    })
    imRef.value.instanceMatrix.needsUpdate = true
    if (imRef.value.instanceColor) imRef.value.instanceColor.needsUpdate = true
  }
})
</script>

<template>
  <TresGroup :position="[-24, 0, -30]">
    <TresMesh :position="[0.5, 0.08, 0]" receive-shadow>
      <TresBoxGeometry :args="[23, 0.16, 4.8]" />
      <TresMeshStandardMaterial color="#0f172a" :roughness="0.6" />
    </TresMesh>

    <TresMesh :position="[0.5, 0.2, 0]" receive-shadow>
      <TresBoxGeometry :args="[22.2, 0.08, 4]" />
      <TresMeshStandardMaterial color="#162033" :roughness="0.55" />
    </TresMesh>

    <TresMesh :position="[0.5, 0.36, -2.25]">
      <TresBoxGeometry :args="[22.5, 0.12, 0.16]" />
      <TresMeshStandardMaterial color="#22d3ee" :emissive="'#22d3ee'" :emissiveIntensity="0.8" />
    </TresMesh>

    <TresInstancedMesh 
      v-if="contributions.length > 0"
      ref="imRef" 
      :args="[boxGeo, baseMat, contributions.length]"
      cast-shadow
    >
    </TresInstancedMesh>
  </TresGroup>
</template>
