<script setup lang="ts">
const farmPlots = [
  { pos: [-108, 0, 58], color: '#84cc16' },
  { pos: [-132, 0, 58], color: '#65a30d' },
  { pos: [-108, 0, 82], color: '#a3e635' },
  { pos: [-132, 0, 82], color: '#4d7c0f' },
]

const silos = [
  [-94, 0, 68],
  [-94, 0, 82],
]

const warehouses = [
  { pos: [-118, 0, -72], body: '#cbd5e1', roof: '#475569', size: [18, 7, 14] },
  { pos: [94, 0, -84], body: '#d6d3d1', roof: '#78716c', size: [16, 6, 12] },
]

const cabins = [
  [96, 0, 96],
  [114, 0, 106],
  [130, 0, 94],
]

const tents = [
  [72, 0, 118],
  [82, 0, 126],
]

const powerPoles = [
  [-76, 0, -58],
  [-48, 0, -30],
  [58, 0, -56],
  [88, 0, -78],
]

const hayBales = [
  [-120, 0, 42],
  [-126, 0, 46],
  [-114, 0, 94],
]

const dockPosts = [
  [64, 0, 102],
  [68, 0, 102],
  [72, 0, 102],
  [76, 0, 102],
]

const miniStation = [-78, 0, -26] as [number, number, number]
const workshop = [-58, 0, -12] as [number, number, number]
const waterTower = [126, 0, -66] as [number, number, number]
const ballField = [118, 0, 44] as [number, number, number]
const fenceRuns = [
  { pos: [-144, 0, 70], size: [0.18, 1.1, 56] as [number, number, number] },
  { pos: [-96, 0, 70], size: [0.18, 1.1, 56] as [number, number, number] },
  { pos: [-120, 0, 42], size: [48, 1.1, 0.18] as [number, number, number] },
  { pos: [-120, 0, 98], size: [48, 1.1, 0.18] as [number, number, number] },
]
</script>

