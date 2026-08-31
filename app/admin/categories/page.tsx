import Link from "next/link";
import { getDatabase } from "@/lib/db";

export default async function CategoriesPage() {
  const db = await getDatabase();

  const categories = await db
    .collection("categories")
    .find({})
    .sort({ createdAt: -1 })
    .toArray();

  return (
    <div className="p-6">

      {/* Header */}
      <div className="mb-8 flex items-center justify-between">

        <div>
          <h1 className="text-2xl font-bold">
            Categories
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your product categories.
          </p>
        </div>

        <Link
          href="/admin/categories/create"
          className="rounded-lg bg-black px-5 py-3 text-sm font-medium text-white"
        >
          + Add Category
        </Link>

      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border bg-white">

        <table className="w-full">

          <thead className="border-b bg-gray-50">
            <tr>

              <th className="px-6 py-4 text-left text-sm font-medium">
                Category
              </th>

              <th className="px-6 py-4 text-left text-sm font-medium">
                Slug
              </th>

              <th className="px-6 py-4 text-left text-sm font-medium">
                Status
              </th>

              <th className="px-6 py-4 text-right text-sm font-medium">
                Actions
              </th>

            </tr>
          </thead>

          <tbody className="divide-y">

            {categories.map((category) => (
              <tr key={category._id.toString()}>

                {/* Category */}
                <td className="px-6 py-4">

                  <div className="flex items-center gap-3">

                    {category.image ? (
                      <img
                        src={category.image}
                        alt={category.name}
                        className="h-12 w-12 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                        No Image
                      </div>
                    )}

                    <div>
                      <p className="font-medium">
                        {category.name}
                      </p>

                      <p className="text-xs text-gray-500">
                        ID: {category._id.toString()}
                      </p>
                    </div>

                  </div>

                </td>

                {/* Slug */}
                <td className="px-6 py-4 text-sm text-gray-600">
                  /{category.slug}
                </td>

                {/* Status */}
                <td className="px-6 py-4">

                  {category.status === "active" ? (
                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                      Active
                    </span>
                  ) : (
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                      Draft
                    </span>
                  )}

                </td>

                {/* Actions */}
                <td className="px-6 py-4">

                  <div className="flex justify-end gap-4">

                    <Link
                      href={`/admin/categories/${category._id}/edit`}
                      className="text-sm font-medium text-blue-600 hover:underline"
                    >
                      Edit
                    </Link>

                    <button
                      type="button"
                      className="text-sm font-medium text-red-600 hover:underline"
                    >
                      Delete
                    </button>

                  </div>

                </td>

              </tr>
            ))}

          </tbody>

        </table>

        {/* Empty */}
        {categories.length === 0 && (
          <div className="py-16 text-center">

            <h3 className="font-medium">
              No categories found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Create your first category.
            </p>

            <Link
              href="/admin/categories/create"
              className="mt-5 inline-block rounded-lg bg-black px-5 py-3 text-sm text-white"
            >
              Create Category
            </Link>

          </div>
        )}

      </div>

    </div>
  );
}