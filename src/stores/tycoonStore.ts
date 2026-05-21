import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { type GithubProfile, type GithubRepo } from '../services/github'

export const useTycoonStore = defineStore('tycoon', () => {
  // Data
  const profile = ref<GithubProfile | null>(null)
  const repos = ref<GithubRepo[]>([])
  
  // World State
  const timeOfDay = ref(0) // 0 to 2
  const isNight = computed(() => false)
  
  // UI State
  const isModalOpen = ref(false)
  const selectedItem = ref<GithubProfile | GithubRepo | null>(null)
  const hasStarted = ref(false)

  // Calculated Stats
  const money = computed(() => (profile.value?.followers || 0) * 1000)
  const developerLevel = computed(() => profile.value?.public_repos || 0)

  // Actions
  function setProfile(data: GithubProfile) {
    profile.value = data
  }

  function setRepos(data: GithubRepo[]) {
    repos.value = data
  }

  function toggleModal(item: GithubProfile | GithubRepo | null) {
    if (item) {
      selectedItem.value = item
      isModalOpen.value = true
    } else {
      isModalOpen.value = false
      selectedItem.value = null
    }
  }

  return {
    profile,
    repos,
    timeOfDay,
    isNight,
    isModalOpen,
    selectedItem,
    hasStarted,
    money,
    developerLevel,
    setProfile,
    setRepos,
    toggleModal
  }
})
