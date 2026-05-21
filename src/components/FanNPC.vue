<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import { useLoop } from '@tresjs/core'
import * as THREE from 'three'

const props = defineProps<{
  initialPosition: [number, number, number]
  color: string
  poiTargets?: [number, number, number][]
  avatarPos?: THREE.Vector3
  crowdPositions?: THREE.Vector3[]
  npcIndex?: number
  lanePath?: [number, number, number][]
  clusterSlot?: [number, number, number]
}>()

const npcRef = shallowRef<THREE.Group>()
const headRef = shallowRef<THREE.Mesh>()
const leftArmRef = shallowRef<THREE.Group>()
const rightArmRef = shallowRef<THREE.Group>()
const leftLegRef = shallowRef<THREE.Group>()
const rightLegRef = shallowRef<THREE.Group>()

const speed = 0.04 + Math.random() * 0.025
const targetPos = ref(new THREE.Vector3(...props.initialPosition))
const walkCycle = ref(0)
const waitTime = ref(0)
const idleTurnTarget = ref(0)
const headPitch = ref(0)
const activity = ref<'walk' | 'look' | 'wave' | 'chat'>('walk')
const activityClock = ref(Math.random() * 10)
const personalOffset = new THREE.Vector3((Math.random() - 0.5) * 0.7, 0, (Math.random() - 0.5) * 0.7)

const cityTargets = props.poiTargets?.length
  ? props.poiTargets.map((target) => new THREE.Vector3(...target))
  : [
      new THREE.Vector3(0, 0, -14),
      new THREE.Vector3(-24, 0, -14),
      new THREE.Vector3(0, 0, 24),
      new THREE.Vector3(0, 0, 36),
      new THREE.Vector3(26, 0, 18),
      new THREE.Vector3(-42, 0, 10),
      new THREE.Vector3(46, 0, 26),
    ]

const laneTargets = props.lanePath?.length
  ? props.lanePath.map((target) => new THREE.Vector3(...target))
  : [new THREE.Vector3(...props.initialPosition)]

const clusterOffset = props.clusterSlot
  ? new THREE.Vector3(...props.clusterSlot)
  : new THREE.Vector3()

const pickNewActivity = () => {
  const roll = Math.random()
  if (roll < 0.55) activity.value = 'look'
  else if (roll < 0.78) activity.value = 'chat'
  else activity.value = 'wave'

  waitTime.value = 1.6 + Math.random() * 3.8
  idleTurnTarget.value = (Math.random() - 0.5) * Math.PI * 1.6
  headPitch.value = (Math.random() - 0.5) * 0.28
}

const pickNewTarget = () => {
  const target = cityTargets[Math.floor(Math.random() * cityTargets.length)]
  const offsetX = (Math.random() - 0.5) * 1.6
  const offsetZ = (Math.random() - 0.5) * 1.6
  targetPos.value.copy(target).add(clusterOffset).add(new THREE.Vector3(offsetX, 0, offsetZ))
  activity.value = 'walk'
}

const { onBeforeRender } = useLoop()

onBeforeRender(({ delta }) => {
  if (!npcRef.value) return
  const npc = npcRef.value
  const dt = Math.min(delta, 0.033)

  const dist = npc.position.distanceTo(targetPos.value)

  activityClock.value += delta
  if (props.crowdPositions && props.npcIndex !== undefined) {
    props.crowdPositions[props.npcIndex].copy(npc.position)
  }

  if (dist > 0.5 && waitTime.value <= 0) {
    const dir = targetPos.value.clone().sub(npc.position)
    const laneTarget = laneTargets[Math.floor(activityClock.value * 0.25 + (props.npcIndex || 0)) % laneTargets.length]
    const laneBias = laneTarget.clone().sub(npc.position).setY(0).multiplyScalar(0.12)
    dir.add(laneBias)

    if (props.crowdPositions) {
      const separation = new THREE.Vector3()
      for (let i = 0; i < props.crowdPositions.length; i++) {
        if (i === props.npcIndex) continue
        const other = props.crowdPositions[i]
        const away = npc.position.clone().sub(other)
        const awayLen = away.length()
        if (awayLen > 0 && awayLen < 2.35) {
          separation.add(away.normalize().multiplyScalar((2.35 - awayLen) / 2.35))
        }
      }
      dir.add(separation.multiplyScalar(1.9))
    }

    dir.y = 0
    if (dir.lengthSq() > 0.0001) {
      dir.normalize()
      npc.position.add(dir.multiplyScalar(speed))
    }
    
    const targetAngle = Math.atan2(dir.x, dir.z)
    let angleDiff = targetAngle - npc.rotation.y
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2
    npc.rotation.y += angleDiff * 0.09

    walkCycle.value += delta * 8
  } else if (dist <= 0.5 && waitTime.value <= 0) {
    pickNewActivity()
  } else {
    waitTime.value -= delta
    if (waitTime.value <= 0) {
      pickNewTarget()
    }

    let targetRotation = npc.rotation.y
    if (activity.value === 'look' || activity.value === 'chat') {
      targetRotation = idleTurnTarget.value
    }
    npc.rotation.y = THREE.MathUtils.lerp(npc.rotation.y, targetRotation, 0.04)
    walkCycle.value = THREE.MathUtils.lerp(walkCycle.value, 0, 0.12)
  }

  if (props.avatarPos) {
    const repel = npc.position.clone().sub(props.avatarPos)
    const avatarDist = repel.length()
    if (avatarDist > 0 && avatarDist < 3.4) {
      repel.normalize()
      const pushStrength = (3.4 - avatarDist) / 3.4
      npc.position.add(repel.multiplyScalar(pushStrength * dt * 4.8))
      if (activity.value !== 'walk') {
        activity.value = 'look'
        idleTurnTarget.value = Math.atan2(repel.x, repel.z)
      }
    }
  }

  npc.position.x += Math.sin(activityClock.value * 0.7 + personalOffset.x * 5) * dt * 0.06
  npc.position.z += Math.cos(activityClock.value * 0.7 + personalOffset.z * 5) * dt * 0.06

  const swing = Math.sin(walkCycle.value) * 0.6
  const idleMotion = Math.sin(activityClock.value * 1.4) * 0.08
  const waveMotion = Math.sin(activityClock.value * 5.5) * 0.9
  const chatMotion = Math.sin(activityClock.value * 3.1) * 0.22

  if (activity.value === 'walk') {
    if (leftArmRef.value) leftArmRef.value.rotation.x = -swing
    if (rightArmRef.value) rightArmRef.value.rotation.x = swing
    if (leftLegRef.value) leftLegRef.value.rotation.x = swing
    if (rightLegRef.value) rightLegRef.value.rotation.x = -swing
  } else if (activity.value === 'wave') {
    if (leftArmRef.value) leftArmRef.value.rotation.x = -0.2
    if (rightArmRef.value) {
      rightArmRef.value.rotation.x = -1.2 + waveMotion
      rightArmRef.value.rotation.z = 0.35
    }
    if (leftLegRef.value) leftLegRef.value.rotation.x = idleMotion
    if (rightLegRef.value) rightLegRef.value.rotation.x = -idleMotion
  } else if (activity.value === 'chat') {
    if (leftArmRef.value) leftArmRef.value.rotation.x = -0.2 + chatMotion
    if (rightArmRef.value) rightArmRef.value.rotation.x = -0.1 - chatMotion
    if (leftLegRef.value) leftLegRef.value.rotation.x = idleMotion
    if (rightLegRef.value) rightLegRef.value.rotation.x = -idleMotion
  } else {
    if (leftArmRef.value) leftArmRef.value.rotation.x = -0.08 + idleMotion
    if (rightArmRef.value) rightArmRef.value.rotation.x = 0.08 - idleMotion
    if (leftLegRef.value) leftLegRef.value.rotation.x = idleMotion * 0.7
    if (rightLegRef.value) rightLegRef.value.rotation.x = -idleMotion * 0.7
  }

  if (headRef.value) {
    const targetPitch = activity.value === 'look' ? headPitch.value : idleMotion * 0.35
    headRef.value.rotation.x = THREE.MathUtils.lerp(headRef.value.rotation.x, targetPitch, 0.08)
  }
})
</script>

