<script setup lang="ts">
interface TreeData {
  pos: [number, number, number]
  type: 'oak' | 'pine'
  scale: number
}

// Function to generate more trees for the larger map
const generateTrees = (count: number): TreeData[] => {
  const trees: TreeData[] = []
  const types: ('oak' | 'pine')[] = ['oak', 'pine']
  
  for (let i = 0; i < count; i++) {
    const x = (Math.random() - 0.5) * 500
    const z = (Math.random() - 0.5) * 500
    
    // Keep the civic center, villages, and river corridor clear
    if (Math.abs(x) < 70 && z > -40 && z < 72) continue
    if (x > 12 && x < 40 && z > -86 && z < 94) continue
    if (x > -66 && x < -28 && z > -20 && z < 50) continue
    if (x > 30 && x < 66 && z > -8 && z < 56) continue
    
    trees.push({
      pos: [x, 0, z],
      type: types[Math.floor(Math.random() * types.length)],
      scale: 1 + Math.random() * 1.5
    })
  }
  return trees
}

const treePositions: TreeData[] = [
  // Manual clusters near the center
  { pos: [-18, 0, -24], type: 'oak', scale: 1.25 },
  { pos: [16, 0, -28], type: 'pine', scale: 1.8 },
  { pos: [28, 0, 18], type: 'oak', scale: 1.4 },
  { pos: [-30, 0, 22], type: 'pine', scale: 1.35 },
  ...generateTrees(60) // Add many more random trees
]
</script>

<template>
  <TresGroup>
    <TresGroup v-for="(tree, i) in treePositions" :key="i" :position="tree.pos" :scale="[tree.scale, tree.scale, tree.scale]">
      <!-- Trunk -->
      <TresMesh :position="[0, 1, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.18, 0.34, 2.05, 8]" />
        <TresMeshStandardMaterial color="#6b3f1d" :roughness="0.86" />
      </TresMesh>
      
      <!-- Foliage: Oak Style -->
      <TresMesh v-if="tree.type === 'oak'" :position="[0, 2.5, 0]" cast-shadow>
        <TresIcosahedronGeometry :args="[1.2, 1]" />
        <TresMeshStandardMaterial color="#386641" :flat-shading="true" :roughness="0.9" />
      </TresMesh>
      <TresMesh v-if="tree.type === 'oak'" :position="[0.45, 2.15, -0.25]" cast-shadow>
        <TresIcosahedronGeometry :args="[0.75, 1]" />
        <TresMeshStandardMaterial color="#4f772d" :flat-shading="true" :roughness="0.9" />
      </TresMesh>
      
      <!-- Foliage: Pine Style -->
      <TresGroup v-if="tree.type === 'pine'" :position="[0, 1.5, 0]">
        <TresMesh :position="[0, 0.8, 0]" cast-shadow>
          <TresConeGeometry :args="[1.08, 1.55, 8]" />
          <TresMeshStandardMaterial color="#24512d" :flat-shading="true" :roughness="0.88" />
        </TresMesh>
        <TresMesh :position="[0, 1.8, 0]" cast-shadow>
          <TresConeGeometry :args="[0.8, 1.2, 8]" />
          <TresMeshStandardMaterial color="#1f6f3d" :flat-shading="true" :roughness="0.88" />
        </TresMesh>
        <TresMesh :position="[0, 2.6, 0]" cast-shadow>
          <TresConeGeometry :args="[0.6, 1.0, 8]" />
          <TresMeshStandardMaterial color="#2d8a4d" :flat-shading="true" :roughness="0.88" />
        </TresMesh>
      </TresGroup>
    </TresGroup>
  </TresGroup>
</template>
