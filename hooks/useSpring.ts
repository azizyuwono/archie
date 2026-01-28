"use client";

import { useState, useCallback, useRef, useEffect } from "react";

interface SpringConfig {
  stiffness?: number;
  damping?: number;
  mass?: number;
  velocity?: number;
}

interface SpringValue {
  value: number;
  velocity: number;
}

const defaultConfig: Required<SpringConfig> = {
  stiffness: 300,
  damping: 20,
  mass: 1,
  velocity: 0,
};

export function useSpring(
  targetValue: number,
  config: SpringConfig = {}
): [number, (newTarget: number) => void] {
  const mergedConfig = { ...defaultConfig, ...config };
  const { stiffness, damping, mass } = mergedConfig;

  const [currentValue, setCurrentValue] = useState(targetValue);
  const springRef = useRef<SpringValue>({ value: targetValue, velocity: config.velocity || 0 });
  const targetRef = useRef(targetValue);
  const frameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const animateRef = useRef<() => void>(null);

  // Define the animation step
  const step = useCallback(() => {
    const now = performance.now();
    const deltaTime = lastTimeRef.current ? Math.min((now - lastTimeRef.current) / 1000, 0.064) : 0.016;
    lastTimeRef.current = now;

    const spring = springRef.current;
    const target = targetRef.current;

    // Spring physics calculation
    const displacement = spring.value - target;
    const springForce = -stiffness * displacement;
    const dampingForce = -damping * spring.velocity;
    const acceleration = (springForce + dampingForce) / mass;

    spring.velocity += acceleration * deltaTime;
    spring.value += spring.velocity * deltaTime;

    // Check if spring has settled
    const isSettled =
      Math.abs(displacement) < 0.001 && Math.abs(spring.velocity) < 0.001;

    if (isSettled) {
      spring.value = target;
      spring.velocity = 0;
      setCurrentValue(target);
      frameRef.current = null;
      lastTimeRef.current = null;
    } else {
      setCurrentValue(spring.value);
      if (animateRef.current) {
        frameRef.current = requestAnimationFrame(animateRef.current);
      }
    }
  }, [stiffness, damping, mass]);

  // Keep ref up to date
  useEffect(() => {
    animateRef.current = step;
  }, [step]);

  const setTarget = useCallback(
    (newTarget: number) => {
      targetRef.current = newTarget;

      if (frameRef.current === null) {
        lastTimeRef.current = null;
        if (animateRef.current) {
          frameRef.current = requestAnimationFrame(animateRef.current);
        }
      }
    },
    []
  );

  // Update target when prop changes
  useEffect(() => {
    setTarget(targetValue);
  }, [targetValue, setTarget]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  return [currentValue, setTarget];
}

// Preset configurations for common use cases
export const springPresets = {
  snappy: { stiffness: 500, damping: 30 },
  bouncy: { stiffness: 300, damping: 10 },
  smooth: { stiffness: 200, damping: 25 },
  stiff: { stiffness: 700, damping: 40 },
  gentle: { stiffness: 150, damping: 20 },
};
