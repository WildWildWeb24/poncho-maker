"use client";

import { Transform } from "@/lib/types";
import TransformSlider from "./TransformSlider";

interface TransformControlsProps {
  transform: Transform;
  onChange: (transform: Transform) => void;
  defaultTransform?: Transform;
}

export default function TransformControls({
  transform,
  onChange,
  defaultTransform = { scale: 1, x: 0, y: 0 },
}: TransformControlsProps) {
  const handleScaleChange = (scale: number) => {
    onChange({ ...transform, scale });
  };

  const handleXChange = (x: number) => {
    onChange({ ...transform, x });
  };

  const handleYChange = (y: number) => {
    onChange({ ...transform, y });
  };

  const handleReset = () => {
    onChange(defaultTransform);
  };

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-gray-50 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-lg font-semibold text-black">Transform</h3>
        <button
          onClick={handleReset}
          className="rounded bg-gray-200 px-3 py-1.5 text-sm text-black transition-colors hover:bg-gray-300"
        >
          Reset
        </button>
      </div>
      <TransformSlider
        label="Scale"
        value={transform.scale}
        min={0.01}
        max={3}
        step={0.01}
        onChange={handleScaleChange}
      />
      <TransformSlider
        label="X Axis"
        value={transform.x}
        min={-500}
        max={500}
        step={1}
        onChange={handleXChange}
      />
      <TransformSlider
        label="Y Axis"
        value={transform.y}
        min={-500}
        max={500}
        step={1}
        onChange={handleYChange}
      />
    </div>
  );
}
