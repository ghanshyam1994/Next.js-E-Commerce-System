"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { checkoutSchema, type CheckoutInput } from "@/schemas/checkout";
import { useCartStore } from "@/store/cartStore";
import ContactInformation from "./ContactInformation";
import ShippingAddressForm from "./ShippingAddressForm";
import OrderSummary from "./OrderSummary";
import CheckoutErrors from "./CheckoutErrors";
import PaymentMethod from "./PaymentMethod";

export default function CheckoutForm() {
  const router = useRouter();

  const items = useCartStore(
    (state) => state.items
  );

  const [serverError, setServerError] =
    useState("");

  const [isValidating, setIsValidating] =
    useState(false);

  const [summary, setSummary] = useState({
    subtotal: 0,
    discount: 0,
    shipping: 0,
    tax: 0,
    total: 0,
  });

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<CheckoutInput>({
        resolver: zodResolver(checkoutSchema),

        defaultValues: {
            shippingAddress: {
            firstName: "",
            lastName: "",
            email: "",
            phone: "",
            address1: "",
            address2: "",
            city: "",
            state: "",
            postalCode: "",
            country: "",
            },
        },
    });

  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<{ orderNumber: string; total: number; } | null>(null);

  async function onSubmit(
    data: CheckoutInput
    ) {
        
    setServerError("");

    if (!items.length) {
        setServerError(
        "Your cart is empty."
        );

        return;
    }

    setIsValidating(true);

    try {       
        const checkoutItems = items.map((item) => ({
                        productId: item.productId,
                        variantId: item.variant?.id
                            ? item.variant.id
                            : null,
                        quantity: item.quantity,
                        item: JSON.stringify(item, null, 2)
                    }));
        

        /*
        * First validate checkout.
        */
        const validationResponse = await fetch("/api/checkout/validate",
                                            {
                                                method: "POST",
                                                headers: {
                                                    "Content-Type":
                                                    "application/json",
                                                },
                                                body: JSON.stringify({
                                                    items: checkoutItems,
                                                    shippingAddress:
                                                    data.shippingAddress,
                                                }),
                                                }
                                            );

        const validationResult = await validationResponse.json();

        if (!validationResponse.ok) {
        setServerError(
            validationResult.message ||
            "Unable to validate checkout."
        );

        return;
        }

        /*
        * Update order summary with
        * server calculated values.
        */
       console.log("validationResult", JSON.stringify(validationResult, null, 2));

        setSummary({
            subtotal: validationResult.pricing.subtotal,
            discount: validationResult.pricing.discount,
            shipping: validationResult.pricing.shipping,
            tax: validationResult.pricing.tax,
            total: validationResult.pricing.total,
        });

        /*
        * Now create the pending order.
        */
        setIsCreatingOrder(true);

        const orderResponse = await fetch(
            "/api/orders",
            {
            method: "POST",

            headers: {
                "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
                items: checkoutItems,

                shippingAddress:
                data.shippingAddress,
            }),
            }
        );

        const orderResult = await orderResponse.json();

        if (!orderResponse.ok) {
            setServerError(
                orderResult.message ||
                "Unable to create order."
            );

            return;
        }
       
        setCreatedOrder({ orderNumber: orderResult.order.orderNumber, total: orderResult.order.total });

        /*
        * For now redirect to an
        * order confirmation page.
        */
        //router.push(`/checkout/success?order=${orderResult.order.orderNumber}`);
    } catch (error) {
        console.error(
        "Checkout error:",
        error
        );

        setServerError(
        "Something went wrong. Please try again."
        );
    } finally {
        setIsValidating(false);

        setIsCreatingOrder(false);
    }
    }
    

  /*
   * Empty cart state.
   */
  if (!items.length) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-20 text-center">
        <h1 className="text-3xl font-bold text-gray-900">
          Your cart is empty
        </h1>

        <p className="mt-3 text-gray-500">
          Add some products before
          proceeding to checkout.
        </p>

        <button
          type="button"
          onClick={() =>
            router.push("/shop")
          }
          className="mt-8 rounded-xl bg-black px-6 py-3 font-semibold text-white"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}

      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
          Checkout
        </h1>

        <p className="mt-2 text-gray-500">
          Complete your information to
          continue.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(
            onSubmit,
            (formErrors) => {
            console.log(
                "FORM VALIDATION ERRORS:",
                formErrors
            );

            setServerError(
                "Please fix the highlighted fields before placing your order."
            );
            }
        )}
        >
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_420px]">
          {/* Left */}

          <div className="space-y-6">
            <ContactInformation
              register={register}
              errors={errors}
            />

            <ShippingAddressForm
              register={register}
              errors={errors}
            />

            <CheckoutErrors
              message={serverError}
            />

            {createdOrder && (
                <PaymentMethod
                    orderNumber={
                    createdOrder.orderNumber
                    }
                />
            )}

            <button
                type="submit"
                disabled={
                    isValidating ||
                    isCreatingOrder
                }
                className="w-full rounded-xl bg-black px-6 py-4 font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                {isValidating
                    ? "Checking..."
                    : isCreatingOrder
                    ? "Creating Order..."
                    : "Place Order"}
            </button>
          </div>

          {/* Right */}

          <div className="lg:sticky lg:top-6">
            <OrderSummary
              subtotal={
                summary.subtotal
              }
              discount={
                summary.discount
              }
              shipping={
                summary.shipping
              }
              tax={summary.tax}
              total={summary.total}
              loading={
                isValidating
              }
            />
          </div>
        </div>
      </form>
    </div>
  );
}