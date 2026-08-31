"use client";

import { useRef, useState } from "react";

interface ImageUploaderProps {
  value?: string;

  onChange: (url: string) => void;

  folder:
    | "products"
    | "categories"
    | "blog"
    | "users";
}

export default function ImageUploader({
  value,
  onChange,
  folder,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  
  async function uploadFile(
    file: File
  ) {
    setUploading(true);
    setError("");

    try {
      const formData = new FormData();

      formData.append("file", file);
      formData.append("folder", folder);

      const response = await fetch(
        "/api/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Upload failed"
        );
      }

      /**
       * If replacing an existing image,
       * delete the old image AFTER the
       * new upload succeeds.
       */
      if (value) {
        await deleteImage(value);
      }

      onChange(process.env.NEXT_PUBLIC_APP_URL+data.url);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Upload failed"
      );
    } finally {
      setUploading(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  async function deleteImage(
    url: string
  ) {
    try {
      await fetch(
        "/api/upload/delete",
        {
          method: "DELETE",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            url,
          }),
        }
      );
    } catch (error) {
      console.error(
        "Delete image error:",
        error
      );
    }
  }

  async function handleRemove() {
    if (!value) return;

    setDeleting(true);
    setError("");

    try {
      const response = await fetch(
        "/api/upload/delete",
        {
          method: "DELETE",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            url: value,
          }),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Delete failed"
        );
      }

      onChange("");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Delete failed"
      );
    } finally {
      setDeleting(false);
    }
  }

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    uploadFile(file);
  }

  return (
    <div className="space-y-3">

      {value && (
        <div className="relative w-48 overflow-hidden rounded-lg border">

          <img
            src={value}
            alt="Uploaded image"
            className="h-48 w-full object-cover"
          />

          <button
            type="button"
            disabled={deleting}
            onClick={handleRemove}
            className="absolute right-2 top-2 rounded-md bg-black px-3 py-1 text-xs text-white"
          >
            {deleting
              ? "Deleting..."
              : "Remove"}
          </button>

        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
      />

      <button
        type="button"
        disabled={
          uploading || deleting
        }
        onClick={() =>
          inputRef.current?.click()
        }
        className="rounded-lg border px-5 py-3"
      >
        {uploading
          ? "Uploading..."
          : value
          ? "Change Image"
          : "Upload Image"}
      </button>

      <p className="text-xs text-gray-500">
        JPG, PNG, WEBP or GIF. Max 5MB.
        Images are automatically converted
        to WebP.
      </p>

      {error && (
        <p className="text-sm text-red-600">
          {error}
        </p>
      )}

    </div>
  );
}