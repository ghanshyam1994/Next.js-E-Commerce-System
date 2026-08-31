import Link from "next/link";
import Image from "next/image";
import { getImageUrl } from "@/lib/upload";

interface Product {
  _id: string;
  name: string;
  slug: string;
  images: string[];
  price: number;
  compareAtPrice?: number | null;
  
}

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({
  product,
}: ProductCardProps) {
  const hasSale =
    product.compareAtPrice &&
    product.compareAtPrice >
      product.price;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group"
    >
      <div className="overflow-hidden rounded-xl bg-gray-100">

        {product.images?.[0] ? (
          <img
            src={getImageUrl(product.images[0])}
            alt={product.name}
            width={600}
            height={600}
            loading="lazy"
            className="aspect-square w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex aspect-square items-center justify-center text-gray-400">
            No Image
          </div>
        )}

      </div>

      <div className="mt-4">

        <h3 className="font-medium">
          {product.name}
        </h3>

        <div className="mt-2 flex items-center gap-2">

          <span className="font-semibold">
            ${product.price.toFixed(2)}
          </span>

          {hasSale && (
            <span className="text-sm text-gray-400 line-through">
              $
              {product.compareAtPrice!.toFixed(
                2
              )}
            </span>
          )}

        </div>

      </div>
    </Link>
  );
}