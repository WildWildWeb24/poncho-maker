"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/poncho/Sidebar";
import ImageUpload from "@/components/poncho/ImageUpload";
import TransformControls from "@/components/poncho/TransformControls";
import PonchoPreview from "@/components/poncho/PonchoPreview";
import { loadTemplate } from "@/lib/templateLoader";
import { Template, Transform } from "@/lib/types";
import { exportPonchoDesign } from "@/lib/exportUtils";

type BrandKey = "azen" | "kahu";

export default function Home() {
  const [template, setTemplate] = useState<Template | null>(null);
  const [frontImageUrl, setFrontImageUrl] = useState<string | null>(null);
  const [backImageUrl, setBackImageUrl] = useState<string | null>(null);
  const [selectedArtwork, setSelectedArtwork] = useState<"front" | "back">("front");
  const [frontTransform, setFrontTransform] = useState<Transform>({
    scale: 1,
    x: 0,
    y: 0,
  });
  const [backTransform, setBackTransform] = useState<Transform>({
    scale: 1,
    x: 0,
    y: 0,
  });
  const [baseColor, setBaseColor] = useState<string | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<BrandKey>("azen");

  useEffect(() => {
    loadTemplate("default")
      .then((loadedTemplate) => {
        setTemplate(loadedTemplate);
        setFrontTransform(loadedTemplate.front.defaultTransform);
        setBackTransform(loadedTemplate.back.defaultTransform);
      })
      .catch(console.error);
  }, []);

  const getBrandOverlayPath = (overlayPath: string) => {
    const segments = overlayPath.split("/");
    if (segments.length === 0) return overlayPath;
    segments[segments.length - 1] = `${selectedBrand}-overlay.png`;
    return segments.join("/");
  };

  const handleFrontImageSelect = (file: File) => {
    const url = URL.createObjectURL(file);
    setFrontImageUrl(url);
  };

  const handleBackImageSelect = (file: File) => {
    const url = URL.createObjectURL(file);
    setBackImageUrl(url);
  };

  const handleExport = async () => {
    if (!template) return;
    try {
      const frontOverlay = getBrandOverlayPath(template.front.overlay);
      const backOverlay = getBrandOverlayPath(template.back.overlay);
      const templateWithOverlay: Template = {
        ...template,
        front: { ...template.front, overlay: frontOverlay },
        back: { ...template.back, overlay: backOverlay },
      };
      await exportPonchoDesign(
        templateWithOverlay,
        frontImageUrl,
        backImageUrl,
        frontTransform,
        backTransform,
        baseColor
      );
    } catch (error) {
      console.error("Export failed:", error);
      alert("Failed to export poncho design. Please try again.");
    }
  };

  if (!template) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#2a2a2a] text-white">
        Loading...
      </div>
    );
  }

  const frontConfig = {
    ...template.front,
    overlay: getBrandOverlayPath(template.front.overlay),
  };
  const backConfig = {
    ...template.back,
    overlay: getBrandOverlayPath(template.back.overlay),
  };

  return (
    <div className="min-h-screen bg-[#1f1f1f] lg:flex">
      <Sidebar
        selectedBrand={selectedBrand}
        onSelectBrand={(brand) => setSelectedBrand(brand)}
      />
      <div className="flex-1 rounded-t-3xl bg-white p-4 lg:rounded-l-3xl lg:rounded-t-none lg:p-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="mb-2 text-3xl font-bold text-black">Poncho Design</h1>
            <p className="text-gray-600">
              Upload images to create your own poncho design.
            </p>
          </div>
        </div>

        <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
          <div className="flex flex-1 flex-col gap-4">
            <ImageUpload
              label="Upload Front Image"
              onImageSelect={handleFrontImageSelect}
            />
            <ImageUpload
              label="Upload Back Image"
              onImageSelect={handleBackImageSelect}
            />
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">
                Base Color
              </label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  type="color"
                  value={baseColor || "#FFFFFF"}
                  onChange={(e) => setBaseColor(e.target.value)}
                  className="h-10 w-full cursor-pointer rounded border border-gray-300 sm:w-24"
                />
                <input
                  type="text"
                  value={baseColor || ""}
                  onChange={(e) => setBaseColor(e.target.value || null)}
                  placeholder="#FFFFFF"
                  className="flex-1 rounded border border-gray-300 px-3 py-2 text-sm"
                />
                {baseColor && (
                  <button
                    onClick={() => setBaseColor(null)}
                    className="rounded bg-gray-200 px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-300"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex-1">
            <TransformControls
              transform={selectedArtwork === "front" ? frontTransform : backTransform}
              onChange={selectedArtwork === "front" ? setFrontTransform : setBackTransform}
              defaultTransform={
                selectedArtwork === "front"
                  ? template.front.defaultTransform
                  : template.back.defaultTransform
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold text-black">Front</h2>
            <PonchoPreview
              sideConfig={frontConfig}
              userImageUrl={frontImageUrl}
              transform={frontTransform}
              baseColor={baseColor}
              width={400}
              height={500}
              isSelected={selectedArtwork === "front"}
              onClick={() => setSelectedArtwork("front")}
            />
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold text-black">Back</h2>
            <PonchoPreview
              sideConfig={backConfig}
              userImageUrl={backImageUrl}
              transform={backTransform}
              baseColor={baseColor}
              width={400}
              height={500}
              isSelected={selectedArtwork === "back"}
              onClick={() => setSelectedArtwork("back")}
            />
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={handleExport}
        className="fixed bottom-6 right-6 z-10 flex items-center gap-2 rounded-full bg-black px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-gray-800"
      >
        <svg
          aria-hidden="true"
          className="h-5 w-5"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 4v12m0 0-4-4m4 4 4-4M4 20h16"
          />
        </svg>
        Download Poncho
      </button>
    </div>
  );
}
