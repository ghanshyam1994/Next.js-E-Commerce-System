import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/db";
import ProductForm from "@/components/admin/products/ProductForm";
import type { ProductFormData } from "@/types/product";
import { serializeMongo } from "@/lib/serialize";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditProductPage({
  params,
}: PageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "admin") {
    redirect("/account");
  }

  const { id } = await params;

  if (!ObjectId.isValid(id)) {
    notFound();
  }

  const db = await getDatabase();

  const [product, categories] = await Promise.all([
    db.collection("products").findOne({
      _id: new ObjectId(id),
    }),

    db
      .collection("categories")
      .find({
        status: "active",
      })
      .sort({
        name: 1,
      })
      .toArray(),
  ]);

  if (!product) {
    notFound();
  }

  const formattedProduct =
  serializeMongo({
    _id: product._id.toString(),

    name: product.name,

    slug: product.slug,

    description: product.description,

    shortDescription:
      product.shortDescription || "",

    images: product.images || [],

    price: product.price ?? "",

    compareAtPrice:
      product.compareAtPrice !== null &&
      product.compareAtPrice !== undefined
        ? product.compareAtPrice
        : "",

    sku: product.sku || "",

    categoryId:
      product.categoryId?.toString() || "",

    variants:
      product.variants || [],

    inventory:
      product.inventory ?? 0,

    tags: product.tags || [],

    featured:
      Boolean(product.featured),

    status:
      product.status || "draft",

    seo: {
      title:
        product.seo?.title || "",

      description:
        product.seo?.description || "",

      keywords:
        product.seo?.keywords || [],
    },
  }) as ProductFormData;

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
          Edit Product
        </h1>

        <p className="mt-2 text-gray-500">
          Update your product information.
        </p>
      </div>

      <ProductForm product={formattedProduct} categories={formattedCategories} />
    </main>
  );
}