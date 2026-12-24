'use client';

import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ReactLenis, useLenis } from 'lenis/react';

function ScrollTriggerSync() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
  }, []);

  useLenis(() => ScrollTrigger.update());
  return null;
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis root options={{ lerp: 0.1, smoothWheel: true, respectReducedMotion: true }}>
      <ScrollTriggerSync />
      {children}
    </ReactLenis>
  );
}
