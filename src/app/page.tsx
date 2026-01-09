"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/poncho/Sidebar";
import ImageUpload from "@/components/poncho/ImageUpload";
import TransformControls from "@/components/poncho/TransformControls";
import PonchoPreview from "@/components/poncho/PonchoPreview";
import { loadTemplate } from "@/lib/templateLoader";
import { Template, Transform } from "@/lib/types";
import { exportPonchoDesign } from "@/lib/exportUtils";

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

  useEffect(() => {
    loadTemplate("default")
      .then((loadedTemplate) => {
        setTemplate(loadedTemplate);
        setFrontTransform(loadedTemplate.front.defaultTransform);
        setBackTransform(loadedTemplate.back.defaultTransform);
      })
      .catch(console.error);
  }, []);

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
      await exportPonchoDesign(
        template,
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

  return (
    <div className="flex min-h-screen bg-[#1f1f1f]">
      <Sidebar />
      <div className="flex-1 rounded-l-3xl bg-white p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="mb-2 text-3xl font-bold text-black">Poncho Design</h1>
            <p className="text-gray-600">
              Upload images to create your own poncho design.
            </p>
          </div>
          <button
            onClick={handleExport}
            className="rounded bg-black px-6 py-3 text-white transition-colors hover:bg-gray-800"
          >
            Export Poncho Design
          </button>
        </div>

        <div className="mb-8 flex gap-8">
          <div className="flex flex-col gap-4">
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
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={baseColor || "#FFFFFF"}
                  onChange={(e) => setBaseColor(e.target.value)}
                  className="h-10 w-20 cursor-pointer rounded border border-gray-300"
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
                    className="rounded bg-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-300"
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

        <div className="flex gap-8">
          <div className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold text-black">Front</h2>
            <PonchoPreview
              sideConfig={template.front}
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
              sideConfig={template.back}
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
    </div>
  );
}
