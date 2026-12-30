'use client';

import React, { Component, useEffect, useState } from 'react';

export function useWebGLSupport() {
  const [supported, setSupported] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [isLowPerf, setIsLowPerf] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [checked, setChecked] = useState<boolean>(false);

  useEffect(() => {
    const mobile = window.innerWidth < 768;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nav = navigator as Navigator & { deviceMemory?: number };
    const lowCores = typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4;
    const lowMem = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4;

    setIsMobile(mobile);
    setIsLowPerf(mobile || lowCores || lowMem);
    setReducedMotion(reduced);

    let ok = false;
    try {
      const canvas = document.createElement('canvas');
      const gl =
        canvas.getContext('webgl2', { antialias: false }) ||
        canvas.getContext('webgl', { antialias: false }) ||
        canvas.getContext('experimental-webgl');
      ok = Boolean(gl);
    } catch {
      ok = false;
    }
    setSupported(ok);
    setChecked(true);
  }, []);

  return { supported, isMobile, isLowPerf, reducedMotion, checked };
}

interface ErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class SceneErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    // Gracefully show static fallback without noisy uncaught errors
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
