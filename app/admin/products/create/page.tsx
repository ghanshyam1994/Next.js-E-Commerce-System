import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getDatabase } from "@/lib/db";
import ProductForm from "@/components/admin/products/ProductForm";

export default async function CreateProductPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "admin") {
    redirect("/account");
  }

  const db = await getDatabase();

  const categories = await db
    .collection("categories")
    .find({
      status: "active",
    })
    .sort({
      name: 1,
    })
    .toArray();

  const formattedCategories = categories.map(
    (category) => ({
      _id: category._id.toString(),
      name: category.name,
    })
  );

  return (
    <main className="mx-auto max-w-5xl p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          Create Product
        </h1>

        <p className="mt-2 text-gray-500">
          Add a new product to your store.
        </p>
      </div>

      <ProductForm
        categories={formattedCategories}
      />
    </main>
  );
}