"use client";

import { useState, useEffect } from "react";

export type NetworkMode = "fast" | "slow" | "offline";

interface NetworkInfo {
  mode: NetworkMode;
  effectiveType: string | null;
  downlink: number | null;
  rtt: number | null;
  saveData: boolean;
}

interface NetworkConnection {
  effectiveType: string;
  downlink: number;
  rtt: number;
  saveData: boolean;
  addEventListener: (type: string, listener: () => void) => void;
  removeEventListener: (type: string, listener: () => void) => void;
}

export function useNetworkAwareness(): NetworkInfo {
  const [info, setInfo] = useState<NetworkInfo>({
    mode: "fast",
    effectiveType: null,
    downlink: null,
    rtt: null,
    saveData: false,
  });

  useEffect(() => {
    const detectNetwork = () => {
      // Offline check
      if (!navigator.onLine) {
        setInfo({
          mode: "offline",
          effectiveType: null,
          downlink: null,
          rtt: null,
          saveData: false,
        });
        return;
      }

      // Network Information API (Chrome/Edge/Android)
      const connection = (navigator as { connection?: NetworkConnection }).connection;

      if (connection) {
        const { effectiveType, downlink, rtt, saveData } = connection;

        let mode: NetworkMode = "fast";

        // Determine network quality
        if (saveData) {
          mode = "slow"; // User explicitly wants data saving
        } else if (effectiveType === "4g" && downlink > 5 && rtt < 100) {
          mode = "fast";
        } else if (
          effectiveType === "2g" ||
          effectiveType === "slow-2g" ||
          rtt > 500 ||
          downlink < 1
        ) {
          mode = "slow";
        } else if (effectiveType === "3g" || rtt > 200) {
          mode = "slow";
        }

        setInfo({
          mode,
          effectiveType,
          downlink,
          rtt,
          saveData,
        });
      } else {
        // Fallback: assume fast if API not available
        setInfo({
          mode: "fast",
          effectiveType: null,
          downlink: null,
          rtt: null,
          saveData: false,
        });
      }
    };

    // Initial detection
    detectNetwork();

    // Listen to online/offline events
    window.addEventListener("online", detectNetwork);
    window.addEventListener("offline", detectNetwork);

    // Listen to connection changes
    const connection = (navigator as { connection?: NetworkConnection }).connection;
    connection?.addEventListener("change", detectNetwork);

    return () => {
      window.removeEventListener("online", detectNetwork);
      window.removeEventListener("offline", detectNetwork);
      connection?.removeEventListener("change", detectNetwork);
    };
  }, []);

  return info;
}

/**
 * Get recommended AI model based on network conditions
 */
export function getNetworkRecommendedModel(networkMode: NetworkMode): string {
  switch (networkMode) {
    case "slow":
      return "gemini-2.5-flash-lite"; // Faster, smaller responses
    case "offline":
      return "none"; // Can't use AI offline
    default:
      return "gemini-2.5-flash"; // Full quality
  }
}

/**
 * Get recommended timeout based on network conditions
 */
export function getNetworkTimeout(networkMode: NetworkMode): number {
  switch (networkMode) {
    case "slow":
      return 120000; // 2 minutes for slow connections
    case "offline":
      return 0;
    default:
      return 90000; // Standard 90s
  }
}
