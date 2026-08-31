import ProductGrid from "@/components/storefront/products/ProductGrid";

interface ShopPageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function ShopPage({
  searchParams,
}: ShopPageProps) {
  const params = await searchParams;

  const query = new URLSearchParams();

  if (params.search)
    query.set("search", params.search);

  if (params.category)
    query.set("category", params.category);

  if (params.minPrice)
    query.set("minPrice", params.minPrice);

  if (params.maxPrice)
    query.set("maxPrice", params.maxPrice);

  if (params.sort)
    query.set("sort", params.sort);

  if (params.page)
    query.set("page", params.page);

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const response = await fetch(
    `${baseUrl}/api/products?${query.toString()}`,
    {
      cache: "no-store",
    }
  );

  const data = await response.json();

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">

      <div className="mb-10">
        <h1 className="text-4xl font-bold">
          Shop
        </h1>

        <p className="mt-2 text-gray-500">
          Browse our latest products.
        </p>
      </div>

      <ProductGrid
        products={data.products || []}
      />

    </main>
  );
}