"use client";

import { useCallback, useRef, useEffect, useState } from "react";

interface GestureState {
  isActive: boolean;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  deltaX: number;
  deltaY: number;
  velocityX: number;
  velocityY: number;
  direction: "left" | "right" | "up" | "down" | null;
}

interface SwipeOptions {
  threshold?: number;
  velocityThreshold?: number;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  onSwipeStart?: (state: GestureState) => void;
  onSwipeMove?: (state: GestureState) => void;
  onSwipeEnd?: (state: GestureState) => void;
}

export function useSwipeGesture(options: SwipeOptions = {}) {
  const {
    threshold = 50,
    velocityThreshold = 0.3,
    onSwipeLeft,
    onSwipeRight,
    onSwipeUp,
    onSwipeDown,
    onSwipeStart,
    onSwipeMove,
    onSwipeEnd,
  } = options;

  const [gestureState, setGestureState] = useState<GestureState>({
    isActive: false,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
    deltaX: 0,
    deltaY: 0,
    velocityX: 0,
    velocityY: 0,
    direction: null,
  });

  const stateRef = useRef(gestureState);
  const lastTimeRef = useRef(0);
  const lastPositionRef = useRef({ x: 0, y: 0 });

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      const touch = e.touches[0];
      const now = performance.now();

      const newState: GestureState = {
        isActive: true,
        startX: touch.clientX,
        startY: touch.clientY,
        currentX: touch.clientX,
        currentY: touch.clientY,
        deltaX: 0,
        deltaY: 0,
        velocityX: 0,
        velocityY: 0,
        direction: null,
      };

      stateRef.current = newState;
      lastTimeRef.current = now;
      lastPositionRef.current = { x: touch.clientX, y: touch.clientY };

      setGestureState(newState);
      onSwipeStart?.(newState);
    },
    [onSwipeStart]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!stateRef.current.isActive) return;

      const touch = e.touches[0];
      const now = performance.now();
      const deltaTime = now - lastTimeRef.current;

      const deltaX = touch.clientX - stateRef.current.startX;
      const deltaY = touch.clientY - stateRef.current.startY;

      const velocityX =
        deltaTime > 0
          ? (touch.clientX - lastPositionRef.current.x) / deltaTime
          : 0;
      const velocityY =
        deltaTime > 0
          ? (touch.clientY - lastPositionRef.current.y) / deltaTime
          : 0;

      let direction: GestureState["direction"] = null;
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        direction = deltaX > 0 ? "right" : "left";
      } else {
        direction = deltaY > 0 ? "down" : "up";
      }

      const newState: GestureState = {
        ...stateRef.current,
        currentX: touch.clientX,
        currentY: touch.clientY,
        deltaX,
        deltaY,
        velocityX,
        velocityY,
        direction,
      };

      stateRef.current = newState;
      lastTimeRef.current = now;
      lastPositionRef.current = { x: touch.clientX, y: touch.clientY };

      setGestureState(newState);
      onSwipeMove?.(newState);
    },
    [onSwipeMove]
  );

  const handleTouchEnd = useCallback(() => {
    const state = stateRef.current;
    if (!state.isActive) return;

    const { deltaX, deltaY, velocityX, velocityY, direction } = state;
    const absVelocityX = Math.abs(velocityX);
    const absVelocityY = Math.abs(velocityY);

    // Determine if swipe threshold was met
    const isHorizontalSwipe =
      Math.abs(deltaX) > threshold || absVelocityX > velocityThreshold;
    const isVerticalSwipe =
      Math.abs(deltaY) > threshold || absVelocityY > velocityThreshold;

    if (isHorizontalSwipe && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX > 0) {
        onSwipeRight?.();
      } else {
        onSwipeLeft?.();
      }
    } else if (isVerticalSwipe) {
      if (deltaY > 0) {
        onSwipeDown?.();
      } else {
        onSwipeUp?.();
      }
    }

    const finalState: GestureState = {
      ...state,
      isActive: false,
    };

    stateRef.current = finalState;
    setGestureState(finalState);
    onSwipeEnd?.(finalState);
  }, [
    threshold,
    velocityThreshold,
    onSwipeLeft,
    onSwipeRight,
    onSwipeUp,
    onSwipeDown,
    onSwipeEnd,
  ]);

  const gestureHandlers = {
    onTouchStart: handleTouchStart,
    onTouchMove: handleTouchMove,
    onTouchEnd: handleTouchEnd,
  };

  return {
    gestureState,
    gestureHandlers,
  };
}

// Hook for detecting edge swipes (useful for sidebar)
export function useEdgeSwipe(
  side: "left" | "right" = "left",
  options: {
    edgeWidth?: number;
    threshold?: number;
    onSwipe?: () => void;
  } = {}
) {
  const { edgeWidth = 20, threshold = 50, onSwipe } = options;
  const isFromEdgeRef = useRef(false);

  const { gestureState, gestureHandlers } = useSwipeGesture({
    threshold,
    onSwipeStart: (state) => {
      const viewportWidth = window.innerWidth;
      if (side === "left") {
        isFromEdgeRef.current = state.startX <= edgeWidth;
      } else {
        isFromEdgeRef.current = state.startX >= viewportWidth - edgeWidth;
      }
    },
    onSwipeRight: () => {
      if (side === "left" && isFromEdgeRef.current) {
        onSwipe?.();
      }
    },
    onSwipeLeft: () => {
      if (side === "right" && isFromEdgeRef.current) {
        onSwipe?.();
      }
    },
  });

  return { gestureState, gestureHandlers };
}
