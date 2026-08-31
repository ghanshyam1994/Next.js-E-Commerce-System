"use client";

import type {
  FieldErrors,
  UseFormRegister,
} from "react-hook-form";

import type { CheckoutInput } from "@/schemas/checkout";

interface ShippingAddressFormProps {
  register: UseFormRegister<CheckoutInput>;
  errors: FieldErrors<CheckoutInput>;
}

export default function ShippingAddressForm({
  register,
  errors,
}: ShippingAddressFormProps) {
  const fieldError = (
    field: keyof CheckoutInput["shippingAddress"]
  ) => {
    return errors.shippingAddress?.[field]
      ?.message;
  };

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Shipping Address
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Enter the address where you'd like your order delivered.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {/* First Name */}
        <div>
          <label
            htmlFor="firstName"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            First Name
          </label>

          <input
            id="firstName"
            type="text"
            autoComplete="given-name"
            {...register(
              "shippingAddress.firstName"
            )}
            className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-black ${
              fieldError("firstName")
                ? "border-red-500"
                : "border-gray-300"
            }`}
            placeholder="John"
          />

          {fieldError("firstName") && (
            <p className="mt-1 text-sm text-red-600">
              {fieldError("firstName")}
            </p>
          )}
        </div>

        {/* Last Name */}
        <div>
          <label
            htmlFor="lastName"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Last Name
          </label>

          <input
            id="lastName"
            type="text"
            autoComplete="family-name"
            {...register(
              "shippingAddress.lastName"
            )}
            className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-black ${
              fieldError("lastName")
                ? "border-red-500"
                : "border-gray-300"
            }`}
            placeholder="Doe"
          />

          {fieldError("lastName") && (
            <p className="mt-1 text-sm text-red-600">
              {fieldError("lastName")}
            </p>
          )}
        </div>

        {/* Phone */}
        <div className="sm:col-span-2">
          <label
            htmlFor="phone"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Phone Number
          </label>

          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            {...register(
              "shippingAddress.phone"
            )}
            className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-black ${
              fieldError("phone")
                ? "border-red-500"
                : "border-gray-300"
            }`}
            placeholder="+1 234 567 8900"
          />

          {fieldError("phone") && (
            <p className="mt-1 text-sm text-red-600">
              {fieldError("phone")}
            </p>
          )}
        </div>

        {/* Address */}
        <div className="sm:col-span-2">
          <label
            htmlFor="address1"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Address
          </label>

          <input
            id="address1"
            type="text"
            autoComplete="address-line1"
            {...register(
              "shippingAddress.address1"
            )}
            className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-black ${
              fieldError("address1")
                ? "border-red-500"
                : "border-gray-300"
            }`}
            placeholder="123 Main Street"
          />

          {fieldError("address1") && (
            <p className="mt-1 text-sm text-red-600">
              {fieldError("address1")}
            </p>
          )}
        </div>

        {/* Address 2 */}
        <div className="sm:col-span-2">
          <label
            htmlFor="address2"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Apartment, Suite, etc.
            <span className="ml-1 text-gray-400">
              (Optional)
            </span>
          </label>

          <input
            id="address2"
            type="text"
            autoComplete="address-line2"
            {...register(
              "shippingAddress.address2"
            )}
            className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-black ${
              fieldError("address2")
                ? "border-red-500"
                : "border-gray-300"
            }`}
            placeholder="Apartment 4B"
          />

          {fieldError("address2") && (
            <p className="mt-1 text-sm text-red-600">
              {fieldError("address2")}
            </p>
          )}
        </div>

        {/* City */}
        <div>
          <label
            htmlFor="city"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            City
          </label>

          <input
            id="city"
            type="text"
            autoComplete="address-level2"
            {...register(
              "shippingAddress.city"
            )}
            className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-black ${
              fieldError("city")
                ? "border-red-500"
                : "border-gray-300"
            }`}
            placeholder="New York"
          />

          {fieldError("city") && (
            <p className="mt-1 text-sm text-red-600">
              {fieldError("city")}
            </p>
          )}
        </div>

        {/* State */}
        <div>
          <label
            htmlFor="state"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            State / Province
          </label>

          <input
            id="state"
            type="text"
            autoComplete="address-level1"
            {...register(
              "shippingAddress.state"
            )}
            className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-black ${
              fieldError("state")
                ? "border-red-500"
                : "border-gray-300"
            }`}
            placeholder="New York"
          />

          {fieldError("state") && (
            <p className="mt-1 text-sm text-red-600">
              {fieldError("state")}
            </p>
          )}
        </div>

        {/* Postal Code */}
        <div>
          <label
            htmlFor="postalCode"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Postal Code
          </label>

          <input
            id="postalCode"
            type="text"
            autoComplete="postal-code"
            {...register(
              "shippingAddress.postalCode"
            )}
            className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-black ${
              fieldError("postalCode")
                ? "border-red-500"
                : "border-gray-300"
            }`}
            placeholder="10001"
          />

          {fieldError("postalCode") && (
            <p className="mt-1 text-sm text-red-600">
              {fieldError("postalCode")}
            </p>
          )}
        </div>

        {/* Country */}
        <div>
          <label
            htmlFor="country"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Country
          </label>

          <select
            id="country"
            autoComplete="country"
            {...register(
              "shippingAddress.country"
            )}
            className={`w-full rounded-xl border bg-white px-4 py-3 outline-none focus:border-black ${
              fieldError("country")
                ? "border-red-500"
                : "border-gray-300"
            }`}
          >
            <option value="">
              Select country
            </option>

            <option value="US">
              United States
            </option>

            <option value="CA">
              Canada
            </option>

            <option value="GB">
              United Kingdom
            </option>

            <option value="IN">
              India
            </option>

            <option value="AU">
              Australia
            </option>
          </select>

          {fieldError("country") && (
            <p className="mt-1 text-sm text-red-600">
              {fieldError("country")}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}