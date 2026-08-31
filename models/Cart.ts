import { ObjectId } from "mongodb";

export interface CartDocument {
  userId: ObjectId;

  items: {
    productId: ObjectId;

    variantId: ObjectId | null;

    quantity: number;
  }[];

  createdAt: Date;
  updatedAt: Date;
}