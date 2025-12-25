"use client";

import { useState, useEffect, useMemo } from "react";

export type TimeContext = "morning" | "afternoon" | "evening" | "night";

interface TimeAwareness {
  context: TimeContext;
  hour: number;
  shouldAutoDark: boolean;
  greeting: string;
  productivityHint: string;
}

export function useTimeAwareness(): TimeAwareness {
  const [hour, setHour] = useState(() => new Date().getHours());

  useEffect(() => {
    // Update hour every minute
    const interval = setInterval(() => {
      setHour(new Date().getHours());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  return useMemo(() => {
    const context: TimeContext =
      hour >= 5 && hour < 12
        ? "morning"
        : hour >= 12 && hour < 17
        ? "afternoon"
        : hour >= 17 && hour < 21
        ? "evening"
        : "night";

    const shouldAutoDark = hour >= 20 || hour < 6;

    const greetings: Record<TimeContext, string> = {
      morning: "Good morning! Ready to build something new?",
      afternoon: "Afternoon session! Let's architect.",
      evening: "Evening flow. Deep work time.",
      night: "Night owl mode. Dark theme enabled.",
    };

    const productivityHints: Record<TimeContext, string> = {
      morning: "Peak creativity hours. Great time for new ideas!",
      afternoon: "Focus time. Perfect for detailed PRD work.",
      evening: "Wind down mode. Review and refine.",
      night: "Deep work zone. Minimal distractions.",
    };

    return {
      context,
      hour,
      shouldAutoDark,
      greeting: greetings[context],
      productivityHint: productivityHints[context],
    };
  }, [hour]);
}
