import { Template, Transform, SideConfig } from "./types";
import { createImageFromUrl } from "./canvasUtils";

/**
 * Exports the artwork (user image) with the mask applied
 * The result will have transparent background where the mask doesn't apply
 */
export async function exportArtworkWithMask(
  sideConfig: SideConfig,
  userImageUrl: string | null,
  transform: Transform,
  exportWidth: number,
  exportHeight: number,
  previewWidth: number = 400,
  previewHeight: number = 500
): Promise<HTMLCanvasElement | null> {
  if (!userImageUrl) return null;

  const canvas = document.createElement("canvas");
  canvas.width = exportWidth;
  canvas.height = exportHeight;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) throw new Error("Could not get canvas context");

  // Clear canvas to ensure transparency
  ctx.clearRect(0, 0, exportWidth, exportHeight);

  // Use a single scale factor so movement/scale matches the preview
  const scaleFactor = exportWidth / previewWidth;

  // Load mask and user image
  const [maskImage, userImage] = await Promise.all([
    createImageFromUrl(sideConfig.mask),
    createImageFromUrl(userImageUrl),
  ]);

  // Create a temporary canvas for the user image
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = exportWidth;
  tempCanvas.height = exportHeight;
  const tempCtx = tempCanvas.getContext("2d", { alpha: true });
  if (!tempCtx) throw new Error("Could not get temp canvas context");

  // Clear temp canvas
  tempCtx.clearRect(0, 0, exportWidth, exportHeight);

  // Scale transform coordinates from preview to export dimensions
  const scaledTransformX = transform.x * scaleFactor;
  const scaledTransformY = transform.y * scaleFactor;

  // Calculate transformed position (matching Konva's behavior)
  const imageCenterX = exportWidth / 2 + scaledTransformX;
  const imageCenterY = exportHeight / 2 + scaledTransformY;
  
  // Calculate the scaled dimensions (scale is proportional to export size)
  const effectiveScale = transform.scale * scaleFactor;
  const scaledWidth = userImage.width * effectiveScale;
  const scaledHeight = userImage.height * effectiveScale;
  
  // Position the image so its center is at the calculated position
  const x = imageCenterX - scaledWidth / 2;
  const y = imageCenterY - scaledHeight / 2;

  // Draw user image on temp canvas
  tempCtx.drawImage(
    userImage,
    x,
    y,
    scaledWidth,
    scaledHeight
  );

  // Apply mask to temp canvas - this will make areas outside the mask transparent
  tempCtx.save();
  tempCtx.globalCompositeOperation = "destination-in";
  tempCtx.drawImage(maskImage, 0, 0, exportWidth, exportHeight);
  tempCtx.restore();

  // Draw the masked image to the main canvas
  ctx.drawImage(tempCanvas, 0, 0);

  return canvas;
}

