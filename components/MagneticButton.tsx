"use client";

import { useRef, useState, useCallback, ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

interface MagneticButtonProps {
    children: ReactNode;
    className?: string;
    magneticStrength?: number;
    onClick?: () => void;
    disabled?: boolean;
    variant?: "default" | "outline" | "ghost";
    size?: "sm" | "md" | "lg";
}

export function MagneticButton({
    children,
    className = "",
    magneticStrength = 0.4,
    onClick,
    disabled = false,
    variant = "default",
    size = "md",
}: MagneticButtonProps) {
    const buttonRef = useRef<HTMLButtonElement>(null);
    const [isHovered, setIsHovered] = useState(false);

    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const springConfig = { damping: 15, stiffness: 300 };
    const springX = useSpring(x, springConfig);
    const springY = useSpring(y, springConfig);

    const handleMouseMove = useCallback(
        (e: React.MouseEvent<HTMLButtonElement>) => {
            if (!buttonRef.current || disabled) return;

            const rect = buttonRef.current.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            const distanceX = e.clientX - centerX;
            const distanceY = e.clientY - centerY;

            x.set(distanceX * magneticStrength);
            y.set(distanceY * magneticStrength);
        },
        [magneticStrength, x, y, disabled]
    );

    const handleMouseLeave = useCallback(() => {
        x.set(0);
        y.set(0);
        setIsHovered(false);
    }, [x, y]);

    const handleMouseEnter = useCallback(() => {
        if (!disabled) setIsHovered(true);
    }, [disabled]);

    const sizeClasses = {
        sm: "px-3 py-1.5 text-sm",
        md: "px-4 py-2 text-base",
        lg: "px-6 py-3 text-lg",
    };

    const variantClasses = {
        default: cn(
            "bg-gradient-to-r from-violet-600 to-fuchsia-600",
            "hover:from-violet-700 hover:to-fuchsia-700",
            "text-white shadow-lg shadow-violet-500/25"
        ),
        outline: cn(
            "border-2 border-violet-300 dark:border-violet-700 bg-transparent",
            "hover:border-violet-400 dark:hover:border-violet-500 hover:bg-violet-50 dark:hover:bg-violet-900/30",
            "text-violet-700 dark:text-violet-300"
        ),
        ghost: cn(
            "bg-transparent hover:bg-violet-50 dark:hover:bg-violet-900/30",
            "text-violet-700 dark:text-violet-300"
        ),
    };

    return (
        <motion.button
            ref={buttonRef}
            className={cn(
                "relative rounded-xl font-semibold transition-colors",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "focus:outline-none focus:ring-2 focus:ring-violet-400 focus:ring-offset-2",
                sizeClasses[size],
                variantClasses[variant],
                className
            )}
            style={{
                x: springX,
                y: springY,
            }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onMouseEnter={handleMouseEnter}
            onClick={onClick}
            disabled={disabled}
            whileTap={{ scale: disabled ? 1 : 0.97 }}
            transition={{ type: "spring", damping: 10, stiffness: 400 }}
        >
            {/* Glow effect on hover */}
            <motion.div
                className="absolute inset-0 rounded-xl bg-violet-400/20 blur-xl -z-10"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{
                    opacity: isHovered && !disabled ? 1 : 0,
                    scale: isHovered && !disabled ? 1.2 : 0.8,
                }}
                transition={{ duration: 0.3 }}
            />

            {/* Shimmer effect */}
            <motion.div
                className="absolute inset-0 rounded-xl overflow-hidden -z-10"
                initial={{ opacity: 0 }}
                animate={{ opacity: isHovered && !disabled ? 1 : 0 }}
            >
                <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                    animate={{
                        x: isHovered ? ["100%", "-100%"] : "100%",
                    }}
                    transition={{
                        duration: 1,
                        repeat: Infinity,
                        repeatDelay: 1,
                    }}
                />
            </motion.div>

            {children}
        </motion.button>
    );
}
