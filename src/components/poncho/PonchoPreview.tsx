"use client";

import { useEffect, useRef, useState } from "react";
import { Stage, Layer, Image as KonvaImage, Group, Rect } from "react-konva";
import { KonvaEventObject } from "konva/lib/Node";
import { Transform, SideConfig } from "@/lib/types";
import { useElementSize } from "@/lib/useElementSize";

interface PonchoPreviewProps {
  sideConfig: SideConfig;
  userImageUrl: string | null;
  transform: Transform;
  baseColor?: string | null;
  width?: number;
  height?: number;
  stageRef?: React.RefObject<any>;
  isSelected?: boolean;
  onClick?: () => void;
}

type Gesture =
  | {
      type: "pan";
      startX: number;
      startY: number;
      baseX: number;
      baseY: number;
    }
  | {
      type: "pinch";
      startDist: number;
      startCenter: { x: number; y: number };
      baseScale: number;
      baseX: number;
      baseY: number;
    };

export default function PonchoPreview({
  sideConfig,
  userImageUrl,
  transform,
  baseColor,
  width = 400,
  height = 500,
  stageRef: externalStageRef,
  isSelected = false,
  onClick,
}: PonchoPreviewProps) {
  const [baseImage, setBaseImage] = useState<HTMLImageElement | null>(null);
  const [maskImage, setMaskImage] = useState<HTMLImageElement | null>(null);
  const [overlayImage, setOverlayImage] = useState<HTMLImageElement | null>(null);
  const [userImage, setUserImage] = useState<HTMLImageElement | null>(null);
  const [gesture, setGesture] = useState<Gesture | null>(null);
  const internalStageRef = useRef<any>(null);
  const stageRef = externalStageRef || internalStageRef;
  const { ref: containerRef, width: containerWidth } = useElementSize<HTMLDivElement>();

  const aspectRatio = height / width;
  const minWidth = 260;
  const maxWidth = 520;
  const stageWidth = Math.min(
    Math.max(containerWidth || width, minWidth),
    maxWidth
  );
  const stageHeight = Math.round(stageWidth * aspectRatio);
  const sizeRatio = stageWidth / width;

  const clamp = (value: number, min: number, max: number) =>
    Math.min(max, Math.max(min, value));

  const distance = (a: Touch, b: Touch) =>
    Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);

  const midpoint = (a: Touch, b: Touch) => ({
    x: (a.clientX + b.clientX) / 2,
    y: (a.clientY + b.clientY) / 2,
  });

  const handleTouchStart = (evt: KonvaEventObject<TouchEvent>) => {
    const touches = evt.evt.touches;
    if (!touches || touches.length === 0) return;

    if (touches.length === 1) {
      const t = touches[0];
      setGesture({
        type: "pan",
        startX: t.clientX,
        startY: t.clientY,
        baseX: transform.x,
        baseY: transform.y,
      });
    } else if (touches.length >= 2) {
      const [a, b] = touches;
      setGesture({
        type: "pinch",
        startDist: distance(a, b),
        startCenter: midpoint(a, b),
        baseScale: transform.scale,
        baseX: transform.x,
        baseY: transform.y,
      });
    }
  };

  const handleTouchMove = (evt: KonvaEventObject<TouchEvent>) => {
    const touches = evt.evt.touches;
    if (!touches || !gesture) return;
    evt.evt.preventDefault();

    if (gesture.type === "pan" && touches.length === 1) {
      const t = touches[0];
      const deltaX = (t.clientX - gesture.startX) / sizeRatio;
      const deltaY = (t.clientY - gesture.startY) / sizeRatio;
      onClick?.(); // keep selection behavior on interaction
      onChange({
        ...transform,
        x: gesture.baseX + deltaX,
        y: gesture.baseY + deltaY,
      });
    } else if (gesture.type === "pinch" && touches.length >= 2) {
      const [a, b] = touches;
      const newDist = distance(a, b);
      const ratio = newDist / gesture.startDist;
      const newScale = clamp(gesture.baseScale * ratio, 0.1, 4);
      const newCenter = midpoint(a, b);
      const deltaX = (newCenter.x - gesture.startCenter.x) / sizeRatio;
      const deltaY = (newCenter.y - gesture.startCenter.y) / sizeRatio;
      onClick?.();
      onChange({
        ...transform,
        scale: newScale,
        x: gesture.baseX + deltaX,
        y: gesture.baseY + deltaY,
      });
    }
  };

  const handleTouchEnd = () => {
    setGesture(null);
  };


  // Load base image
  useEffect(() => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = sideConfig.base;
    img.onload = () => setBaseImage(img);
  }, [sideConfig.base]);

  // Load mask image
  useEffect(() => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = sideConfig.mask;
    img.onload = () => setMaskImage(img);
  }, [sideConfig.mask]);

  // Load overlay image
  useEffect(() => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = sideConfig.overlay;
    img.onload = () => setOverlayImage(img);
  }, [sideConfig.overlay]);

  // Load user image
  useEffect(() => {
    if (!userImageUrl) {
      setUserImage(null);
      return;
    }
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = userImageUrl;
    img.onload = () => setUserImage(img);
  }, [userImageUrl]);

  return (
    <div className="flex flex-col gap-2">
      <div
        ref={containerRef}
        className={`w-full cursor-pointer border-2 transition-colors ${
          isSelected ? "border-blue-500" : "border-gray-300"
        }`}
        onClick={onClick}
        style={{ touchAction: "none" }}
      >
        <Stage
          width={stageWidth}
          height={stageHeight}
          ref={stageRef}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
        >
          <Layer>
            {/* Base layer */}
            {baseImage && (
              <KonvaImage
                image={baseImage}
                width={stageWidth}
                height={stageHeight}
                x={0}
                y={0}
              />
            )}

            {/* Base color layer with mask */}
            {baseColor && maskImage && (
              <Group>
                <Rect
                  x={0}
                  y={0}
                  width={stageWidth}
                  height={stageHeight}
                  fill={baseColor}
                />
                <KonvaImage
                  image={maskImage}
                  width={stageWidth}
                  height={stageHeight}
                  x={0}
                  y={0}
                  globalCompositeOperation="destination-in"
                />
              </Group>
            )}

            {/* User image with transform and mask */}
            {userImage && maskImage && (
              <Group>
                <KonvaImage
                  image={userImage}
                  x={stageWidth / 2 + transform.x * sizeRatio}
                  y={stageHeight / 2 + transform.y * sizeRatio}
                  scaleX={transform.scale * sizeRatio}
                  scaleY={transform.scale * sizeRatio}
                  offsetX={userImage.width / 2}
                  offsetY={userImage.height / 2}
                />
                <KonvaImage
                  image={maskImage}
                  width={stageWidth}
                  height={stageHeight}
                  x={0}
                  y={0}
                  globalCompositeOperation="destination-in"
                />
              </Group>
            )}

            {/* Overlay layer */}
            {overlayImage && (
              <KonvaImage
                image={overlayImage}
                width={stageWidth}
                height={stageHeight}
                x={0}
                y={0}
              />
            )}
          </Layer>
        </Stage>
      </div>
    </div>
  );
}
