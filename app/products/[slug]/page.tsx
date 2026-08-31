import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { getProductBySlug } from "@/lib/products";
import ProductDetails from "@/components/storefront/products/ProductDetails";

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;

  const product =
    await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product Not Found",
    };
  }

  return {
    title:
      product.seo?.title ||
      product.name,

    description:
      product.seo?.description ||
      product.shortDescription ||
      product.description ||
      "",
  };
}

export default async function ProductPage({
  params,
}: ProductPageProps) {
  const { slug } = await params;

  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <main>
      <ProductDetails product={product} />
    </main>
  );
}