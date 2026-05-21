<script setup lang="ts">
import { TresCanvas } from '@tresjs/core'
import { Text3D } from '@tresjs/cientos'
import Baseplate from './Baseplate.vue'
import TycoonPlot from './TycoonPlot.vue'
import TownHall from './TownHall.vue'
import ContributionGrass from './ContributionGrass.vue'
import LushGrass from './LushGrass.vue'
import Leaderboard from './Leaderboard.vue'
import NPCCrowd from './NPCCrowd.vue'
import Mountains from './Mountains.vue'
import Forest from './Forest.vue'
import Avatar from './Avatar.vue'
import StartScreen from './StartScreen.vue'
import TouchControls from './TouchControls.vue'
import WorldEnvironment from './WorldEnvironment.vue'
import CitizenVillage from './CitizenVillage.vue'
import Outskirts from './Outskirts.vue'
import { onMounted, ref, reactive, watch } from 'vue'
import { fetchProfile } from '../services/github'
import { useTycoonStore } from '../stores/tycoonStore'
import { soundService } from '../services/sound'
import { storeToRefs } from 'pinia'
import * as THREE from 'three'
import { type GithubProfile, type GithubRepo } from '../services/github'

const store = useTycoonStore()
const { 
  profile, 
  timeOfDay, 
  isNight, 
  isModalOpen, 
  selectedItem, 
  hasStarted,
  money,
  developerLevel 
} = storeToRefs(store)

// Watch for start to play BGM
watch(hasStarted, (val) => {
  if (val) soundService.playBGM()
})

// Shared avatar position
const avatarPos = reactive(new THREE.Vector3(0, 0, 0))
const touchMove = ref({ x: 0, y: 0 })
const shouldJump = ref(false)

onMounted(async () => {
  try {
    const profileData = await fetchProfile()
    store.setProfile(profileData)
  } catch (error) {
    console.error('Failed to fetch profile:', error)
  }
})

const handleInteract = (item: any) => {
  soundService.playClick()
  store.toggleModal(item)
}

const closeModal = () => {
  soundService.playClick()
  store.toggleModal(null)
}

const isProfile = (item: any): item is GithubProfile => {
  return item && 'login' in item
}

const isRepo = (item: any): item is GithubRepo => {
  return item && 'stargazers_count' in item
}
</script>

