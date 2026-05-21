<script setup lang="ts">
import { computed } from 'vue'
import FanNPC from './FanNPC.vue'
import * as THREE from 'three'

const props = defineProps<{
  followers: number
  avatarPos: THREE.Vector3
}>()

const poiTargets: [number, number, number][] = [
  [0, 0, -14],
  [-24, 0, -14],
  [0, 0, 12],
  [0, 0, 24],
  [0, 0, 36],
  [0, 0, 48],
  [26, 0, -12],
  [26, 0, 18],
  [26, 0, 48],
  [-42, 0, 8],
  [-52, 0, 24],
  [40, 0, 18],
  [52, 0, 34],
  [-31, 0, 8],
  [30, 0, 21],
]

const crowdPositions = Array.from({ length: 30 }, () => new THREE.Vector3(9999, 0, 9999))

const laneWaypoints: [number, number, number][][] = [
  [[-44, 0, -2], [-44, 0, 14], [-44, 0, 28]],
  [[44, 0, 6], [44, 0, 22], [44, 0, 38]],
  [[-6, 0, -4], [0, 0, 18], [0, 0, 36], [0, 0, 48]],
]

const npcList = computed(() => {
  const count = Math.min(props.followers, 30) // Up to 30 NPCs for larger map
  const colors = ['#22d3ee', '#34d399', '#fbbf24', '#fb7185', '#a78bfa', '#f472b6']
  
  return Array.from({ length: count }, (_, i) => {
    const inVillageWest = i % 3 === 0
    const inVillageEast = i % 3 === 1

    const x = inVillageWest
      ? -56 + Math.random() * 22
      : inVillageEast
        ? 34 + Math.random() * 22
        : -10 + Math.random() * 20

    const z = inVillageWest
      ? -4 + Math.random() * 40
      : inVillageEast
        ? 0 + Math.random() * 44
        : 2 + Math.random() * 44

    return {
      id: i,
      color: colors[i % colors.length],
      position: [x, 0, z] as [number, number, number],
      lanePath: laneWaypoints[i % laneWaypoints.length],
      clusterSlot: [
        ((i % 4) - 1.5) * 1.2,
        0,
        (Math.floor(i / 4) % 3 - 1) * 1.1,
      ] as [number, number, number],
    }
  })
})
</script>

<template>
  <TresGroup>
    <FanNPC 
      v-for="npc in npcList" 
      :key="npc.id" 
      :initial-position="npc.position"
      :color="npc.color"
      :poi-targets="poiTargets"
      :avatar-pos="props.avatarPos"
      :crowd-positions="crowdPositions"
      :npc-index="npc.id"
      :lane-path="npc.lanePath"
      :cluster-slot="npc.clusterSlot"
    />
  </TresGroup>
</template>
