<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useLoop } from '@tresjs/core'
import * as THREE from 'three'

const props = defineProps<{
  avatarPos: THREE.Vector3
}>()

const count = 20000 // Menambah jumlah rumput untuk area yang lebih luas
const instancedMeshRef = ref<THREE.InstancedMesh>()

const positionsArray = new Float32Array([
  -0.1, -0.5, 0,  0.1, -0.5, 0,  0.1, 0.5, 0,  -0.1, 0.5, 0,
  0, -0.5, -0.1,  0, -0.5, 0.1,  0, 0.5, 0.1,  0, 0.5, -0.1
])
const indicesArray = new Uint16Array([
  0, 1, 2, 0, 2, 3,
  4, 5, 6, 4, 6, 7
])

const uniforms = {
  uTime: { value: 0 },
  uAvatarPos: { value: new THREE.Vector3() },
  uWindSpeed: { value: 1.5 },
  uWindStrength: { value: 0.25 }
}

onMounted(() => {
  if (!instancedMeshRef.value) return
  const mesh = instancedMeshRef.value

  const dummy = new THREE.Object3D()
  const color = new THREE.Color()

  for (let i = 0; i < count; i++) {
    // Spread across the 600x600 walkable area
    const x = (Math.random() - 0.5) * 580
    const z = (Math.random() - 0.5) * 580
    
    // Hindari Town Hall area
    if (Math.abs(x) < 12 && Math.abs(z) < 20) {
      dummy.position.set(0, -10, 0) 
    } else {
      dummy.position.set(x, 0, z)
    }
    
    dummy.rotation.y = Math.random() * Math.PI
    const s = 0.4 + Math.random() * 0.7
    dummy.scale.set(s, s, s)
    
    dummy.updateMatrix()
    mesh.setMatrixAt(i, dummy.matrix)

    const r = 0.1 + Math.random() * 0.05
    const g = 0.4 + Math.random() * 0.4
    const b = 0.1 + Math.random() * 0.05
    color.setRGB(r, g, b)
    mesh.setColorAt(i, color)
  }
  
  mesh.instanceMatrix.needsUpdate = true
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true

  const material = mesh.material as THREE.MeshStandardMaterial
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime
    shader.uniforms.uAvatarPos = uniforms.uAvatarPos
    shader.uniforms.uWindSpeed = uniforms.uWindSpeed
    shader.uniforms.uWindStrength = uniforms.uWindStrength

    shader.vertexShader = `
      uniform float uTime;
      uniform vec3 uAvatarPos;
      uniform float uWindSpeed;
      uniform float uWindStrength;
      varying float vY;
    ` + shader.vertexShader

    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      
      vec4 worldPosition = instanceMatrix * vec4(position, 1.0);
      vY = position.y + 0.5;

      float wind = sin(uTime * uWindSpeed + worldPosition.x * 0.2 + worldPosition.z * 0.1) * uWindStrength;
      wind += sin(uTime * uWindSpeed * 1.5 + worldPosition.x * 0.5) * uWindStrength * 0.3;
      
      float dist = distance(worldPosition.xz, uAvatarPos.xz);
      float radius = 3.5;
      if (dist < radius) {
        float force = (radius - dist) / radius;
        vec2 dir = normalize(worldPosition.xz - uAvatarPos.xz);
        transformed.x += dir.x * force * 2.5 * vY;
        transformed.z += dir.y * force * 2.5 * vY;
      }

      transformed.x += wind * vY;
      transformed.z += wind * 0.5 * vY;
      `
    )

    shader.fragmentShader = `
      varying float vY;
    ` + shader.fragmentShader

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
      #include <color_fragment>
      diffuseColor.rgb *= mix(0.4, 1.2, vY);
      `
    )
  }
})

const { onBeforeRender } = useLoop()

onBeforeRender(({ delta }) => {
  uniforms.uTime.value += delta
  uniforms.uAvatarPos.value.copy(props.avatarPos)
})
</script>

<template>
  <TresInstancedMesh ref="instancedMeshRef" :args="[null as any, null as any, count]" cast-shadow>
    <TresBufferGeometry>
      <TresBufferAttribute
        name="position"
        :array="positionsArray"
        :count="8"
        :item-size="3"
      />
      <TresBufferAttribute
        name="index"
        :array="indicesArray"
        :count="12"
        :item-size="1"
      />
    </TresBufferGeometry>
    <TresMeshStandardMaterial 
      :side="THREE.DoubleSide" 
      :transparent="true"
      :alphaTest="0.5"
    />
  </TresInstancedMesh>
</template>