<template>
  <TresGroup>
    <!-- Western farms -->
    <TresMesh v-for="(plot, index) in farmPlots" :key="`farm-${index}`" :position="plot.pos" receive-shadow>
      <TresBoxGeometry :args="[20, 0.14, 20]" />
      <TresMeshStandardMaterial :color="plot.color" :roughness="0.96" />
    </TresMesh>

    <TresMesh v-for="x in [-140, -124, -108, -92]" :key="`furrow-v-${x}`" :position="[x, 0.18, 70]" receive-shadow>
      <TresBoxGeometry :args="[0.18, 0.04, 48]" />
      <TresMeshStandardMaterial color="#713f12" :roughness="0.94" />
    </TresMesh>
    <TresMesh v-for="z in [46, 58, 70, 82, 94]" :key="`furrow-h-${z}`" :position="[-120, 0.18, z]" receive-shadow>
      <TresBoxGeometry :args="[52, 0.04, 0.18]" />
      <TresMeshStandardMaterial color="#713f12" :roughness="0.94" />
    </TresMesh>

    <TresGroup v-for="(silo, index) in silos" :key="`silo-${index}`" :position="silo">
      <TresMesh :position="[0, 5, 0]" cast-shadow>
        <TresCylinderGeometry :args="[3.2, 3.5, 10, 18]" />
        <TresMeshStandardMaterial color="#cbd5e1" :metalness="0.18" :roughness="0.54" />
      </TresMesh>
      <TresMesh :position="[0, 10.8, 0]" cast-shadow>
        <TresConeGeometry :args="[3.4, 2.6, 18]" />
        <TresMeshStandardMaterial color="#94a3b8" :roughness="0.46" />
      </TresMesh>
    </TresGroup>

    <TresGroup v-for="(bale, index) in hayBales" :key="`hay-${index}`" :position="bale">
      <TresMesh :position="[0, 0.9, 0]" cast-shadow>
        <TresCylinderGeometry :args="[1.4, 1.4, 1.8, 16]" :rotation="[Math.PI / 2, 0, 0]" />
        <TresMeshStandardMaterial color="#eab308" :roughness="0.88" />
      </TresMesh>
    </TresGroup>

    <TresMesh v-for="(fence, index) in fenceRuns" :key="`fence-${index}`" :position="[fence.pos[0], 0.55, fence.pos[2]]" cast-shadow>
      <TresBoxGeometry :args="fence.size" />
      <TresMeshStandardMaterial color="#8b5e34" :roughness="0.84" />
    </TresMesh>

    <!-- Warehouses -->
    <TresGroup v-for="(warehouse, index) in warehouses" :key="`warehouse-${index}`" :position="warehouse.pos">
      <TresMesh :position="[0, warehouse.size[1] / 2, 0]" cast-shadow receive-shadow>
        <TresBoxGeometry :args="warehouse.size" />
        <TresMeshStandardMaterial :color="warehouse.body" :roughness="0.72" />
      </TresMesh>
      <TresMesh :position="[0, warehouse.size[1] + 2, 0]" cast-shadow>
        <TresConeGeometry :args="[warehouse.size[0] * 0.62, 4, 4]" />
        <TresMeshStandardMaterial :color="warehouse.roof" :roughness="0.52" />
      </TresMesh>
      <TresMesh :position="[0, 2.4, warehouse.size[2] / 2 + 0.1]" cast-shadow>
        <TresBoxGeometry :args="[4.6, 4.2, 0.2]" />
        <TresMeshStandardMaterial color="#64748b" :metalness="0.2" :roughness="0.46" />
      </TresMesh>
    </TresGroup>

    <!-- Mini fuel station -->
    <TresGroup :position="miniStation">
      <TresMesh :position="[0, 0.08, 0]" receive-shadow>
        <TresBoxGeometry :args="[18, 0.14, 10]" />
        <TresMeshStandardMaterial color="#d6d3d1" :roughness="0.92" />
      </TresMesh>
      <TresMesh :position="[0, 4.6, 0]" cast-shadow>
        <TresBoxGeometry :args="[14, 0.5, 8]" />
        <TresMeshStandardMaterial color="#ef4444" :roughness="0.42" />
      </TresMesh>
      <TresMesh :position="[-4.2, 2.1, 0]" cast-shadow>
        <TresBoxGeometry :args="[1.1, 4.2, 1.1]" />
        <TresMeshStandardMaterial color="#e5e7eb" :roughness="0.58" />
      </TresMesh>
      <TresMesh :position="[4.2, 2.1, 0]" cast-shadow>
        <TresBoxGeometry :args="[1.1, 4.2, 1.1]" />
        <TresMeshStandardMaterial color="#e5e7eb" :roughness="0.58" />
      </TresMesh>
      <TresMesh :position="[-1.8, 1.1, 1.5]" cast-shadow>
        <TresBoxGeometry :args="[1.4, 2.2, 1.1]" />
        <TresMeshStandardMaterial color="#f8fafc" :roughness="0.48" />
      </TresMesh>
      <TresMesh :position="[1.8, 1.1, 1.5]" cast-shadow>
        <TresBoxGeometry :args="[1.4, 2.2, 1.1]" />
        <TresMeshStandardMaterial color="#f8fafc" :roughness="0.48" />
      </TresMesh>
    </TresGroup>

    <!-- Workshop -->
    <TresGroup :position="workshop">
      <TresMesh :position="[0, 2.2, 0]" cast-shadow>
        <TresBoxGeometry :args="[11, 4.4, 8.5]" />
        <TresMeshStandardMaterial color="#a8a29e" :roughness="0.82" />
      </TresMesh>
      <TresMesh :position="[0, 5.2, 0]" cast-shadow>
        <TresConeGeometry :args="[7.8, 2.4, 4]" />
        <TresMeshStandardMaterial color="#44403c" :roughness="0.64" />
      </TresMesh>
      <TresMesh :position="[-2.8, 1.6, 4.35]" cast-shadow>
        <TresBoxGeometry :args="[2.3, 3.2, 0.16]" />
        <TresMeshStandardMaterial color="#1f2937" :roughness="0.48" />
      </TresMesh>
      <TresMesh :position="[2.2, 0.8, -5.2]" cast-shadow>
        <TresCylinderGeometry :args="[1.1, 1.1, 1.2, 14]" />
        <TresMeshStandardMaterial color="#111827" :roughness="0.72" />
      </TresMesh>
      <TresMesh :position="[4.2, 0.65, -5.2]" cast-shadow>
        <TresCylinderGeometry :args="[0.9, 0.9, 0.9, 14]" />
        <TresMeshStandardMaterial color="#1e293b" :roughness="0.72" />
      </TresMesh>
    </TresGroup>

    <!-- Riverside outskirts -->
    <TresMesh :position="[84, 0.08, 112]" receive-shadow>
      <TresBoxGeometry :args="[42, 0.12, 18]" />
      <TresMeshStandardMaterial color="#d6d3d1" :roughness="0.92" />
    </TresMesh>

    <TresGroup v-for="(cabin, index) in cabins" :key="`cabin-${index}`" :position="cabin">
      <TresMesh :position="[0, 1.9, 0]" cast-shadow>
        <TresBoxGeometry :args="[7, 3.8, 6]" />
        <TresMeshStandardMaterial color="#a16207" :roughness="0.84" />
      </TresMesh>
      <TresMesh :position="[0, 4.65, 0]" cast-shadow>
        <TresConeGeometry :args="[5.8, 2.8, 4]" />
        <TresMeshStandardMaterial color="#7c2d12" :roughness="0.68" />
      </TresMesh>
    </TresGroup>

    <TresGroup v-for="(tent, index) in tents" :key="`tent-${index}`" :position="tent">
      <TresMesh :position="[0, 1.2, 0]" cast-shadow :rotation="[0, Math.PI / 4, 0]">
        <TresConeGeometry :args="[3.2, 2.4, 4]" />
        <TresMeshStandardMaterial :color="index % 2 === 0 ? '#0ea5e9' : '#f97316'" :roughness="0.72" />
      </TresMesh>
    </TresGroup>

    <TresMesh :position="[70, 0.18, 102]" receive-shadow>
      <TresBoxGeometry :args="[18, 0.18, 4.5]" />
      <TresMeshStandardMaterial color="#8b5e34" :roughness="0.82" />
    </TresMesh>
    <TresGroup v-for="(post, index) in dockPosts" :key="`dock-${index}`" :position="post">
      <TresMesh :position="[0, 0.8, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.18, 0.24, 1.6, 10]" />
        <TresMeshStandardMaterial color="#6b4f2a" :roughness="0.86" />
      </TresMesh>
    </TresGroup>

    <!-- Village ball field -->
    <TresGroup :position="ballField">
      <TresMesh :position="[0, 0.08, 0]" receive-shadow>
        <TresBoxGeometry :args="[26, 0.14, 16]" />
        <TresMeshStandardMaterial color="#4d7c0f" :roughness="0.98" />
      </TresMesh>
      <TresMesh :position="[0, 0.14, 0]" receive-shadow>
        <TresBoxGeometry :args="[0.24, 0.02, 16]" />
        <TresMeshStandardMaterial color="#f8fafc" :roughness="0.48" />
      </TresMesh>
      <TresMesh v-for="x in [-12, 12]" :key="`goal-${x}`" :position="[x, 1.1, 0]" cast-shadow>
        <TresBoxGeometry :args="[0.18, 2.2, 4.6]" />
        <TresMeshStandardMaterial color="#e5e7eb" :roughness="0.4" />
      </TresMesh>
    </TresGroup>

    <!-- Water tower -->
    <TresGroup :position="waterTower">
      <TresMesh :position="[0, 7, 0]" cast-shadow>
        <TresCylinderGeometry :args="[3.8, 4.2, 6.4, 18]" />
        <TresMeshStandardMaterial color="#94a3b8" :metalness="0.24" :roughness="0.46" />
      </TresMesh>
      <TresMesh v-for="x in [-2.2, 2.2]" :key="`leg-a-${x}`" :position="[x, 3.1, -2.2]" cast-shadow :rotation="[0.08, 0, 0.08 * Math.sign(x)]">
        <TresCylinderGeometry :args="[0.18, 0.24, 6.2, 8]" />
        <TresMeshStandardMaterial color="#64748b" :roughness="0.62" />
      </TresMesh>
      <TresMesh v-for="x in [-2.2, 2.2]" :key="`leg-b-${x}`" :position="[x, 3.1, 2.2]" cast-shadow :rotation="[-0.08, 0, 0.08 * Math.sign(x)]">
        <TresCylinderGeometry :args="[0.18, 0.24, 6.2, 8]" />
        <TresMeshStandardMaterial color="#64748b" :roughness="0.62" />
      </TresMesh>
    </TresGroup>

    <!-- Utility poles -->
    <TresGroup v-for="(pole, index) in powerPoles" :key="`pole-${index}`" :position="pole">
      <TresMesh :position="[0, 4.4, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.18, 0.24, 8.8, 10]" />
        <TresMeshStandardMaterial color="#7c5a3a" :roughness="0.88" />
      </TresMesh>
      <TresMesh :position="[0, 8.6, 0]" cast-shadow>
        <TresBoxGeometry :args="[3.2, 0.14, 0.18]" />
        <TresMeshStandardMaterial color="#78716c" :roughness="0.74" />
      </TresMesh>
    </TresGroup>
  </TresGroup>
</template>
