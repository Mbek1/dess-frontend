import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import LandingPage from '../views/LandingPage.vue'

afterEach(() => {
  document.getElementById('dess-landing-theme')?.remove()
})

describe('LandingPage stylesheet isolation', () => {
  it('loads the landing stylesheet while the landing page is mounted and removes it on unmount', () => {
    const wrapper = mount(LandingPage, {
      global: {
        stubs: {
          LoginModal: true,
        },
      },
    })

    const stylesheet = document.getElementById('dess-landing-theme') as HTMLLinkElement | null
    expect(stylesheet).not.toBeNull()
    expect(stylesheet?.rel).toBe('stylesheet')
    expect(stylesheet?.getAttribute('href')).toBe('/assets/css/main.css')

    wrapper.unmount()
    expect(document.getElementById('dess-landing-theme')).toBeNull()
  })
})
