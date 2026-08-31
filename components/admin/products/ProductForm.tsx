"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ProductVariants from "./ProductVariants";
import ProductImageManager from "./ProductImageManager";

interface Category {
  _id: string;
  name: string;
}

import type { ProductFormData } from "@/types/product";

/*interface ProductData {
  _id?: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  images: string[];
  price: string;
  compareAtPrice: string;
  sku: string;
  categoryId: string;
  variants: ProductVariant[];
  inventory: string;
  tags: string[];
  featured: boolean;
  status: "draft" | "active" | "archived";
  seo: {
    title: string;
    description: string;
    keywords: string[];
  };
}*/

interface ProductFormProps {
  product?: ProductFormData;
  categories: Category[];
}

const emptyProduct: ProductFormData = {
  name: "",
  slug: "",
  description: "",
  shortDescription: "",
  images: [],
  price: 0,
  compareAtPrice: 0,
  sku: "",
  categoryId: "",
  variants: [],
  inventory: 0,
  tags: [],
  featured: false,
  status: "draft",
  seo: {
    title: "",
    description: "",
    keywords: [],
  }  
};

export default function ProductForm({
  product,
  categories,
}: ProductFormProps) {
  const router = useRouter();

  const [form, setForm] = useState<ProductFormData>(
    product || emptyProduct
  );

  const [tagInput, setTagInput] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isEditing = Boolean(product?._id);

  useEffect(() => {
    if (product) {
      setForm(product);
    }
  }, [product]);

  function updateField<K extends keyof ProductFormData>(
    field: K,
    value: ProductFormData[K]
  ) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  function generateSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  }

  function handleNameChange(value: string) {
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: isEditing ? prev.slug : generateSlug(value),
    }));
  }

  function addTag() {
    const tag = tagInput.trim();

    if (!tag) return;

    if (form.tags.includes(tag)) {
      setTagInput("");
      return;
    }

    setForm((prev) => ({
      ...prev,
      tags: [...prev.tags, tag],
    }));

    setTagInput("");
  }

  function removeTag(tag: string) {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.filter((item) => item !== tag),
    }));
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const payload = {
        ...form,
        price: Number(form.price),
        compareAtPrice: form.compareAtPrice
          ? Number(form.compareAtPrice)
          : null,
        inventory: Number(form.inventory),
      };

      const response = await fetch(
        isEditing
          ? `/api/products/${product?._id}`
          : "/api/products",
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Something went wrong"
        );
      }

      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">

      {/* Basic Information */}

      <section className="rounded-xl border bg-white p-6">
        <h2 className="text-lg font-semibold">
          Basic Information
        </h2>

        <div className="mt-5 space-y-5">

          <div>
            <label className="mb-2 block text-sm font-medium">
              Product Name
            </label>

            <input
              type="text"
              value={form.name}
              onChange={(e) =>
                handleNameChange(e.target.value)
              }
              required
              className="w-full rounded-lg border px-4 py-3"
              placeholder="Product name"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Slug
            </label>

            <input
              type="text"
              value={form.slug}
              onChange={(e) =>
                updateField("slug", e.target.value)
              }
              required
              className="w-full rounded-lg border px-4 py-3"
              placeholder="product-name"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Short Description
            </label>

            <textarea
              value={form.shortDescription}
              onChange={(e) =>
                updateField(
                  "shortDescription",
                  e.target.value
                )
              }
              rows={3}
              className="w-full rounded-lg border px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Description
            </label>

            <textarea
              value={form.description}
              onChange={(e) =>
                updateField(
                  "description",
                  e.target.value
                )
              }
              required
              rows={8}
              className="w-full rounded-lg border px-4 py-3"
              placeholder="Product description..."
            />
          </div>

        </div>
      </section>

      {/* Images */}

      <section className="rounded-xl border bg-white p-6">
        <h2 className="text-lg font-semibold">
          Product Images
        </h2>

        <div className="mt-5">
          {form.images.map((image, index) => (
            <div
              key={index}
              className="mb-3 flex gap-3"
            >
                <ProductImageManager
                    images={form.images}
                    onChange={(images) =>
                        updateField("images", images)
                    }
                />

              <button
                type="button"
                onClick={() => {
                  updateField(
                    "images",
                    form.images.filter(
                      (_, i) => i !== index
                    )
                  );
                }}
                className="rounded-lg border px-4"
              >
                Remove
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={() =>
              updateField("images", [
                ...form.images,
                "",
              ])
            }
            className="rounded-lg border px-4 py-2"
          >
            + Add Image
          </button>
        </div>
      </section>

      {/* Pricing */}

      <section className="rounded-xl border bg-white p-6">
        <h2 className="text-lg font-semibold">
          Pricing & Inventory
        </h2>

        <div className="mt-5 grid gap-5 md:grid-cols-3">

          <div>
            <label className="mb-2 block text-sm font-medium">
              Price
            </label>

            <input
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(e) =>
                updateField("price", Number(e.target.value))
              }
              required
              className="w-full rounded-lg border px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Compare At Price
            </label>

            <input
              type="number"
              min="0"
              step="0.01"
              value={form.compareAtPrice}
              onChange={(e) =>
                updateField(
                  "compareAtPrice",
                  Number(e.target.value)
                )
              }
              className="w-full rounded-lg border px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              SKU
            </label>

            <input
              type="text"
              value={form.sku}
              onChange={(e) =>
                updateField("sku", e.target.value)
              }
              className="w-full rounded-lg border px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Inventory
            </label>

            <input
              type="number"
              min="0"
              value={form.inventory}
              onChange={(e) =>
                updateField(
                  "inventory",
                  Number(e.target.value)
                )
              }
              className="w-full rounded-lg border px-4 py-3"
            />
          </div>

        </div>
      </section>

        {/* ProductVariants */}

        <section className="rounded-xl border bg-white p-6">
            <ProductVariants
                variants={form.variants}
                onChange={(variants) =>
                updateField("variants", variants)
                }
            />
        </section>

      {/* Category */}

      <section className="rounded-xl border bg-white p-6">
        <h2 className="text-lg font-semibold">
          Category
        </h2>

        <select
          value={form.categoryId.toString()}
          onChange={(e) =>
            updateField(
              "categoryId",
              e.target.value
            )
          }
          required
          className="mt-5 w-full rounded-lg border px-4 py-3"
        >
          <option value="">
            Select category
          </option>

          {categories.map((category) => (
            <option
              key={category._id}
              value={category._id}
            >
              {category.name}
            </option>
          ))}
        </select>
      </section>

      {/* Tags */}

      <section className="rounded-xl border bg-white p-6">
        <h2 className="text-lg font-semibold">
          Tags
        </h2>

        <div className="mt-5 flex gap-3">
          <input
            type="text"
            value={tagInput}
            onChange={(e) =>
              setTagInput(e.target.value)
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTag();
              }
            }}
            className="flex-1 rounded-lg border px-4 py-3"
            placeholder="Enter tag"
          />

          <button
            type="button"
            onClick={addTag}
            className="rounded-lg border px-5"
          >
            Add
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {form.tags.map((tag) => (
            <span
              key={tag}
              className="flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1"
            >
              {tag}

              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="text-sm"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </section>

      {/* Status */}

      <section className="rounded-xl border bg-white p-6">
        <h2 className="text-lg font-semibold">
          Product Status
        </h2>

        <div className="mt-5 space-y-4">

          <select
            value={form.status}
            onChange={(e) =>
              updateField(
                "status",
                e.target.value as ProductFormData["status"]
              )
            }
            className="w-full rounded-lg border px-4 py-3"
          >
            <option value="draft">
              Draft
            </option>

            <option value="active">
              Active
            </option>

            <option value="archived">
              Archived
            </option>
          </select>

          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) =>
                updateField(
                  "featured",
                  e.target.checked
                )
              }
            />

            <span>
              Featured product
            </span>
          </label>

        </div>
      </section>

      {/* SEO */}

      <section className="rounded-xl border bg-white p-6">
        <h2 className="text-lg font-semibold">
          SEO
        </h2>

        <div className="mt-5 space-y-5">

          <div>
            <label className="mb-2 block text-sm font-medium">
              SEO Title
            </label>

            <input
              type="text"
              value={form.seo.title}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  seo: {
                    ...prev.seo,
                    title: e.target.value,
                  },
                }))
              }
              className="w-full rounded-lg border px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              SEO Description
            </label>

            <textarea
              value={form.seo.description}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  seo: {
                    ...prev.seo,
                    description: e.target.value,
                  },
                }))
              }
              rows={4}
              className="w-full rounded-lg border px-4 py-3"
            />
          </div>

        </div>
      </section>    



        {/* Error */}

        {error && (
            <div className="rounded-lg bg-red-50 p-4 text-red-600">
                {error}
            </div>
        )}

      {/* Submit */}

      <div className="flex justify-end gap-3">

        <button
          type="button"
          onClick={() =>
            router.push("/admin/products")
          }
          className="rounded-lg border px-6 py-3"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-black px-6 py-3 text-white disabled:opacity-50"
        >
          {loading
            ? "Saving..."
            : isEditing
            ? "Update Product"
            : "Create Product"}
        </button>

      </div>

    </form>
  );
}