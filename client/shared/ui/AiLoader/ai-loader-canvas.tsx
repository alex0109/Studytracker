// SHARED-UI
"use client";

import { FC } from "react";
import { StudytrackerLoader } from "../studytracker-loader";

export interface AiLoaderCanvasProps {
  loading: boolean;
  onDone?: () => void;
  theme: "light" | "dark";
  size: number | string;
  label: string;
}

// Old laptops and budget phones: few cores or little memory. Read once, in the browser only
const weak = (() => {
  const device = navigator as Navigator & { deviceMemory?: number };
  return (device.hardwareConcurrency ?? 8) <= 4 || (device.deviceMemory ?? 8) <= 4;
})();

// The particle logo, tuned for the device: at modal size ~1200 particles look full, a weak device draws
// half of them at 30 frames a second and only swirls, without the dance
const AiLoaderCanvas: FC<AiLoaderCanvasProps> = ({ loading, onDone, theme, size, label }) => (
  <StudytrackerLoader
    loading={loading}
    onDone={onDone}
    theme={theme}
    size={size}
    label={label}
    particleCount={weak ? 600 : 1200}
    maxFps={weak ? 30 : 60}
    pattern={weak ? "drift" : "dance"}
  />
);

export default AiLoaderCanvas;
