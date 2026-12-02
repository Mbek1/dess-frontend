import { afterEach, describe, expect, it, vi } from 'vitest'
import { installDepthInteractions } from '../utils/depthInteractions'

describe('interactive depth surfaces', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  it('tilts a supported surface in response to pointer movement', () => {
    const surface = document.createElement('article')
    surface.className = 'stat-card'
    document.body.appendChild(surface)

    vi.spyOn(surface, 'getBoundingClientRect').mockReturnValue({
      x: 0, y: 0, left: 0, top: 0, right: 200, bottom: 100, width: 200, height: 100,
      toJSON: () => ({}),
    } as DOMRect)

    const cleanup = installDepthInteractions(document)
    const move = new Event('pointermove', { bubbles: true }) as PointerEvent
    Object.defineProperties(move, {
      pointerType: { value: 'mouse' },
      clientX: { value: 180 },
      clientY: { value: 20 },
    })
    surface.dispatchEvent(move)

    expect(surface.classList.contains('dess-tilt-card')).toBe(true)
    expect(surface.classList.contains('dess-tilt-card-active')).toBe(true)
    expect(surface.style.getPropertyValue('--dess-tilt-x')).not.toBe('0deg')
    expect(surface.style.getPropertyValue('--dess-tilt-y')).not.toBe('0deg')

    cleanup()
    expect(surface.classList.contains('dess-tilt-card')).toBe(false)
    expect(surface.style.getPropertyValue('--dess-tilt-x')).toBe('')
  })

  it('does not apply tilt for touch pointers', () => {
    const surface = document.createElement('article')
    surface.className = 'organization-card'
    document.body.appendChild(surface)

    const cleanup = installDepthInteractions(document)
    const move = new Event('pointermove', { bubbles: true }) as PointerEvent
    Object.defineProperties(move, {
      pointerType: { value: 'touch' },
      clientX: { value: 30 },
      clientY: { value: 30 },
    })
    surface.dispatchEvent(move)

    expect(surface.classList.contains('dess-tilt-card-active')).toBe(false)
    cleanup()
  })

  it('resets tilt when the pointer leaves the surface', () => {
    const surface = document.createElement('article')
    surface.className = 'insight-panel'
    document.body.appendChild(surface)
    vi.spyOn(surface, 'getBoundingClientRect').mockReturnValue({
      x: 0, y: 0, left: 0, top: 0, right: 200, bottom: 100, width: 200, height: 100,
      toJSON: () => ({}),
    } as DOMRect)

    const cleanup = installDepthInteractions(document)
    const move = new Event('pointermove', { bubbles: true }) as PointerEvent
    Object.defineProperties(move, {
      pointerType: { value: 'mouse' },
      clientX: { value: 100 },
      clientY: { value: 0 },
    })
    surface.dispatchEvent(move)

    const leave = new Event('pointerout', { bubbles: true }) as PointerEvent
    Object.defineProperty(leave, 'relatedTarget', { value: null })
    surface.dispatchEvent(leave)

    expect(surface.classList.contains('dess-tilt-card-active')).toBe(false)
    expect(surface.style.getPropertyValue('--dess-tilt-x')).toBe('')
    cleanup()
  })
})
