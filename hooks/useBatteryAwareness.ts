"use client";

import { useState, useEffect } from "react";

interface BatteryInfo {
  level: number | null; // 0-1
  charging: boolean | null;
  isLowPower: boolean;
  chargingTime: number | null;
  dischargingTime: number | null;
}

interface BatteryManager {
  level: number;
  charging: boolean;
  chargingTime: number;
  dischargingTime: number;
  addEventListener: (type: string, listener: () => void) => void;
  removeEventListener: (type: string, listener: () => void) => void;
}

export function useBatteryAwareness(): BatteryInfo {
  const [battery, setBattery] = useState<BatteryInfo>({
    level: null,
    charging: null,
    isLowPower: false,
    chargingTime: null,
    dischargingTime: null,
  });

  useEffect(() => {
    let batteryManager: BatteryManager | null = null;

    const updateBattery = () => {
      if (!batteryManager) return;

      const isLowPower =
        batteryManager.level < 0.2 && !batteryManager.charging;

      setBattery({
        level: batteryManager.level,
        charging: batteryManager.charging,
        isLowPower,
        chargingTime: batteryManager.chargingTime,
        dischargingTime: batteryManager.dischargingTime,
      });
    };

    // Battery API (if available)
    const nav = navigator as {
      getBattery?: () => Promise<BatteryManager>;
    };

    if (nav.getBattery) {
      nav.getBattery().then((bm) => {
        batteryManager = bm;
        updateBattery();

        // Listen to battery events
        bm.addEventListener("levelchange", updateBattery);
        bm.addEventListener("chargingchange", updateBattery);
      }).catch(() => {
        // Battery API not available or denied
      });
    }

    return () => {
      if (batteryManager) {
        batteryManager.removeEventListener("levelchange", updateBattery);
        batteryManager.removeEventListener("chargingchange", updateBattery);
      }
    };
  }, []);

  return battery;
}

/**
 * Apply low-power optimizations
 */
export function applyLowPowerMode(isLowPower: boolean): void {
  if (typeof document === "undefined") return;

  if (isLowPower) {
    document.body.classList.add("low-power-mode");
  } else {
    document.body.classList.remove("low-power-mode");
  }
}
