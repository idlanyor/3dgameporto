<script setup lang="ts">
import { ref, shallowRef, onMounted, onUnmounted, watch } from 'vue'
import { useLoop, useTres } from '@tresjs/core'
import { useMagicKeys } from '@vueuse/core'
import { soundService } from '../services/sound'
import * as THREE from 'three'

const props = defineProps<{
  position: THREE.Vector3
  touchMove?: { x: number, y: number }
  shouldJump?: boolean
}>()

const emit = defineEmits(['resetJump'])

const { w, a, s, d, shift } = useMagicKeys()
const avatarRef = shallowRef<THREE.Group>()
const leftArmRef = shallowRef<THREE.Group>()
const rightArmRef = shallowRef<THREE.Group>()
const leftLegRef = shallowRef<THREE.Group>()
const rightLegRef = shallowRef<THREE.Group>()

const context = useTres()
const { camera, renderer } = context

const baseSpeed = 7.5
const sprintMultiplier = 1.8
const acceleration = 36
const groundDrag = 12
const airDrag = 2.2
const airControl = 0.42
const jumpForce = 8.4
const gravity = -22
const mouseSensitivity = 0.002
const touchSensitivity = 0.008

const cameraRotation = shallowRef({ yaw: 0, pitch: -0.3 })
const isLocked = shallowRef(false)
const velocityY = ref(0)
const isGrounded = ref(true)
const walkCycle = ref(0)
const horizontalVelocity = shallowRef(new THREE.Vector3())
const wasGrounded = ref(true)
const cameraPos = shallowRef(new THREE.Vector3(20, 20, 20))

// Multi-touch Camera Swipe State
let cameraTouchId: number | null = null
let lastTouchX = 0
let lastTouchY = 0

const toggleLock = () => {
  const canvas = (renderer as any).value?.domElement || (renderer as any).domElement
  if (!canvas) return
  if (!isLocked.value) {
    canvas.requestPointerLock()
  } else {
    document.exitPointerLock()
  }
}

const handleMouseMove = (e: MouseEvent) => {
  if (!isLocked.value) return
  updateCameraRotation(e.movementX, e.movementY, mouseSensitivity)
}

const handleTouchStart = (e: TouchEvent) => {
  for (let i = 0; i < e.changedTouches.length; i++) {
    const touch = e.changedTouches[i]
    if (touch.clientX > window.innerWidth / 2 && cameraTouchId === null) {
      cameraTouchId = touch.identifier
      lastTouchX = touch.clientX
      lastTouchY = touch.clientY
    }
  }
}

const handleTouchMove = (e: TouchEvent) => {
  if (cameraTouchId === null) return
  for (let i = 0; i < e.changedTouches.length; i++) {
    const touch = e.changedTouches[i]
    if (touch.identifier === cameraTouchId) {
      const dx = touch.clientX - lastTouchX
      const dy = touch.clientY - lastTouchY
      updateCameraRotation(dx, dy, touchSensitivity)
      lastTouchX = touch.clientX
      lastTouchY = touch.clientY
      break
    }
  }
}

const handleTouchEnd = (e: TouchEvent) => {
  for (let i = 0; i < e.changedTouches.length; i++) {
    const touch = e.changedTouches[i]
    if (touch.identifier === cameraTouchId) {
      cameraTouchId = null
      lastTouchX = 0
      lastTouchY = 0
      break
    }
  }
}

const updateCameraRotation = (dx: number, dy: number, sensitivity: number) => {
  cameraRotation.value.yaw -= dx * sensitivity
  cameraRotation.value.pitch -= dy * sensitivity
  cameraRotation.value.pitch = Math.max(-Math.PI / 2.1, Math.min(0.05, cameraRotation.value.pitch))
}

const onPointerLockChange = () => {
  const canvas = (renderer as any).value?.domElement || (renderer as any).domElement
  if (!canvas) return
  isLocked.value = document.pointerLockElement === canvas
}

const handleKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Control') toggleLock()
  if (e.code === 'Space' && isGrounded.value) jump()
}

const jump = () => {
  soundService.playJump()
  velocityY.value = jumpForce
  isGrounded.value = false
}

