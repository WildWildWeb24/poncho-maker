"use client";

interface ImageUploadProps {
  label: string;
  onImageSelect: (file: File) => void;
}

export default function ImageUpload({ label, onImageSelect }: ImageUploadProps) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      onImageSelect(file);
    }
  };

  return (
    <label className="flex cursor-pointer items-center justify-center rounded bg-black px-6 py-3 text-white transition-colors hover:bg-gray-800">
      <span>{label}</span>
      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </label>
  );
}
