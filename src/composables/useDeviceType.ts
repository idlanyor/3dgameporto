import { ref, onMounted } from 'vue'

export function useDeviceType() {
  const isMobile = ref(false)
  
  onMounted(() => {
    isMobile.value = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
  })

  return { isMobile }
}
