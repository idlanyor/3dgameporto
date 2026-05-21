<script setup lang="ts">
const mountainData: { pos: [number, number, number], scale: [number, number, number], rot: [number, number, number], color: string }[] = [
  // North mountains (Distant)
  { pos: [0, 0, -350], scale: [120, 150, 80], rot: [0, 0, 0], color: '#475569' },
  { pos: [-150, 0, -330], scale: [100, 100, 70], rot: [0, 0.5, 0], color: '#334155' },
  { pos: [150, 0, -330], scale: [100, 120, 70], rot: [0, -0.3, 0], color: '#64748b' },
  
  // South mountains (Distant)
  { pos: [0, 0, 350], scale: [130, 140, 90], rot: [0, 3.14, 0], color: '#475569' },
  { pos: [-180, 0, 320], scale: [90, 80, 60], rot: [0, 2.8, 0], color: '#334155' },
  { pos: [180, 0, 320], scale: [110, 110, 80], rot: [0, -2.8, 0], color: '#52637a' },
  
  // East/West (Distant)
  { pos: [-350, 0, 0], scale: [80, 120, 130], rot: [0, 1.57, 0], color: '#334155' },
  { pos: [350, 0, 50], scale: [90, 160, 110], rot: [0, -1.57, 0], color: '#64748b' },
]

const ridgeHuts = [
  [-188, 0, 142],
  [172, 0, 164],
  [-156, 0, -148],
]
</script>

<template>
  <TresGroup>
    <TresMesh 
      v-for="(mtn, i) in mountainData" 
      :key="i"
      :position="mtn.pos"
      :scale="mtn.scale"
      :rotation="mtn.rot"
      cast-shadow
      receive-shadow
    >
      <TresIcosahedronGeometry :args="[1, 1]" />
      <TresMeshStandardMaterial 
        :color="mtn.color" 
        :flat-shading="true"
        :roughness="0.9"
      />
      
      <!-- Snow cap for high mountains -->
      <TresMesh v-if="mtn.scale[1] > 90" :position="[0, 0.7, 0]" :scale="[0.6, 0.4, 0.6]">
         <TresIcosahedronGeometry :args="[1, 1]" />
         <TresMeshStandardMaterial color="#e2e8f0" :flat-shading="true" :roughness="0.82" />
      </TresMesh>

      <TresMesh :position="[0.18, 0.25, 0.25]" :scale="[0.12, 0.55, 0.12]" :rotation="[0.2, 0.4, -0.35]">
        <TresBoxGeometry :args="[1, 1, 1]" />
        <TresMeshStandardMaterial color="#94a3b8" :flat-shading="true" :roughness="0.9" />
      </TresMesh>
    </TresMesh>

    <TresGroup v-for="(hut, i) in ridgeHuts" :key="`hut-${i}`" :position="hut">
      <TresMesh :position="[0, 2, 0]" cast-shadow>
        <TresBoxGeometry :args="[8, 4, 7]" />
        <TresMeshStandardMaterial color="#8b5e34" :roughness="0.88" />
      </TresMesh>
      <TresMesh :position="[0, 5, 0]" cast-shadow>
        <TresConeGeometry :args="[6.5, 2.6, 4]" />
        <TresMeshStandardMaterial color="#7c2d12" :roughness="0.72" />
      </TresMesh>
    </TresGroup>
  </TresGroup>
</template>
