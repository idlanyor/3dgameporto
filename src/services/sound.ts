import { Howl } from 'howler'

class SoundService {
  private bgm: Howl | null = null
  private clickSfx: Howl | null = null
  private jumpSfx: Howl | null = null

  constructor() {
    this.bgm = new Howl({
      src: ['https://actions.google.com/sounds/v1/science_fiction/low_earth_orbit.ogg'], // Atmospheric BGM
      loop: true,
      volume: 0.3,
      html5: true
    })

    this.clickSfx = new Howl({
      src: ['https://actions.google.com/sounds/v1/ui/beep_short.ogg'],
      volume: 0.5
    })

    this.jumpSfx = new Howl({
      src: ['https://actions.google.com/sounds/v1/cartoon/clank_jump.ogg'],
      volume: 0.4
    })
  }

  playBGM() {
    if (this.bgm && !this.bgm.playing()) {
      this.bgm.play()
    }
  }

  playClick() {
    this.clickSfx?.play()
  }

  playJump() {
    this.jumpSfx?.play()
  }
}

export const soundService = new SoundService()
