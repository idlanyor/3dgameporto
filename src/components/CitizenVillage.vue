<script setup lang="ts">
const homes = [
  { pos: [-42, 0, -2], body: '#5d4037', roof: '#3e2723', scale: 2.0 },
  { pos: [-54, 0, 8], body: '#6d4c41', roof: '#4e342e', scale: 1.8 },
  { pos: [-42, 0, 18], body: '#5d4037', roof: '#212121', scale: 1.9 },
  { pos: [-54, 0, 28], body: '#4e342e', roof: '#3e2723', scale: 1.75 },
  { pos: [40, 0, 6], body: '#6d4c41', roof: '#4e342e', scale: 1.85 },
  { pos: [52, 0, 16], body: '#5d4037', roof: '#212121', scale: 1.95 },
  { pos: [40, 0, 26], body: '#4e342e', roof: '#3e2723', scale: 1.8 },
  { pos: [52, 0, 36], body: '#6d4c41', roof: '#4e342e', scale: 2.1 },
]

const marketStalls = [
  { pos: [-31, 0, 5], color: '#f97316' },
  { pos: [-31, 0, 11], color: '#06b6d4' },
  { pos: [30, 0, 21], color: '#10b981' },
]

const yardProps = [
  { pos: [-48, 0, 2], color: '#84cc16' },
  { pos: [-48, 0, 22], color: '#65a30d' },
  { pos: [46, 0, 10], color: '#84cc16' },
  { pos: [46, 0, 30], color: '#65a30d' },
]

const clotheslines = [
  [-36, 0, 10],
  [36, 0, 18],
]

const waterTanks = [
  [-54, 0, -4],
  [54, 0, 38],
]
</script>