<template>
  <div class="h-screen w-full relative">
    <StartScreen v-if="!hasStarted" @start="store.hasStarted = true" />

    <template v-if="hasStarted">
      <TresCanvas shadows alpha :powerPreference="'high-performance'">
        <TresPerspectiveCamera :position="[20, 20, 20]" :look-at="[0, 0, 0]" />
        
        <WorldEnvironment />

        <Suspense>
          <TresGroup v-if="profile" :position="[0, 15, -35]">
            <Text3D 
              :text="profile.name.toUpperCase() + ' TYCOON'" 
              font="https://raw.githubusercontent.com/Tresjs/assets/main/fonts/FiraCodeRegular.json"
              :size="3"
              :height="0.5"
            >
              <TresMeshStandardMaterial :color="isNight ? '#00f2ff' : '#ffffff'" :emissive="isNight ? '#00f2ff' : '#000000'" :emissiveIntensity="isNight ? 2 : 0" />
            </Text3D>
          </TresGroup>
        </Suspense>

        <Baseplate :is-night="isNight" />
        <LushGrass :avatar-pos="avatarPos" />
        <Mountains />
        <Forest />
        <CitizenVillage />
        <Outskirts />
        
        <TownHall v-if="profile" :profile="profile" :position="[0, 0, -14]" :avatar-pos="avatarPos" :isNight="isNight" @interact="handleInteract" />
        <ContributionGrass />
        <Leaderboard :position="[-24, 0, -14]" :isNight="isNight" :avatarPos="avatarPos" />
        <NPCCrowd v-if="profile" :followers="profile.followers" :avatar-pos="avatarPos" />
        <TycoonPlot :avatar-pos="avatarPos" :isNight="isNight" @interact="handleInteract" />
        
        <Avatar 
          :position="avatarPos" 
          :touch-move="touchMove" 
          :should-jump="shouldJump"
          @reset-jump="shouldJump = false"
        />
      </TresCanvas>

      <TouchControls @move="(v: any) => touchMove = v" @jump="shouldJump = true" />

      <!-- UI Overlay -->
      <div class="absolute inset-x-0 top-0 pointer-events-none p-4 md:p-6 flex justify-between items-start z-10">
        <div v-if="profile" class="roblox-ui-card pointer-events-auto flex items-center gap-3 md:gap-4 scale-75 md:scale-100 origin-top-left transition-colors duration-1000" :class="isNight ? 'bg-indigo-950/80 border-indigo-400' : ''">
          <img :src="profile.avatar_url" class="w-12 h-12 md:w-16 md:h-16 rounded-full border-4 border-white/20" alt="avatar" />
          <div>
            <h1 class="text-lg md:text-xl font-black text-white leading-tight uppercase">{{ profile.name }}</h1>
            <p class="text-[10px] md:text-sm text-roblox-blue font-bold tracking-tighter">LEVEL {{ developerLevel }} DEVELOPER</p>
          </div>
        </div>
        
        <div v-if="profile" class="flex flex-col gap-2 scale-75 md:scale-100 origin-top-right">
          <div class="roblox-ui-card pointer-events-auto py-2 px-4 flex items-center gap-3" :class="isNight ? 'bg-indigo-950/80 border-indigo-400' : ''">
            <div class="w-6 h-6 md:w-8 md:h-8 bg-yellow-400 rounded-full border-2 border-black/20"></div>
            <span class="font-black text-lg md:text-xl">$ {{ money }}</span>
          </div>
          <div class="hidden md:block roblox-ui-card pointer-events-auto py-2 px-4 text-xs font-black text-center bg-roblox-blue/80">
            PRESS [CTRL] TO LOCK MOUSE
          </div>
        </div>
      </div>

      <!-- Interaction Modal -->
      <Transition name="fade">
        <div v-if="isModalOpen && selectedItem" class="absolute inset-0 flex items-center justify-center p-4 md:p-6 bg-black/40 backdrop-blur-sm z-[200]">
          <div class="roblox-ui-card max-w-lg w-full pointer-events-auto flex flex-col items-center max-h-[90vh] overflow-y-auto">
            <button @click="closeModal" class="absolute top-4 right-4 text-white/50 hover:text-white font-black text-2xl">X</button>
            
            <template v-if="isProfile(selectedItem)">
              <img :src="selectedItem.avatar_url" class="w-20 h-24 md:w-24 md:h-24 rounded-full border-4 border-roblox-blue mb-4" />
              <h2 class="text-2xl md:text-3xl font-black text-white mb-2 uppercase">{{ selectedItem.name }}</h2>
              <p class="text-slate-400 mb-4 italic text-center text-sm md:text-base">"{{ selectedItem.bio }}"</p>
              
              <div class="flex justify-center gap-4 mb-6 text-[10px] md:text-xs font-bold text-roblox-blue uppercase">
                <span v-if="selectedItem.location">📍 {{ selectedItem.location }}</span>
                <span v-if="selectedItem.blog">🔗 {{ selectedItem.blog.replace('https://', '') }}</span>
              </div>

              <div class="grid grid-cols-2 gap-4 w-full mb-8">
                <div class="bg-black/20 p-3 md:p-4 rounded-lg text-center">
                  <p class="text-[10px] md:text-xs font-black text-roblox-blue uppercase">Followers</p>
                  <p class="text-xl md:text-2xl font-black text-white">{{ selectedItem.followers }}</p>
                </div>
                <div class="bg-black/20 p-3 md:p-4 rounded-lg text-center">
                  <p class="text-[10px] md:text-xs font-black text-roblox-blue uppercase">Public Repos</p>
                  <p class="text-xl md:text-2xl font-black text-white">{{ selectedItem.public_repos }}</p>
                </div>
              </div>
              
              <a :href="selectedItem.html_url" target="_blank" class="roblox-btn w-full text-center py-4">VIEW GITHUB PROFILE</a>
            </template>

            <template v-else-if="isRepo(selectedItem)">
              <div class="w-12 h-12 md:w-16 md:h-16 bg-roblox-blue rounded-lg flex items-center justify-center mb-4 text-2xl md:text-3xl font-black">📦</div>
              <h2 class="text-xl md:text-2xl font-black text-white mb-2 uppercase text-center">{{ selectedItem.name }}</h2>
              <p class="text-slate-400 mb-6 text-center text-xs md:text-sm">{{ selectedItem.description || 'No description available for this project.' }}</p>
              
              <div class="grid grid-cols-3 gap-2 w-full mb-8">
                <div class="bg-black/20 p-2 md:p-3 rounded-lg text-center">
                  <p class="text-[8px] md:text-[10px] font-black text-yellow-400 uppercase">Stars</p>
                  <p class="text-base md:text-lg font-black text-white">{{ selectedItem.stargazers_count }}</p>
                </div>
                <div class="bg-black/20 p-2 md:p-3 rounded-lg text-center">
                  <p class="text-[8px] md:text-[10px] font-black text-roblox-blue uppercase">Forks</p>
                  <p class="text-base md:text-lg font-black text-white">{{ selectedItem.forks_count }}</p>
                </div>
                <div class="bg-black/20 p-2 md:p-3 rounded-lg text-center">
                  <p class="text-[8px] md:text-[10px] font-black text-roblox-green uppercase">Lang</p>
                  <p class="text-xs md:text-sm font-black text-white mt-1">{{ selectedItem.language || '???' }}</p>
                </div>
              </div>
              
              <a :href="selectedItem.html_url" target="_blank" class="roblox-btn w-full text-center py-4">VISIT REPOSITORY</a>
            </template>
          </div>
        </div>
      </Transition>
    </template>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
