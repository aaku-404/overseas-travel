
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type TourImageUploadProps = {
  initialImageUrl?: string;
  required?: boolean;
};

export default function TourImageUpload({
  initialImageUrl = "",
  required = false,
}: TourImageUploadProps) {
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState(initialImageUrl);

  useEffect(() => {
    if (!previewUrl.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    setError("");
    if (!file) {
      setPreviewUrl(initialImageUrl);
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please select a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setError("Image size must be 4 MB or less.");
      event.target.value = "";
      return;
    }

    setPreviewUrl(URL.createObjectURL(file));
  }

  return (
    <div>
      <label
        htmlFor="tour-image-upload"
        className="text-sm font-semibold text-navy"
      >
        Upload tour image{required ? " *" : ""}
      </label>

      <input
        id="tour-image-upload"
        name="image_file"
        type="file"
        required={required}
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleUpload}
        className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-navy file:mr-4 file:rounded-md file:border-0 file:bg-orange/10 file:px-3 file:py-2 file:font-semibold file:text-navy disabled:opacity-60"
      />

      <p className="mt-2 text-xs text-slate-500">
        Choose a JPG, PNG, or WebP image up to 4 MB. It will be compressed to
        WebP and saved when you submit the tour.
        {required
          ? " Uploading is required when creating a tour."
          : " Leave this blank to keep the current image."}
      </p>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {previewUrl && (
        <div className="mt-4">
          <p className="mb-2 text-sm font-medium text-slate-600">
            Image preview
          </p>
          <Image
            src={previewUrl}
            alt="Tour preview"
            width={800}
            height={400}
            unoptimized={previewUrl.startsWith("blob:")}
            className="h-48 w-full rounded-xl object-cover"
          />
        </div>
      )}
    </div>
  );
}