<template>
  <TresGroup ref="npcRef" :position="props.initialPosition">
    <TresMesh :position="[0, 0.06, 0]" :rotation="[Math.PI / 2, 0, 0]">
      <TresTorusGeometry :args="[0.64, 0.025, 8, 28]" />
      <TresMeshStandardMaterial :color="props.color" :emissive="props.color" :emissiveIntensity="0.35" />
    </TresMesh>

    <!-- Head (Anatomical) -->
    <TresMesh ref="headRef" :position="[0, 2.8, 0]" cast-shadow>
      <TresSphereGeometry :args="[0.45, 32, 32]" />
      <TresMeshStandardMaterial color="#ffdbac" />
    </TresMesh>

    <TresMesh :position="[0, 3.18, 0]" cast-shadow>
      <TresCylinderGeometry :args="[0.44, 0.39, 0.18, 18]" />
      <TresMeshStandardMaterial color="#1f2937" :roughness="0.5" />
    </TresMesh>
    
    <!-- Torso (Anatomical) -->
    <TresMesh :position="[0, 1.7, 0]" cast-shadow>
      <TresCapsuleGeometry :args="[0.55, 1.0, 8, 16]" />
      <TresMeshStandardMaterial :color="props.color" :roughness="0.5" />
    </TresMesh>

    <TresMesh :position="[0, 1.82, 0.5]" cast-shadow>
      <TresBoxGeometry :args="[0.52, 0.3, 0.05]" />
      <TresMeshStandardMaterial color="#f8fafc" :roughness="0.35" />
    </TresMesh>

    <!-- Arms (Anatomical) -->
    <TresGroup ref="leftArmRef" :position="[-0.8, 2.2, 0]">
       <TresMesh :position="[0, -0.6, 0]" cast-shadow>
         <TresCapsuleGeometry :args="[0.18, 0.8, 8, 16]" />
         <TresMeshStandardMaterial :color="props.color" :roughness="0.52" />
       </TresMesh>
    </TresGroup>
    
    <TresGroup ref="rightArmRef" :position="[0.8, 2.2, 0]">
       <TresMesh :position="[0, -0.6, 0]" cast-shadow>
         <TresCapsuleGeometry :args="[0.18, 0.8, 8, 16]" />
         <TresMeshStandardMaterial :color="props.color" :roughness="0.52" />
       </TresMesh>
    </TresGroup>

    <!-- Legs (Anatomical) -->
    <TresGroup ref="leftLegRef" :position="[-0.3, 1.0, 0]">
       <TresMesh :position="[0, -0.6, 0]" cast-shadow>
         <TresCapsuleGeometry :args="[0.22, 0.8, 8, 16]" />
         <TresMeshStandardMaterial color="#111827" :roughness="0.58" />
       </TresMesh>
    </TresGroup>

    <TresGroup ref="rightLegRef" :position="[0.3, 1.0, 0]">
       <TresMesh :position="[0, -0.6, 0]" cast-shadow>
         <TresCapsuleGeometry :args="[0.22, 0.8, 8, 16]" />
         <TresMeshStandardMaterial color="#111827" :roughness="0.58" />
       </TresMesh>
    </TresGroup>
  </TresGroup>
</template>
