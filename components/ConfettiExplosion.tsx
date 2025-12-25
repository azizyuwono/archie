"use client";

import { useCallback, useEffect, useRef } from "react";
import confetti from "canvas-confetti";

interface ConfettiExplosionProps {
    trigger: boolean;
    onComplete?: () => void;
    colors?: string[];
    particleCount?: number;
    origin?: { x: number; y: number };
}

export function ConfettiExplosion({
    trigger,
    onComplete,
    colors = ["#7C3AED", "#EC4899", "#10B981", "#F59E0B", "#0EA5E9"],
    particleCount = 50,
    origin = { x: 0.5, y: 0.6 },
}: ConfettiExplosionProps) {
    const hasFired = useRef(false);

    useEffect(() => {
        if (trigger && !hasFired.current) {
            hasFired.current = true;

            const duration = 2000;
            const end = Date.now() + duration;

            const frame = () => {
                confetti({
                    particleCount: Math.floor(particleCount / 10),
                    angle: 60,
                    spread: 55,
                    origin: { x: origin.x - 0.1, y: origin.y },
                    colors,
                    ticks: 100,
                    gravity: 1.2,
                    scalar: 1.2,
                    drift: 0,
                });

                confetti({
                    particleCount: Math.floor(particleCount / 10),
                    angle: 120,
                    spread: 55,
                    origin: { x: origin.x + 0.1, y: origin.y },
                    colors,
                    ticks: 100,
                    gravity: 1.2,
                    scalar: 1.2,
                    drift: 0,
                });

                if (Date.now() < end) {
                    requestAnimationFrame(frame);
                } else {
                    onComplete?.();
                }
            };

            // Initial burst
            confetti({
                particleCount: particleCount,
                spread: 100,
                origin,
                colors,
                ticks: 150,
                gravity: 0.8,
                scalar: 1.5,
            });

            setTimeout(frame, 250);
        }
    }, [trigger, particleCount, origin, colors, onComplete]);

    // Reset when trigger becomes false
    useEffect(() => {
        if (!trigger) {
            hasFired.current = false;
        }
    }, [trigger]);

    return null;
}

// Utility function for imperative confetti
export function fireConfetti(options?: {
    x?: number;
    y?: number;
    colors?: string[];
    particleCount?: number;
}) {
    const {
        x = 0.5,
        y = 0.6,
        colors = ["#7C3AED", "#EC4899", "#10B981", "#F59E0B", "#0EA5E9"],
        particleCount = 50,
    } = options || {};

    confetti({
        particleCount,
        spread: 100,
        origin: { x, y },
        colors,
        ticks: 150,
        gravity: 0.8,
        scalar: 1.5,
    });

    // Secondary bursts
    setTimeout(() => {
        confetti({
            particleCount: Math.floor(particleCount / 3),
            angle: 60,
            spread: 55,
            origin: { x: x - 0.1, y },
            colors,
        });
        confetti({
            particleCount: Math.floor(particleCount / 3),
            angle: 120,
            spread: 55,
            origin: { x: x + 0.1, y },
            colors,
        });
    }, 150);
}
