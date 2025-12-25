/**
 * Skeleton Loading Component
 * 
 * Beautiful shimmer loading state for content placeholders.
 * Provides better UX than simple spinners.
 */

import { cn } from "@/lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
    /**
     * Variant of skeleton - affects background color
     */
    variant?: 'default' | 'card' | 'text';

    /**
     * Whether to use dark mode styling (for light backgrounds)
     */
    dark?: boolean;
}

export function Skeleton({
    className,
    variant = 'default',
    dark = false,
    ...props
}: SkeletonProps) {
    return (
        <div
            className={cn(
                "rounded-lg",
                {
                    // Default skeleton - medium opacity
                    "bg-zinc-200/50 dark:bg-zinc-800/50": variant === 'default' && !dark,

                    // Card skeleton - lighter, more subtle
                    "bg-zinc-100/50 dark:bg-zinc-900/50": variant === 'card' && !dark,

                    // Text skeleton - thinner, fits inline
                    "bg-zinc-200/40 dark:bg-zinc-800/40 h-4": variant === 'text' && !dark,

                    // Dark mode override
                    "bg-zinc-800/50": dark,
                },
                // Shimmer animation
                "animate-pulse",
                "relative overflow-hidden",
                "before:absolute before:inset-0",
                "before:bg-gradient-to-r before:from-transparent before:via-white/10 before:to-transparent",
                "dark:before:via-white/5",
                "before:animate-shimmer",
                className
            )}
            {...props}
        />
    );
}

/**
 * Skeleton variants for common use cases
 */
export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
    return (
        <div className={cn("space-y-2", className)}>
            {Array.from({ length: lines }).map((_, i) => (
                <Skeleton
                    key={i}
                    variant="text"
                    className={cn(
                        i === lines - 1 ? "w-4/5" : "w-full" // Last line shorter
                    )}
                />
            ))}
        </div>
    );
}

export function SkeletonCard({ className }: { className?: string }) {
    return (
        <div className={cn("space-y-4 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800", className)}>
            <Skeleton className="h-8 w-3/4" />
            <SkeletonText lines={3} />
        </div>
    );
}

export function SkeletonButton({ className }: { className?: string }) {
    return <Skeleton className={cn("h-10 w-32 rounded-lg", className)} />;
}

export function SkeletonAvatar({ className }: { className?: string }) {
    return <Skeleton className={cn("h-12 w-12 rounded-full", className)} />;
}

/**
 * Pulsing dots for inline loading states
 */
export function SkeletonDots({ className }: { className?: string }) {
    return (
        <div className={cn("flex items-center gap-1", className)}>
            <Skeleton className="h-2 w-2 rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
            <Skeleton className="h-2 w-2 rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
            <Skeleton className="h-2 w-2 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
        </div>
    );
}