<template>
  <TresGroup>
    <TresGroup
      v-for="(home, index) in homes"
      :key="`home-${index}`"
      :position="home.pos"
      :scale="[home.scale, home.scale, home.scale]"
    >
      <!-- Stilts (Tiang Panggung) -->
      <TresGroup v-for="x in [-2.8, 0, 2.8]" :key="'stilt-x'+x">
        <TresMesh v-for="z in [-2.4, 2.4]" :key="'stilt-z'+z" :position="[x, 0.6, z]" cast-shadow>
          <TresCylinderGeometry :args="[0.15, 0.15, 1.2, 8]" />
          <TresMeshStandardMaterial color="#3e2723" :roughness="0.8" />
        </TresMesh>
      </TresGroup>

      <!-- Platform (Lantai panggung) -->
      <TresMesh :position="[0, 1.3, 0]" cast-shadow receive-shadow>
        <TresBoxGeometry :args="[6.6, 0.2, 5.6]" />
        <TresMeshStandardMaterial color="#4e342e" :roughness="0.8" />
      </TresMesh>

      <!-- Main Body -->
      <TresMesh :position="[0, 2.7, 0]" cast-shadow receive-shadow>
        <TresBoxGeometry :args="[6.0, 2.6, 5.0]" />
        <TresMeshStandardMaterial :color="home.body" :roughness="0.85" />
      </TresMesh>

      <!-- Traditional Roof (Joglo/Pyramid style) -->
      <TresMesh :position="[0, 4.8, 0]" cast-shadow :rotation="[0, Math.PI / 4, 0]">
        <TresConeGeometry :args="[5.4, 1.6, 4]" />
        <TresMeshStandardMaterial :color="home.roof" :roughness="0.9" />
      </TresMesh>
      <TresMesh :position="[0, 6.0, 0]" cast-shadow :rotation="[0, Math.PI / 4, 0]">
        <TresConeGeometry :args="[3.6, 1.2, 4]" />
        <TresMeshStandardMaterial :color="home.roof" :roughness="0.9" />
      </TresMesh>

      <!-- Front Veranda Fence -->
      <TresMesh :position="[0, 1.7, 2.7]" cast-shadow>
        <TresBoxGeometry :args="[6.4, 0.6, 0.1]" />
        <TresMeshStandardMaterial color="#3e2723" :roughness="0.8" />
      </TresMesh>

      <!-- Wooden Door -->
      <TresMesh :position="[0, 2.4, 2.52]" cast-shadow>
        <TresBoxGeometry :args="[1.2, 1.8, 0.15]" />
        <TresMeshStandardMaterial color="#212121" :roughness="0.8" />
      </TresMesh>

      <!-- Windows -->
      <TresMesh v-for="x in [-1.8, 1.8]" :key="'window'+x" :position="[x, 2.6, 2.55]" cast-shadow>
        <TresBoxGeometry :args="[1.0, 1.2, 0.12]" />
        <TresMeshStandardMaterial color="#1a1a1a" :roughness="0.6" />
      </TresMesh>

      <!-- Stairs -->
      <TresMesh :position="[0, 0.65, 3.1]" receive-shadow>
        <TresBoxGeometry :args="[1.6, 1.3, 1.2]" />
        <TresMeshStandardMaterial color="#4e342e" :roughness="0.8" />
      </TresMesh>
    </TresGroup>

    <TresGroup v-for="(stall, index) in marketStalls" :key="`stall-${index}`" :position="stall.pos">
      <TresMesh :position="[0, 0.75, 0]" cast-shadow>
        <TresBoxGeometry :args="[2.8, 1.5, 2.2]" />
        <TresMeshStandardMaterial color="#f8fafc" :roughness="0.76" />
      </TresMesh>
      <TresMesh :position="[0, 1.9, 0]" cast-shadow>
        <TresBoxGeometry :args="[3.2, 0.2, 2.6]" />
        <TresMeshStandardMaterial :color="stall.color" :roughness="0.45" />
      </TresMesh>
    </TresGroup>

    <TresGroup v-for="(yard, index) in yardProps" :key="`yard-${index}`" :position="yard.pos">
      <TresMesh :position="[0, 0.12, 0]" receive-shadow>
        <TresBoxGeometry :args="[5.8, 0.12, 3.2]" />
        <TresMeshStandardMaterial :color="yard.color" :roughness="0.98" />
      </TresMesh>
      <TresMesh v-for="x in [-1.6, 0, 1.6]" :key="x" :position="[x, 0.35, 0.5]" cast-shadow>
        <TresCylinderGeometry :args="[0.18, 0.18, 0.45, 8]" />
        <TresMeshStandardMaterial color="#65a30d" :roughness="0.94" />
      </TresMesh>
    </TresGroup>

    <TresGroup v-for="(line, index) in clotheslines" :key="`clothes-${index}`" :position="line">
      <TresMesh :position="[-1.1, 1.2, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.06, 0.06, 2.4, 8]" />
        <TresMeshStandardMaterial color="#57534e" :roughness="0.86" />
      </TresMesh>
      <TresMesh :position="[1.1, 1.2, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.06, 0.06, 2.4, 8]" />
        <TresMeshStandardMaterial color="#57534e" :roughness="0.86" />
      </TresMesh>
      <TresMesh :position="[0, 2.2, 0]" cast-shadow>
        <TresBoxGeometry :args="[2.2, 0.05, 0.05]" />
        <TresMeshStandardMaterial color="#a8a29e" :roughness="0.72" />
      </TresMesh>
      <TresMesh :position="[-0.6, 1.95, 0]" cast-shadow>
        <TresBoxGeometry :args="[0.35, 0.45, 0.02]" />
        <TresMeshStandardMaterial color="#f97316" :roughness="0.64" />
      </TresMesh>
      <TresMesh :position="[0, 1.95, 0]" cast-shadow>
        <TresBoxGeometry :args="[0.35, 0.45, 0.02]" />
        <TresMeshStandardMaterial color="#38bdf8" :roughness="0.64" />
      </TresMesh>
      <TresMesh :position="[0.6, 1.95, 0]" cast-shadow>
        <TresBoxGeometry :args="[0.35, 0.45, 0.02]" />
        <TresMeshStandardMaterial color="#f43f5e" :roughness="0.64" />
      </TresMesh>
    </TresGroup>

    <TresGroup v-for="(tank, index) in waterTanks" :key="`tank-${index}`" :position="tank">
      <TresMesh :position="[0, 0.75, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.8, 0.85, 1.5, 14]" />
        <TresMeshStandardMaterial color="#64748b" :roughness="0.48" :metalness="0.22" />
      </TresMesh>
    </TresGroup>
  </TresGroup>
</template>
