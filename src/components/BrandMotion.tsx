'use client'

import { useEffect, useRef } from 'react'

export function BrandMotion() {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const connection = (navigator as Navigator & {
      connection?: { saveData?: boolean }
    }).connection

    if (reducedMotion.matches || connection?.saveData) {
      return
    }

    video.src = '/brand/dragon-tail-3.mp4'
    video.load()

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          void video.play().catch(() => undefined)
        } else {
          video.pause()
        }
      },
      { threshold: 0.2 },
    )

    observer.observe(video)
    return () => observer.disconnect()
  }, [])

  return (
    <video
      ref={videoRef}
      loop
      muted
      playsInline
      preload="none"
      poster="/brand/dragon-tail-3-poster.webp"
      data-brand-motion="dragon-tail"
      aria-hidden="true"
    />
  )
}
