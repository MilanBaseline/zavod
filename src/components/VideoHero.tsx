import { createElement } from 'react'

/**
 * Versions v2 and v3 replace the hero with the <donor-video-hero> custom element,
 * defined by versions/<v>/video-hero.js. Build them with VITE_VIDEO_HERO=1
 * (see scripts/build-video-hero-versions.ps1).
 */
export const VIDEO_HERO = import.meta.env.VITE_VIDEO_HERO === '1'

export default function VideoHero() {
  return createElement('donor-video-hero', { style: { width: '100%' } })
}
