"use client";

import React from "react";

export const AuroraBackground = React.memo(function AuroraBackground() {
    return (
        <div className="fixed inset-0 z-0 pointer-events-none aurora-container">
            {/* 1. Main Anchor (Top Left) - Violet */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-[hsl(var(--aurora-1))] opacity-30 blur-[100px] animate-aurora-morph mix-blend-screen dark:mix-blend-screen will-change-transform translate-z-0 aurora-blob" />

            {/* 2. Secondary Anchor (Bottom Right) - Fuchsia */}
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-[hsl(var(--aurora-2))] opacity-25 blur-[100px] animate-aurora-morph mix-blend-screen dark:mix-blend-screen will-change-transform translate-z-0 aurora-blob" style={{ animationDelay: "-5s", animationDirection: "reverse" }} />

            {/* 3. Floating Accent (Center Right) - Cyan */}
            <div className="absolute top-[20%] right-[10%] w-[35%] h-[35%] rounded-full bg-[hsl(var(--aurora-3))] opacity-20 blur-[80px] animate-aurora-drift mix-blend-screen dark:mix-blend-screen will-change-transform translate-z-0 aurora-blob-secondary" />

            {/* 4. Deep Depth (Bottom Left) - Indigo */}
            <div className="absolute bottom-[20%] left-[10%] w-[40%] h-[40%] rounded-full bg-[hsl(var(--aurora-4))] opacity-20 blur-[90px] animate-aurora-drift mix-blend-screen dark:mix-blend-screen will-change-transform translate-z-0 aurora-blob-secondary" style={{ animationDelay: "-10s" }} />
        </div>
    );
});
