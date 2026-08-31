import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getDatabase } from "@/lib/db";

export default async function AdminProductsPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "admin") {
    redirect("/account");
  }

  const db = await getDatabase();

  const products = await db
    .collection("products")
    .aggregate([
      {
        $lookup: {
          from: "categories",
          localField: "categoryId",
          foreignField: "_id",
          as: "category",
        },
      },
      {
        $unwind: {
          path: "$category",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $sort: {
          createdAt: -1,
        },
      },
    ])
    .toArray();

  return (
    <main className="p-8">

      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Products
          </h1>

          <p className="mt-2 text-gray-500">
            Manage your store products.
          </p>
        </div>

        <Link
          href="/admin/products/create"
          className="rounded-lg bg-black px-5 py-3 text-white"
        >
          + Add Product
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border bg-white">

        <table className="w-full">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="px-5 py-4 text-left">
                Product
              </th>

              <th className="px-5 py-4 text-left">
                Category
              </th>

              <th className="px-5 py-4 text-left">
                Price
              </th>

              <th className="px-5 py-4 text-left">
                Inventory
              </th>

              <th className="px-5 py-4 text-left">
                Status
              </th>

              <th className="px-5 py-4 text-right">
                Action
              </th>
            </tr>
          </thead>

          <tbody>

            {products.map((product) => (
              <tr
                key={product._id.toString()}
                className="border-b last:border-0"
              >
                <td className="px-5 py-4">
                  <div className="font-medium">
                    {product.name}
                  </div>

                  <div className="text-sm text-gray-500">
                    {product.sku || "No SKU"}
                  </div>
                </td>

                <td className="px-5 py-4">
                  {product.category?.name || "-"}
                </td>

                <td className="px-5 py-4">
                  ${product.price.toFixed(2)}
                </td>

                <td className="px-5 py-4">
                  {product.inventory}
                </td>

                <td className="px-5 py-4">
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-sm">
                    {product.status}
                  </span>
                </td>

                <td className="px-5 py-4 text-right">
                  <Link
                    href={`/admin/products/${product._id}/edit`}
                    className="underline"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}

            {products.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-12 text-center text-gray-500"
                >
                  No products found.
                </td>
              </tr>
            )}

          </tbody>
        </table>

      </div>

    </main>
  );
}