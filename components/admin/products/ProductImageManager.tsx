"use client";

import ImageUploader from "../common/ImageUploader";

interface ProductImageManagerProps {
  images: string[];
  onChange: (images: string[]) => void;
}

export default function ProductImageManager({
  images,
  onChange,
}: ProductImageManagerProps) {
  function addImage(url: string) {
    if (!url) return;

    onChange([
      ...images,
      url,
    ]);
  }

  function updateImage(
    index: number,
    url: string
  ) {
    const updated = [...images];

    updated[index] = url;

    onChange(updated);
  }

  function removeImage(index: number) {
    onChange(
      images.filter(
        (_, imageIndex) =>
          imageIndex !== index
      )
    );
  }

  return (
    <div className="space-y-6">

      {images.map((image, index) => (
        <div
          key={`${image}-${index}`}
          className="rounded-xl border p-4"
        >

          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-medium">
              Image {index + 1}
            </h3>

            <button
              type="button"
              onClick={() =>
                removeImage(index)
              }
              className="text-sm text-red-600"
            >
              Remove
            </button>
          </div>

          <ImageUploader
            value={image}
            folder="products"
            onChange={(url) =>
              updateImage(index, url)
            }
          />

        </div>
      ))}

      <button
        type="button"
        onClick={() => addImage("")}
        className="rounded-lg border px-5 py-3"
      >
        + Add Product Image
      </button>

    </div>
  );
}