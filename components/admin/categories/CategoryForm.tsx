"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import ImageUploader from "@/components/admin/common/ImageUploader";

interface Category {
  _id?: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  parentId: string | null;
  status: "active" | "draft";
  seo: {
    title: string;
    description: string;
  };
}

interface CategoryFormProps {
  category?: Category;
}

const emptyCategory: Category = {
  name: "",
  slug: "",
  description: "",
  image: "",
  parentId: null,
  status: "active",
  seo: {
    title: "",
    description: "",
  },
};

export default function CategoryForm({
  category,
}: CategoryFormProps) {
  const router = useRouter();

  const [form, setForm] =
    useState<Category>(
      category || emptyCategory
    );

  const [categories, setCategories] =
    useState<Category[]>([]);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const isEdit = Boolean(category?._id);

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setCategories(data.categories);
        }
      });
  }, []);

  function updateField(
    field: keyof Category,
    value: any
  ) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  function updateSEO(
    field: "title" | "description",
    value: string
  ) {
    setForm((prev) => ({
      ...prev,
      seo: {
        ...prev.seo,
        [field]: value,
      },
    }));
  }

  function generateSlug() {
    const slug = form.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    updateField("slug", slug);
  }

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    setSaving(true);
    setError("");

    try {
      const url = isEdit
        ? `/api/categories/${category?._id}`
        : "/api/categories";

      const response = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify(form),
      });

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Something went wrong"
        );
      }

      router.push(
        "/admin/categories"
      );

      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to save category"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-8"
    >
      {/* Basic Information */}

      <section className="rounded-xl border bg-white p-6">

        <h2 className="mb-6 text-lg font-semibold">
          Basic Information
        </h2>

        <div className="space-y-5">

          <div>
            <label className="mb-2 block text-sm font-medium">
              Category Name
            </label>

            <input
              value={form.name}
              onChange={(e) =>
                updateField(
                  "name",
                  e.target.value
                )
              }
              className="w-full rounded-lg border px-4 py-3"
              placeholder="Men"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Slug
            </label>

            <div className="flex gap-2">

              <input
                value={form.slug}
                onChange={(e) =>
                  updateField(
                    "slug",
                    e.target.value
                  )
                }
                className="flex-1 rounded-lg border px-4 py-3"
                placeholder="men"
                required
              />

              <button
                type="button"
                onClick={generateSlug}
                className="rounded-lg border px-4"
              >
                Generate
              </button>

            </div>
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
              rows={5}
              className="w-full rounded-lg border px-4 py-3"
            />
          </div>

        </div>
      </section>

      {/* Image */}

      <section className="rounded-xl border bg-white p-6">

        <h2 className="mb-6 text-lg font-semibold">
          Category Image
        </h2>

        <ImageUploader
          value={form.image}
          folder="categories"
          onChange={(image) =>
            updateField(
              "image",
              image
            )
          }
        />

      </section>

      {/* Parent */}

      <section className="rounded-xl border bg-white p-6">

        <h2 className="mb-6 text-lg font-semibold">
          Category Structure
        </h2>

        <label className="mb-2 block text-sm font-medium">
          Parent Category
        </label>

        <select
          value={form.parentId || ""}
          onChange={(e) =>
            updateField(
              "parentId",
              e.target.value || null
            )
          }
          className="w-full rounded-lg border px-4 py-3"
        >
          <option value="">
            No Parent
          </option>

          {categories
            .filter(
              (item) =>
                item._id !== category?._id
            )
            .map((item) => (
              <option
                key={item._id}
                value={item._id}
              >
                {item.name}
              </option>
            ))}
        </select>

      </section>

      {/* Status */}

      <section className="rounded-xl border bg-white p-6">

        <label className="mb-2 block text-sm font-medium">
          Status
        </label>

        <select
          value={form.status}
          onChange={(e) =>
            updateField(
              "status",
              e.target.value
            )
          }
          className="w-full rounded-lg border px-4 py-3"
        >
          <option value="active">
            Active
          </option>

          <option value="draft">
            Draft
          </option>
        </select>

      </section>

      {/* SEO */}

      <section className="rounded-xl border bg-white p-6">

        <h2 className="mb-6 text-lg font-semibold">
          SEO
        </h2>

        <div className="space-y-5">

          <input
            value={form.seo.title}
            onChange={(e) =>
              updateSEO(
                "title",
                e.target.value
              )
            }
            placeholder="SEO Title"
            className="w-full rounded-lg border px-4 py-3"
          />

          <textarea
            value={
              form.seo.description
            }
            onChange={(e) =>
              updateSEO(
                "description",
                e.target.value
              )
            }
            placeholder="SEO Description"
            rows={4}
            className="w-full rounded-lg border px-4 py-3"
          />

        </div>

      </section>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-red-600">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-black px-6 py-3 text-white"
      >
        {saving
          ? "Saving..."
          : isEdit
          ? "Update Category"
          : "Create Category"}
      </button>

    </form>
  );
}