"use client";

import Image from "next/image";
import { useState } from "react";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";

import type {
  Product,
  ProductVariant,
} from "@/types/product";

interface ProductDetailsProps {
  product: Product;
}

export default function ProductDetails({
  product,
}: ProductDetailsProps) {
  const [selectedImage, setSelectedImage] =
    useState(0);

  const [quantity, setQuantity] =
    useState(1);

  const [selectedVariant, setSelectedVariant] =
    useState<ProductVariant | null>(
      product.variants.length > 0
        ? product.variants[0]
        : null
    );

  const currentPrice =
    selectedVariant?.price ??
    product.price;

  const compareAtPrice =
    selectedVariant?.compareAtPrice ??
    product.compareAtPrice;

  const currentInventory =
    selectedVariant?.inventory ??
    product.inventory;

  const isOutOfStock =
    currentInventory <= 0;

  function selectVariant(
    variant: ProductVariant
  ) {
    setSelectedVariant(variant);

    setQuantity(1);
  }

  const addItem = useCartStore((state) => state.addItem);
  const [added, setAdded] = useState(false);

function handleAddToCart() {
  const variant = selectedVariant;

  const stock =
    variant?.inventory ?? product.inventory;

  if (quantity > stock) {
    return;
  } 

  addItem({
    productId: product._id?.toString() || "",
    name: product.name,
    slug: product.slug,
    image: product.images?.[0] || "",
    variant: variant
      ? {
          id: variant._id?.toString() || "",
          sku: variant.sku,
          name: variant.name,
          // Convert your ProductVariant options
          // into the CartVariant format
          options: Object.fromEntries(
            variant.options.map((option) => [
              option.name,
              option.value,
            ])
          ),
          price: variant.price ?? product.price,
          compareAtPrice: variant.compareAtPrice,
          stock: variant.inventory,
        }
      : null,

    quantity,

    price:
      variant?.price ??
      product.price,

    addedAt: Date.now(),
  });

  setAdded(true);

  setTimeout(() => {
    setAdded(false);
  }, 2000);
}

const toggleWishlist =
  useWishlistStore(
    (state) => state.toggleItem
  );

const isWishlisted =
  useWishlistStore((state) =>
    state.hasItem(product._id?.toString() || "")
  );

  function handleWishlist() {
    toggleWishlist({
      productId: product._id?.toString() || "",

      name: product.name,

      slug: product.slug,

      image:
        product.images?.[0] || "",

      price:
        selectedVariant?.price ??
        product.price,

      compareAtPrice:
        selectedVariant?.compareAtPrice ??
        product.compareAtPrice,

      addedAt: Date.now(),
    });
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">

      <div className="grid gap-12 lg:grid-cols-2">

        {/* PRODUCT GALLERY */}

        <div>

          <div className="overflow-hidden rounded-2xl bg-gray-100">

            {product.images[
              selectedImage
            ] ? (
              <img
                src={
                  product.images[
                    selectedImage
                  ]
                }
                alt={product.name}
                width={1000}
                height={1000}
                loading="lazy"                
                className="aspect-square w-full object-cover"
              />
            ) : (
              <div className="flex aspect-square items-center justify-center text-gray-400">
                No Image
              </div>
            )}

          </div>

          {product.images.length > 1 && (
            <div className="mt-4 grid grid-cols-5 gap-3">

              {product.images.map(
                (image, index) => (
                  <button
                    key={image}
                    type="button"
                    onClick={() =>
                      setSelectedImage(
                        index
                      )
                    }
                    className={`overflow-hidden rounded-lg border ${
                      selectedImage === index
                        ? "border-black"
                        : "border-gray-200"
                    }`}
                  >
                    <Image
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      width={200}
                      height={200}
                      className="aspect-square object-cover"
                    />
                  </button>
                )
              )}

            </div>
          )}

        </div>

        {/* PRODUCT INFORMATION */}

        <div>

          {/* Name */}

          <h1 className="text-3xl font-bold lg:text-4xl">
            {product.name}
          </h1>

          {/* SKU */}

          {selectedVariant?.sku ||
            product.sku ? (
            <p className="mt-2 text-sm text-gray-500">
              SKU:{" "}
              {selectedVariant?.sku ||
                product.sku}
            </p>
          ) : null}

          {/* Price */}

          <div className="mt-5 flex items-center gap-3">

            <span className="text-2xl font-semibold">
              ${currentPrice.toFixed(2)}
            </span>

            {compareAtPrice &&
              compareAtPrice >
                currentPrice && (
                <span className="text-lg text-gray-400 line-through">
                  $
                  {compareAtPrice.toFixed(
                    2
                  )}
                </span>
              )}

          </div>

          {/* Short Description */}

          {product.shortDescription && (
            <p className="mt-5 text-gray-600">
              {product.shortDescription}
            </p>
          )}

          {/* VARIANTS */}

          {product.variants.length >
            0 && (
            <div className="mt-8">

              <h2 className="mb-4 font-semibold">
                Select Variant
              </h2>

              <div className="space-y-3">

                {product.variants.map(
                  (variant, index) => {
                    const isSelected =
                      selectedVariant ===
                      variant;

                    const disabled =
                      variant.inventory <=
                      0;

                    return (
                      <button
                        key={
                          variant._id?.toString() ||
                          index
                        }
                        type="button"
                        disabled={disabled}
                        onClick={() =>
                          selectVariant(
                            variant
                          )
                        }
                        className={`block w-full rounded-xl border p-4 text-left transition ${
                          isSelected
                            ? "border-black bg-black text-white"
                            : "border-gray-300"
                        } ${
                          disabled
                            ? "cursor-not-allowed opacity-40"
                            : ""
                        }`}
                      >

                        <div className="flex items-center justify-between">

                          <span className="font-medium">
                            {variant.name}
                          </span>

                          {variant.price !==
                            undefined && (
                            <span>
                              $
                              {variant.price.toFixed(
                                2
                              )}
                            </span>
                          )}

                        </div>

                        {variant.options
                          .length >
                          0 && (
                          <div
                            className={`mt-2 flex flex-wrap gap-2 text-sm ${
                              isSelected
                                ? "text-gray-300"
                                : "text-gray-500"
                            }`}
                          >
                            {variant.options.map(
                              (
                                option,
                                optionIndex
                              ) => (
                                <span
                                  key={`${option.name}-${option.value}-${optionIndex}`}
                                >
                                  {
                                    option.name
                                  }
                                  :{" "}
                                  {
                                    option.value
                                  }
                                </span>
                              )
                            )}
                          </div>
                        )}

                      </button>
                    );
                  }
                )}

              </div>

            </div>
          )}

          {/* INVENTORY */}

          <div className="mt-6">

            {isOutOfStock ? (
              <p className="font-medium text-red-600">
                Out of stock
              </p>
            ) : (
              <p className="text-sm text-green-600">
                {currentInventory} available
              </p>
            )}

          </div>

          {/* QUANTITY */}

          <div className="mt-6">

            <label className="mb-3 block font-semibold">
              Quantity
            </label>

            <div className="flex w-fit items-center rounded-lg border">

              <button
                type="button"
                disabled={quantity <= 1}
                onClick={() =>
                  setQuantity(
                    Math.max(
                      1,
                      quantity - 1
                    )
                  )
                }
                className="px-4 py-3 disabled:opacity-30"
              >
                −
              </button>

              <span className="min-w-12 text-center">
                {quantity}
              </span>

              <button
                type="button"
                disabled={
                  isOutOfStock ||
                  quantity >=
                    currentInventory
                }
                onClick={() =>
                  setQuantity(
                    quantity + 1
                  )
                }
                className="px-4 py-3 disabled:opacity-30"
              >
                +
              </button>

            </div>

          </div>

          {/* ADD TO CART */}

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className="mt-8 w-full rounded-xl bg-black px-6 py-4 font-semibold text-white disabled:opacity-50"
          >
            {isOutOfStock
              ? "Out of Stock"
              : added
              ? "Added to Cart ✓"
              : "Add to Cart"}
          </button>

            <button
              type="button"
              onClick={handleWishlist}
              aria-label={
                isWishlisted
                  ? "Remove from wishlist"
                  : "Add to wishlist"
              }
              className="flex h-14 w-14 items-center justify-center rounded-xl border"
            >
              {isWishlisted ? "♥" : "♡"}
            </button>

        </div>

      </div>

      {/* DESCRIPTION */}

      {product.description && (
        <section className="mt-20 border-t pt-12">

          <h2 className="text-2xl font-bold">
            Description
          </h2>

          <div
            className="prose mt-6 max-w-4xl"
            dangerouslySetInnerHTML={{
              __html:
                product.description,
            }}
          />

        </section>
      )}

    </div>
  );
}