"use client";

import { useState } from "react";

import type { ProductVariant } from "@/types/product";

interface OptionGroup {
  name: string;
  values: string[];
}

interface ProductVariantsProps {
  variants: ProductVariant[];

  onChange: (
    variants: ProductVariant[]
  ) => void;
}

export default function ProductVariants({
  variants,
  onChange,
}: ProductVariantsProps) {
  const [options, setOptions] =
    useState<OptionGroup[]>([]);

  const [optionName, setOptionName] =
    useState("");

  const [optionValue, setOptionValue] =
    useState("");

  function addOptionValue() {
    const name = optionName.trim();
    const value = optionValue.trim();

    if (!name || !value) return;

    setOptions((current) => {
      const existing = current.find(
        (option) =>
          option.name.toLowerCase() ===
          name.toLowerCase()
      );

      if (existing) {
        return current.map((option) => {
          if (
            option.name.toLowerCase() !==
            name.toLowerCase()
          ) {
            return option;
          }

          if (option.values.includes(value)) {
            return option;
          }

          return {
            ...option,
            values: [
              ...option.values,
              value,
            ],
          };
        });
      }

      return [
        ...current,
        {
          name,
          values: [value],
        },
      ];
    });

    setOptionName("");
    setOptionValue("");
  }

  function removeOptionValue(
    optionName: string,
    value: string
  ) {
    setOptions((current) =>
      current
        .map((option) => {
          if (option.name !== optionName) {
            return option;
          }

          return {
            ...option,
            values: option.values.filter(
              (item) => item !== value
            ),
          };
        })
        .filter(
          (option) => option.values.length > 0
        )
    );
  }

  function removeOption(
    optionName: string
  ) {
    setOptions((current) =>
      current.filter(
        (option) =>
          option.name !== optionName
      )
    );
  }

  function generateCombinations() {
    if (options.length === 0) {
      onChange([]);
      return;
    }

    let combinations: {
      name: string;
      options: {
        name: string;
        value: string;
      }[];
    }[] = [
      {
        name: "",
        options: [],
      },
    ];

    for (const option of options) {
      const next = [];

      for (const combination of combinations) {
        for (const value of option.values) {
          next.push({
            name: combination.name
              ? `${combination.name} / ${value}`
              : value,

            options: [
              ...combination.options,
              {
                name: option.name,
                value,
              },
            ],
          });
        }
      }

      combinations = next;
    }

    const newVariants: ProductVariant[] =
      combinations.map((combination) => {
        const existing = variants.find(
          (variant) =>
            variant.name ===
            combination.name
        );

        return {
            name: combination.name,

            sku: existing?.sku || "",

            price: existing?.price,

            compareAtPrice:
                existing?.compareAtPrice,

            inventory:
                existing?.inventory ?? 0,

            options: combination.options,
            };
      });

    onChange(newVariants);
  }

  function updateVariant(
    index: number,
    field: keyof ProductVariant,
    value: string | number | undefined
    ) {
    const updated = [...variants];

    updated[index] = {
        ...updated[index],
        [field]: value,
    };

    onChange(updated);
    }

  return (
    <div className="space-y-8">

      {/* Header */}

      <div>
        <h2 className="text-xl font-semibold">
          Product Variants
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Create options such as Color and Size,
          then generate all combinations.
        </p>
      </div>

      {/* Add option */}

      <div className="rounded-xl border p-5">

        <h3 className="font-medium">
          Add Product Option
        </h3>

        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_auto]">

          <input
            value={optionName}
            onChange={(e) =>
              setOptionName(e.target.value)
            }
            placeholder="Option name (Color)"
            className="rounded-lg border px-4 py-3"
          />

          <input
            value={optionValue}
            onChange={(e) =>
              setOptionValue(e.target.value)
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addOptionValue();
              }
            }}
            placeholder="Option value (Red)"
            className="rounded-lg border px-4 py-3"
          />

          <button
            type="button"
            onClick={addOptionValue}
            className="rounded-lg bg-black px-5 py-3 text-white"
          >
            Add
          </button>

        </div>

      </div>

      {/* Options */}

      {options.length > 0 && (
        <div className="space-y-3">

          {options.map((option) => (
            <div
              key={option.name}
              className="rounded-xl border p-4"
            >

              <div className="flex items-center justify-between">

                <strong>
                  {option.name}
                </strong>

                <button
                  type="button"
                  onClick={() =>
                    removeOption(
                      option.name
                    )
                  }
                  className="text-sm text-red-600"
                >
                  Remove option
                </button>

              </div>

              <div className="mt-3 flex flex-wrap gap-2">

                {option.values.map(
                  (value) => (
                    <span
                      key={value}
                      className="flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1.5 text-sm"
                    >
                      {value}

                      <button
                        type="button"
                        onClick={() =>
                          removeOptionValue(
                            option.name,
                            value
                          )
                        }
                        className="text-gray-500"
                      >
                        ×
                      </button>
                    </span>
                  )
                )}

              </div>

            </div>
          ))}

        </div>
      )}

      {/* Generate */}

      {options.length > 0 && (
        <button
          type="button"
          onClick={generateCombinations}
          className="rounded-lg border px-5 py-3 font-medium"
        >
          Generate Variants
        </button>
      )}

      {/* Variant table */}

      {variants.length > 0 && (
        <div className="overflow-x-auto rounded-xl border">

          <table className="min-w-[900px] w-full">

            <thead className="border-b bg-gray-50">

              <tr>
                <th className="px-4 py-3 text-left">
                  Variant
                </th>

                <th className="px-4 py-3 text-left">
                  SKU
                </th>

                <th className="px-4 py-3 text-left">
                  Price
                </th>

                <th className="px-4 py-3 text-left">
                  Compare Price
                </th>

                <th className="px-4 py-3 text-left">
                  Inventory
                </th>
              </tr>

            </thead>

            <tbody>

              {variants.map(
                (variant, index) => (
                  <tr
                    key={variant.name}
                    className="border-b last:border-0"
                  >

                    <td className="px-4 py-4">
                      <div className="font-medium">
                        {variant.name}
                      </div>

                      <div className="mt-1 text-xs text-gray-500">
                        {variant.options
                          .map(
                            (option) =>
                              `${option.name}: ${option.value}`
                          )
                          .join(" • ")}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <input
                        value={variant.sku}
                        onChange={(e) =>
                          updateVariant(
                            index,
                            "sku",
                            e.target.value
                          )
                        }
                        placeholder="SKU"
                        className="w-32 rounded-lg border px-3 py-2"
                      />
                    </td>

                    <td className="px-4 py-4">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={variant.price}
                        onChange={(e) =>
                          updateVariant(
                            index,
                            "price",
                            e.target.value
                          )
                        }
                        placeholder="0.00"
                        className="w-28 rounded-lg border px-3 py-2"
                      />
                    </td>

                    <td className="px-4 py-4">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={
                          variant.compareAtPrice
                        }
                        onChange={(e) =>
                          updateVariant(
                            index,
                            "compareAtPrice",
                            e.target.value
                          )
                        }
                        placeholder="0.00"
                        className="w-28 rounded-lg border px-3 py-2"
                      />
                    </td>

                    <td className="px-4 py-4">
                      <input
                        type="number"
                        min="0"
                        value={
                          variant.inventory
                        }
                        onChange={(e) =>
                          updateVariant(
                            index,
                            "inventory",
                            e.target.value
                          )
                        }
                        className="w-24 rounded-lg border px-3 py-2"
                      />
                    </td>

                  </tr>
                )
              )}

            </tbody>

          </table>

        </div>
      )}

    </div>
  );
}