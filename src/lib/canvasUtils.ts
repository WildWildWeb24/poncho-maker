import { Template, Transform } from "./types";

export function createImageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

export function applyTransformToImage(
  image: HTMLImageElement,
  transform: Transform,
  canvasWidth: number,
  canvasHeight: number
): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  const scaledWidth = image.width * transform.scale;
  const scaledHeight = image.height * transform.scale;
  const x = canvasWidth / 2 + transform.x - scaledWidth / 2;
  const y = canvasHeight / 2 + transform.y - scaledHeight / 2;

  return {
    x,
    y,
    width: scaledWidth,
    height: scaledHeight,
  };
}