export async function exportPonchoSide(
  sideConfig: SideConfig,
  userImageUrl: string | null,
  transform: Transform,
  exportWidth: number,
  exportHeight: number,
  baseColor?: string | null,
  previewWidth: number = 400,
  previewHeight: number = 500
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  canvas.width = exportWidth;
  canvas.height = exportHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not get canvas context");

  // Use a single scale factor so movement/scale matches the preview
  // Anchored to preview width (400px) just like the UI stage
  const scaleFactor = exportWidth / previewWidth;

  // Load all images
  const [baseImage, maskImage, overlayImage, userImage] = await Promise.all([
    createImageFromUrl(sideConfig.base),
    createImageFromUrl(sideConfig.mask),
    createImageFromUrl(sideConfig.overlay),
    userImageUrl ? createImageFromUrl(userImageUrl) : Promise.resolve(null),
  ]);

  // Draw base layer
  ctx.drawImage(baseImage, 0, 0, exportWidth, exportHeight);

  // Draw base color layer with mask
  if (baseColor && maskImage) {
    // Create a temporary canvas for the color layer
    const colorCanvas = document.createElement("canvas");
    colorCanvas.width = exportWidth;
    colorCanvas.height = exportHeight;
    const colorCtx = colorCanvas.getContext("2d", { alpha: true });
    if (!colorCtx) throw new Error("Could not get color canvas context");

    // Fill with the selected color
    colorCtx.fillStyle = baseColor;
    colorCtx.fillRect(0, 0, exportWidth, exportHeight);

    // Apply mask using destination-in composite operation
    colorCtx.save();
    colorCtx.globalCompositeOperation = "destination-in";
    colorCtx.drawImage(maskImage, 0, 0, exportWidth, exportHeight);
    colorCtx.restore();

    // Draw the masked color layer to the main canvas using source-over to blend properly
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(colorCanvas, 0, 0);
    ctx.restore();
  }

  // Draw user image with transform and mask
  if (userImage && maskImage && userImage.complete && userImage.naturalWidth > 0) {
    // Create a temporary canvas for masking
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = exportWidth;
    tempCanvas.height = exportHeight;
    const tempCtx = tempCanvas.getContext("2d", { alpha: true });
    if (!tempCtx) throw new Error("Could not get temp canvas context");

    // Clear temp canvas to ensure transparency
    tempCtx.clearRect(0, 0, exportWidth, exportHeight);

    // Scale transform coordinates from preview to export dimensions
    const scaledTransformX = transform.x * scaleFactor;
    const scaledTransformY = transform.y * scaleFactor;

    // Calculate transformed position (matching Konva's behavior)
    // In Konva: x = width/2 + transform.x with offsetX = image.width/2
    // This means the center of the image is at (width/2 + transform.x, height/2 + transform.y)
    const imageCenterX = exportWidth / 2 + scaledTransformX;
    const imageCenterY = exportHeight / 2 + scaledTransformY;
    
    // Calculate the scaled dimensions (scale is also proportional to export size)
    const effectiveScale = transform.scale * scaleFactor;
    const scaledWidth = userImage.width * effectiveScale;
    const scaledHeight = userImage.height * effectiveScale;
    
    // Position the image so its center is at the calculated position
    const x = imageCenterX - scaledWidth / 2;
    const y = imageCenterY - scaledHeight / 2;

    // Draw user image on temp canvas with source-over to ensure it's visible
    tempCtx.save();
    tempCtx.globalCompositeOperation = "source-over";
    tempCtx.drawImage(
      userImage,
      0,
      0,
      userImage.width,
      userImage.height,
      x,
      y,
      scaledWidth,
      scaledHeight
    );
    tempCtx.restore();

    // Apply mask - this will make areas outside the mask transparent
    tempCtx.save();
    tempCtx.globalCompositeOperation = "destination-in";
    tempCtx.drawImage(maskImage, 0, 0, exportWidth, exportHeight);
    tempCtx.restore();

    // Draw masked image to main canvas (on top of base and color layers)
    // Use source-over to ensure it's drawn on top
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(tempCanvas, 0, 0);
    ctx.restore();
  }

  // Draw overlay layer
  ctx.drawImage(overlayImage, 0, 0, exportWidth, exportHeight);

  return canvas;
}

/**
 * Helper function to download a canvas as a PNG file
 * Returns a promise that resolves after the download is triggered
 */
function downloadCanvas(canvas: HTMLCanvasElement, filename: string): Promise<void> {
  return new Promise((resolve) => {
    // Use 'image/png' type to ensure transparency is preserved
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          resolve();
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        // Small delay to ensure browser processes the download
        setTimeout(resolve, 100);
      },
      "image/png",
      1.0 // Maximum quality
    );
  });
}

export async function exportPonchoDesign(
  template: Template,
  frontImageUrl: string | null,
  backImageUrl: string | null,
  frontTransform: Transform,
  backTransform: Transform,
  baseColor?: string | null
): Promise<void> {
  const exportWidth = template.export.width;
  const exportHeight = template.export.height;
  const timestamp = Date.now();

  // Export front and back poncho designs
  const frontCanvas = await exportPonchoSide(
    template.front,
    frontImageUrl,
    frontTransform,
    exportWidth,
    exportHeight,
    baseColor
  );

  const backCanvas = await exportPonchoSide(
    template.back,
    backImageUrl,
    backTransform,
    exportWidth,
    exportHeight,
    baseColor
  );

  // Download full poncho design (combined front and back)
  const combinedCanvas = document.createElement("canvas");
  combinedCanvas.width = exportWidth * 2;
  combinedCanvas.height = exportHeight;
  const combinedCtx = combinedCanvas.getContext("2d");
  if (!combinedCtx) throw new Error("Could not get combined canvas context");

  // Draw front on left, back on right
  combinedCtx.drawImage(frontCanvas, 0, 0);
  combinedCtx.drawImage(backCanvas, exportWidth, 0);

  // Download single design file (combined front and back)
  await downloadCanvas(combinedCanvas, `poncho-design-${timestamp}.png`);
}