watch(() => props.shouldJump, (val) => {
  if (val && isGrounded.value) {
    jump()
    emit('resetJump')
  }
})

// Simple Collision Detection (AABB)
const checkCollision = (pos: THREE.Vector3) => {
  if (pos.x > -5.5 && pos.x < 5.5 && pos.z > -18.5 && pos.z < -9) return true
  // Allow exploration up to the edge of the 600x600 baseplate
  if (Math.abs(pos.x) > 290 || Math.abs(pos.z) > 290) return true
  return false
}

onMounted(() => {
  document.addEventListener('pointerlockchange', onPointerLockChange)
  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('touchstart', handleTouchStart, { passive: true })
  window.addEventListener('touchmove', handleTouchMove, { passive: false })
  window.addEventListener('touchend', handleTouchEnd)
  window.addEventListener('touchcancel', handleTouchEnd)

  if (renderer) {
    const r = (renderer as any).value || renderer
    if (r) r.shadowMap.type = THREE.PCFShadowMap
  }
})

onUnmounted(() => {
  document.removeEventListener('pointerlockchange', onPointerLockChange)
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('touchstart', handleTouchStart)
  window.removeEventListener('touchmove', handleTouchMove)
  window.removeEventListener('touchend', handleTouchEnd)
  window.removeEventListener('touchcancel', handleTouchEnd)
})

const { onBeforeRender } = useLoop()

onBeforeRender(({ delta }) => {
  const avatar = avatarRef.value
  const cam = (camera as any).value || camera
  if (!avatar || !cam) return

  const dt = Math.min(delta, 0.033)

  const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraRotation.value.yaw + Math.PI)
  const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraRotation.value.yaw + Math.PI)

  const inputDir = new THREE.Vector3(0, 0, 0)
  if (w.value) inputDir.add(forward)
  if (s.value) inputDir.sub(forward)
  if (a.value) inputDir.add(right)
  if (d.value) inputDir.sub(right)

  if (props.touchMove && (props.touchMove.x !== 0 || props.touchMove.y !== 0)) {
    const joyDir = forward.clone().multiplyScalar(props.touchMove.y).add(right.clone().multiplyScalar(-props.touchMove.x))
    inputDir.add(joyDir)
  }

  const isMoving = inputDir.lengthSq() > 0.0001
  const targetSpeed = baseSpeed * (shift.value ? sprintMultiplier : 1)

  if (isMoving) {
    inputDir.normalize()
    const desiredVelocity = inputDir.clone().multiplyScalar(targetSpeed)
    const control = isGrounded.value ? 1 : airControl
    const accelStep = acceleration * control * dt

    horizontalVelocity.value.lerp(desiredVelocity, Math.min(accelStep / Math.max(targetSpeed, 0.001), 1))

    const targetAngle = Math.atan2(horizontalVelocity.value.x, horizontalVelocity.value.z)
    let angleDiff = targetAngle - avatar.rotation.y
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2
    avatar.rotation.y += angleDiff * Math.min(0.18 + dt * 4, 0.3)

    walkCycle.value += dt * (shift.value ? 18 : 12) * (0.7 + horizontalVelocity.value.length() / targetSpeed)
  } else {
    const drag = isGrounded.value ? groundDrag : airDrag
    const damping = Math.max(0, 1 - drag * dt)
    horizontalVelocity.value.multiplyScalar(damping)
    walkCycle.value = THREE.MathUtils.lerp(walkCycle.value, 0, 0.12)
  }

  const moveStep = horizontalVelocity.value.clone().multiplyScalar(dt)
  const nextPos = avatar.position.clone().add(moveStep)
  if (!checkCollision(nextPos)) {
    avatar.position.copy(nextPos)
  } else {
    horizontalVelocity.value.multiplyScalar(0.15)
  }

  const swing = Math.sin(walkCycle.value) * 0.6
  if (leftArmRef.value) leftArmRef.value.rotation.x = -swing
  if (rightArmRef.value) rightArmRef.value.rotation.x = swing
  if (leftLegRef.value) leftLegRef.value.rotation.x = swing
  if (rightLegRef.value) rightLegRef.value.rotation.x = -swing

  velocityY.value += gravity * dt
  avatar.position.y += velocityY.value * dt
  if (avatar.position.y > 0) {
    isGrounded.value = false
  } else {
    avatar.position.y = 0
    if (!wasGrounded.value && velocityY.value < -6) {
      walkCycle.value += 0.4
      horizontalVelocity.value.multiplyScalar(0.9)
    }
    velocityY.value = 0
    isGrounded.value = true
  }
  wasGrounded.value = isGrounded.value
  
  props.position.copy(avatar.position)

  const orbitRadius = 15
  const speedRatio = Math.min(horizontalVelocity.value.length() / (baseSpeed * sprintMultiplier), 1.2)
  const bob = isGrounded.value && isMoving ? Math.sin(walkCycle.value * 0.5) * (0.03 + speedRatio * 0.04) : 0

  const desiredCamPos = new THREE.Vector3(
    avatar.position.x + orbitRadius * Math.sin(cameraRotation.value.yaw) * Math.cos(cameraRotation.value.pitch),
    avatar.position.y + orbitRadius * Math.sin(-cameraRotation.value.pitch) + 5 + bob,
    avatar.position.z + orbitRadius * Math.cos(cameraRotation.value.yaw) * Math.cos(cameraRotation.value.pitch)
  )

  const cameraFollow = 1 - Math.exp(-12 * dt)
  cameraPos.value.lerp(desiredCamPos, cameraFollow)

  cam.position.copy(cameraPos.value)
  cam.lookAt(avatar.position.x, avatar.position.y + 2 + bob * 0.2, avatar.position.z)
})
</script>

