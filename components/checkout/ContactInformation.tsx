"use client";

import type {
  Control,
  FieldErrors,
  UseFormRegister,
} from "react-hook-form";

import type { CheckoutInput } from "@/schemas/checkout";

interface ContactInformationProps {
  register: UseFormRegister<CheckoutInput>;
  errors: FieldErrors<CheckoutInput>;
}

export default function ContactInformation({
  register,
  errors,
}: ContactInformationProps) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Contact Information
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          We'll use this information for your order confirmation.
        </p>
      </div>

      <div className="space-y-5">
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Email Address
          </label>

          <input
            id="email"
            type="email"
            autoComplete="email"
            {...register(
              "shippingAddress.email"
            )}
            className={`w-full rounded-xl border px-4 py-3 outline-none transition focus:border-black ${
              errors.shippingAddress?.email
                ? "border-red-500"
                : "border-gray-300"
            }`}
            placeholder="you@example.com"
          />

          {errors.shippingAddress?.email && (
            <p className="mt-1 text-sm text-red-600">
              {
                errors.shippingAddress.email
                  .message
              }
            </p>
          )}
        </div>
      </div>
    </section>
  );
}