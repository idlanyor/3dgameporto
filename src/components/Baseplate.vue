<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import { useLoop } from '@tresjs/core'
import * as THREE from 'three'

defineProps<{
  isNight?: boolean
}>()

const pathSegments: { pos: [number, number, number], size: [number, number, number] }[] = [
  { pos: [0, 0.04, 12], size: [12, 0.08, 120] },
  { pos: [0, 0.05, -14], size: [42, 0.1, 20] },
  { pos: [0, 0.06, 22], size: [52, 0.09, 10] },
  { pos: [-44, 0.06, 12], size: [20, 0.09, 42] },
  { pos: [44, 0.06, 22], size: [20, 0.09, 48] },
  { pos: [0, 0.05, 48], size: [62, 0.09, 12] },
  { pos: [-86, 0.05, 68], size: [104, 0.08, 10] },
  { pos: [-118, 0.05, -72], size: [18, 0.08, 42] },
  { pos: [84, 0.05, 112], size: [54, 0.08, 10] },
  { pos: [94, 0.05, -84], size: [20, 0.08, 34] }
]

const plazaTiles = Array.from({ length: 7 }, (_, i) => ({
  pos: [(i - 3) * 5, 0.11, -4] as [number, number, number],
  color: i % 2 === 0 ? '#d7dee8' : '#b9c4d1'
}))

const lampPosts: [number, number, number][] = [
  [-8, 0, -4],
  [8, 0, -4],
  [-8, 0, 18],
  [8, 0, 18],
  [-8, 0, 42],
  [8, 0, 42],
  [-44, 0, 0],
  [-44, 0, 24],
  [44, 0, 10],
  [44, 0, 34]
]

const laneMarks = Array.from({ length: 11 }, (_, i) => ({
  pos: [0, 0.12, -36 + i * 12] as [number, number, number],
  size: [0.65, 0.02, 4.5] as [number, number, number]
}))

const crosswalkMarks = Array.from({ length: 7 }, (_, i) => ({
  pos: [-7.2 + i * 2.4, 0.13, 22] as [number, number, number]
}))

const riversideRails = Array.from({ length: 18 }, (_, i) => ({
  z: -74 + i * 9
}))

const parkBenches = [
  [-15, 0, -6],
  [15, 0, -6],
  [-13, 0, 14],
  [13, 0, 14],
  [-18, 0, 44],
  [18, 0, 44],
]

const streetTrees = [
  [-20, 0, 4], [-20, 0, 22], [-20, 0, 40],
  [20, 0, 4], [20, 0, 22], [20, 0, 40],
  [-54, 0, -2], [-54, 0, 16], [54, 0, 8], [54, 0, 28],
]

const outskirtsLamps = [
  [-86, 0, 68],
  [-118, 0, -84],
  [-118, 0, -58],
  [84, 0, 112],
  [106, 0, 112],
  [94, 0, -84],
]

const perimeterTrees = [
  [-150, 0, 18], [-146, 0, 112], [-82, 0, 118],
  [74, 0, 132], [146, 0, 88], [128, 0, -26],
  [112, 0, -112], [-92, 0, -118], [-142, 0, -88],
]

const driftwoodRefs = Array.from({ length: 5 }, () => shallowRef<THREE.Group>())
const driftwoodState = [
  { x: 24, z: -68, speed: 3.8, phase: 0.1, rot: 0.35 },
  { x: 28, z: -24, speed: 4.9, phase: 0.9, rot: -0.24 },
  { x: 22, z: 14, speed: 4.2, phase: 1.6, rot: 0.5 },
  { x: 30, z: 56, speed: 3.4, phase: 2.3, rot: -0.44 },
  { x: 25, z: 96, speed: 5.2, phase: 0.6, rot: 0.12 },
]