<template>
  <TresGroup ref="avatarRef" :position="[0, 0, 0]">
    <TresMesh :position="[0, 0.08, 0]" :rotation="[Math.PI / 2, 0, 0]">
      <TresTorusGeometry :args="[0.86, 0.035, 8, 40]" />
      <TresMeshStandardMaterial color="#22d3ee" :emissive="'#22d3ee'" :emissiveIntensity="0.65" />
    </TresMesh>

    <!-- Head (Anatomical: Sphere) -->
    <TresMesh :position="[0, 2.8, 0]" cast-shadow>
      <TresSphereGeometry :args="[0.45, 32, 32]" />
      <TresMeshStandardMaterial color="#ffdbac" />
    </TresMesh>

    <TresMesh :position="[0, 3.23, 0]" cast-shadow>
      <TresCylinderGeometry :args="[0.48, 0.42, 0.24, 24]" />
      <TresMeshStandardMaterial color="#111827" :roughness="0.45" />
    </TresMesh>
    
    <!-- Torso (Anatomical: Capsule) -->
    <TresMesh :position="[0, 1.7, 0]" cast-shadow>
      <TresCapsuleGeometry :args="[0.55, 1.0, 8, 16]" />
      <TresMeshStandardMaterial color="#0ea5e9" :roughness="0.46" />
    </TresMesh>

    <TresMesh :position="[0, 1.85, 0.5]" cast-shadow>
      <TresBoxGeometry :args="[0.72, 0.42, 0.06]" />
      <TresMeshStandardMaterial color="#22d3ee" :emissive="'#0891b2'" :emissiveIntensity="0.35" />
    </TresMesh>

    <!-- Arms (Anatomical: Capsules) -->
    <TresGroup ref="leftArmRef" :position="[-0.8, 2.2, 0]">
       <TresMesh :position="[0, -0.6, 0]" cast-shadow>
         <TresCapsuleGeometry :args="[0.18, 0.8, 8, 16]" />
         <TresMeshStandardMaterial color="#0ea5e9" :roughness="0.5" />
       </TresMesh>
    </TresGroup>
    
    <TresGroup ref="rightArmRef" :position="[0.8, 2.2, 0]">
       <TresMesh :position="[0, -0.6, 0]" cast-shadow>
         <TresCapsuleGeometry :args="[0.18, 0.8, 8, 16]" />
         <TresMeshStandardMaterial color="#0ea5e9" :roughness="0.5" />
       </TresMesh>
    </TresGroup>

    <!-- Legs (Anatomical: Capsules) -->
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
