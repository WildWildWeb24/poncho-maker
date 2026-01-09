"use client";

import { useEffect, useRef, useState } from "react";
import { Stage, Layer, Image as KonvaImage, Group, Rect } from "react-konva";
import { Transform, SideConfig } from "@/lib/types";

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
  const internalStageRef = useRef<any>(null);
  const stageRef = externalStageRef || internalStageRef;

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
        className={`cursor-pointer border-2 transition-colors ${
          isSelected ? "border-blue-500" : "border-gray-300"
        }`}
        onClick={onClick}
      >
        <Stage width={width} height={height} ref={stageRef}>
        <Layer>
          {/* Base layer */}
          {baseImage && (
            <KonvaImage
              image={baseImage}
              width={width}
              height={height}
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
                width={width}
                height={height}
                fill={baseColor}
              />
              <KonvaImage
                image={maskImage}
                width={width}
                height={height}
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
                x={width / 2 + transform.x}
                y={height / 2 + transform.y}
                scaleX={transform.scale}
                scaleY={transform.scale}
                offsetX={userImage.width / 2}
                offsetY={userImage.height / 2}
              />
              <KonvaImage
                image={maskImage}
                width={width}
                height={height}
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
              width={width}
              height={height}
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