const foamStrips = Array.from({ length: 6 }, (_, i) => ({
  pos: [26 + (i % 2 === 0 ? -5.1 : 5.1), 0.05, -60 + i * 26] as [number, number, number],
  rot: i % 2 === 0 ? 0.12 : -0.08,
}))

const { onBeforeRender } = useLoop()

onBeforeRender(({ elapsed }) => {
  driftwoodRefs.forEach((groupRef, index) => {
    const group = groupRef.value
    const state = driftwoodState[index]
    if (!group || !state) return

    let z = state.z + elapsed * state.speed
    if (z > 106) z = -82 + ((z - 106) % 188)

    group.position.set(
      state.x + Math.sin(elapsed * 0.55 + state.phase) * 1.8,
      0.16 + Math.sin(elapsed * 1.8 + state.phase) * 0.08,
      z,
    )
    group.rotation.set(
      Math.sin(elapsed * 1.6 + state.phase) * 0.06,
      state.rot + Math.sin(elapsed * 0.8 + state.phase) * 0.22,
      Math.cos(elapsed * 1.3 + state.phase) * 0.05,
    )
  })
})
</script>

<template>
  <TresGroup>
    <!-- Terrain layers -->
    <TresMesh :position="[0, -0.5, 0]" receive-shadow>
      <TresBoxGeometry :args="[600, 1, 600]" />
      <TresMeshStandardMaterial color="#486b24" :roughness="0.92" />
    </TresMesh>
    
    <TresMesh :position="[0, -0.55, 0]" receive-shadow>
      <TresBoxGeometry :args="[2000, 0.9, 2000]" />
      <TresMeshStandardMaterial color="#2f4f23" :roughness="1" />
    </TresMesh>

    <!-- Civic plaza and road network -->
    <TresMesh
      v-for="segment in pathSegments"
      :key="`${segment.pos[0]}-${segment.pos[2]}`"
      :position="segment.pos"
      receive-shadow
    >
      <TresBoxGeometry :args="segment.size" />
      <TresMeshStandardMaterial color="#aeb8c5" :roughness="0.78" />
    </TresMesh>

    <TresMesh v-for="tile in plazaTiles" :key="tile.pos[0]" :position="tile.pos" receive-shadow>
      <TresBoxGeometry :args="[4.5, 0.08, 16]" />
      <TresMeshStandardMaterial :color="tile.color" :roughness="0.72" />
    </TresMesh>

    <TresMesh :position="[0, 0.13, -14]" receive-shadow>
      <TresCylinderGeometry :args="[13.5, 13.5, 0.1, 48]" />
      <TresMeshStandardMaterial color="#cbd5e1" :roughness="0.68" />
    </TresMesh>

    <TresMesh :position="[0, 0.2, -14]" receive-shadow>
      <TresTorusGeometry :args="[13.7, 0.12, 8, 72]" />
      <TresMeshStandardMaterial color="#22d3ee" :emissive="'#0e7490'" :emissiveIntensity="0.25" />
    </TresMesh>

    <!-- River -->
    <TresMesh :position="[26, -0.05, 8]" receive-shadow>
      <TresBoxGeometry :args="[18, 0.2, 180]" />
      <TresMeshStandardMaterial color="#38bdf8" :transparent="true" :opacity="0.86" :emissive="'#0ea5e9'" :emissiveIntensity="0.3" :roughness="0.18" :metalness="0.1" />
    </TresMesh>
    <TresMesh :position="[26, 0.02, 8]" receive-shadow>
      <TresBoxGeometry :args="[20.5, 0.08, 180]" />
      <TresMeshStandardMaterial color="#0f766e" :roughness="0.95" />
    </TresMesh>

    <TresMesh :position="[26, 0.14, 38]" receive-shadow>
      <TresCylinderGeometry :args="[4.8, 6.2, 0.16, 24]" />
      <TresMeshStandardMaterial color="#65a30d" :roughness="0.96" />
    </TresMesh>

    <TresMesh v-for="(foam, i) in foamStrips" :key="`foam-${i}`" :position="foam.pos" :rotation="[0, foam.rot, 0]" receive-shadow>
      <TresBoxGeometry :args="[1.1, 0.02, 14]" />
      <TresMeshStandardMaterial color="#dbeafe" :transparent="true" :opacity="0.42" />
    </TresMesh>

    <TresGroup v-for="(_, i) in driftwoodRefs" :key="`driftwood-${i}`" :ref="(el: any) => driftwoodRefs[i].value = el">
      <TresMesh cast-shadow>
        <TresBoxGeometry :args="[2.8, 0.28, 0.7]" />
        <TresMeshStandardMaterial color="#7c5a3a" :roughness="0.9" />
      </TresMesh>
      <TresMesh :position="[0.2, 0.12, 0]" cast-shadow>
        <TresBoxGeometry :args="[1.2, 0.18, 0.92]" />
        <TresMeshStandardMaterial color="#8b6a46" :roughness="0.88" />
      </TresMesh>
    </TresGroup>

    <!-- Small bridges -->
    <TresMesh v-for="z in [-12, 18, 48]" :key="`bridge-${z}`" :position="[26, 0.22, z]" receive-shadow>
      <TresBoxGeometry :args="[20, 0.24, 4.4]" />
      <TresMeshStandardMaterial color="#64748b" :roughness="0.66" />
    </TresMesh>

    <!-- Sidewalks -->
    <TresMesh :position="[-7.25, 0.1, 12]" receive-shadow>
      <TresBoxGeometry :args="[1.3, 0.08, 120]" />
      <TresMeshStandardMaterial color="#dbe4ee" :roughness="0.82" />
    </TresMesh>
    <TresMesh :position="[7.25, 0.1, 12]" receive-shadow>
      <TresBoxGeometry :args="[1.3, 0.08, 120]" />
      <TresMeshStandardMaterial color="#dbe4ee" :roughness="0.82" />
    </TresMesh>

    <!-- Road lane marks -->
    <TresMesh v-for="(mark, i) in laneMarks" :key="`lane-${i}`" :position="mark.pos" receive-shadow>
      <TresBoxGeometry :args="mark.size" />
      <TresMeshStandardMaterial color="#f8fafc" :roughness="0.56" />
    </TresMesh>

    <!-- Zebra crossing -->
    <TresMesh v-for="(mark, i) in crosswalkMarks" :key="`cross-${i}`" :position="mark.pos" receive-shadow>
      <TresBoxGeometry :args="[1.2, 0.02, 3.2]" />
      <TresMeshStandardMaterial color="#f8fafc" :roughness="0.56" />
    </TresMesh>

    <!-- River rails -->
    <TresGroup v-for="(rail, i) in riversideRails" :key="`rail-left-${i}`" :position="[16.5, 0, rail.z]">
      <TresMesh :position="[0, 0.6, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.06, 0.06, 1.2, 8]" />
        <TresMeshStandardMaterial color="#475569" :metalness="0.22" :roughness="0.52" />
      </TresMesh>
      <TresMesh :position="[0, 1.05, 0]" cast-shadow>
        <TresBoxGeometry :args="[0.12, 0.08, 1.8]" />
        <TresMeshStandardMaterial color="#64748b" :metalness="0.18" :roughness="0.48" />
      </TresMesh>
    </TresGroup>
    <TresGroup v-for="(rail, i) in riversideRails" :key="`rail-right-${i}`" :position="[35.5, 0, rail.z]">
      <TresMesh :position="[0, 0.6, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.06, 0.06, 1.2, 8]" />
        <TresMeshStandardMaterial color="#475569" :metalness="0.22" :roughness="0.52" />
      </TresMesh>
      <TresMesh :position="[0, 1.05, 0]" cast-shadow>
        <TresBoxGeometry :args="[0.12, 0.08, 1.8]" />
        <TresMeshStandardMaterial color="#64748b" :metalness="0.18" :roughness="0.48" />
      </TresMesh>
    </TresGroup>

    <!-- Subtle build grid around the repo district -->
    <TresGridHelper :args="[58, 24, '#94a3b8', '#55733b']" :position="[0, 0.16, 34]" />

    <!-- Park benches -->
    <TresGroup v-for="(bench, i) in parkBenches" :key="`bench-${i}`" :position="bench">
      <TresMesh :position="[0, 0.5, 0]" cast-shadow>
        <TresBoxGeometry :args="[2.2, 0.18, 0.5]" />
        <TresMeshStandardMaterial color="#7c2d12" :roughness="0.68" />
      </TresMesh>
      <TresMesh :position="[0, 0.95, -0.22]" cast-shadow>
        <TresBoxGeometry :args="[2.2, 0.7, 0.18]" />
        <TresMeshStandardMaterial color="#92400e" :roughness="0.68" />
      </TresMesh>
    </TresGroup>

    <!-- Street trees -->
    <TresGroup v-for="(tree, i) in streetTrees" :key="`street-tree-${i}`" :position="tree">
      <TresMesh :position="[0, 0.8, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.18, 0.24, 1.6, 8]" />
        <TresMeshStandardMaterial color="#7c4a24" :roughness="0.9" />
      </TresMesh>
      <TresMesh :position="[0, 2.1, 0]" cast-shadow>
        <TresSphereGeometry :args="[1.15, 12, 12]" />
        <TresMeshStandardMaterial color="#3f7c39" :roughness="0.94" />
      </TresMesh>
    </TresGroup>

    <TresGroup v-for="(post, i) in outskirtsLamps" :key="`outer-lamp-${i}`" :position="post">
      <TresMesh :position="[0, 1.45, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.07, 0.11, 2.9, 10]" />
        <TresMeshStandardMaterial color="#475569" :metalness="0.28" :roughness="0.48" />
      </TresMesh>
      <TresMesh :position="[0, 3, 0]" cast-shadow>
        <TresSphereGeometry :args="[0.24, 14, 14]" />
        <TresMeshStandardMaterial color="#fef3c7" :emissive="isNight ? '#fbbf24' : '#fef3c7'" :emissiveIntensity="isNight ? 1.2 : 0.1" />
      </TresMesh>
    </TresGroup>

    <TresGroup v-for="(tree, i) in perimeterTrees" :key="`perimeter-tree-${i}`" :position="tree">
      <TresMesh :position="[0, 1.1, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.22, 0.3, 2.2, 8]" />
        <TresMeshStandardMaterial color="#7c4a24" :roughness="0.9" />
      </TresMesh>
      <TresMesh :position="[0, 2.9, 0]" cast-shadow>
        <TresSphereGeometry :args="[1.5, 12, 12]" />
        <TresMeshStandardMaterial color="#3f7c39" :roughness="0.94" />
      </TresMesh>
    </TresGroup>

    <TresGroup v-for="(post, i) in lampPosts" :key="`lamp-${i}`" :position="post">
      <TresMesh :position="[0, 1.6, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.08, 0.12, 3.2, 10]" />
        <TresMeshStandardMaterial color="#334155" :metalness="0.35" :roughness="0.45" />
      </TresMesh>
      <TresMesh :position="[0, 3.32, 0]" cast-shadow>
        <TresSphereGeometry :args="[0.28, 16, 16]" />
        <TresMeshStandardMaterial
          color="#fef3c7"
          :emissive="isNight ? '#fbbf24' : '#fef3c7'"
          :emissiveIntensity="isNight ? 1.5 : 0.15"
          :roughness="0.22"
        />
      </TresMesh>
      <TresPointLight v-if="isNight" :position="[0, 3.2, 0]" color="#fbbf24" :intensity="0.85" :distance="10" :decay="2" />
    </TresGroup>
  </TresGroup>
</template>
