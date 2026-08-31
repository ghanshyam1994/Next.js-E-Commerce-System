import { ObjectId } from "mongodb";

export type UserRole = "customer" | "admin";

export interface User {
  _id?: ObjectId;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  image?: string;

  addresses: {
    _id?: ObjectId;
    firstName: string;
    lastName: string;
    address: string;
    apartment?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    phone: string;
    isDefault?: boolean;
  }[];

  wishlist: ObjectId[];

  createdAt: Date;
  updatedAt: Date;
}