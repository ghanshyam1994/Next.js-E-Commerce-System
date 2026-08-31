import { ObjectId } from "mongodb";

export interface WishlistDocument {
  userId: ObjectId;

  productIds: ObjectId[];

  createdAt: Date;
  updatedAt: Date;
}