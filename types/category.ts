import { ObjectId } from "mongodb";

export interface Category {
  _id?: ObjectId;

  name: string;

  slug: string;

  description?: string;

  image?: string;

  parentId?: ObjectId | null;

  status: "active" | "inactive";

  createdAt: Date;

  updatedAt: Date;
}