import { ObjectId } from "mongodb";

export function serializeMongo<T>(
  value: T
): T {
  if (value instanceof ObjectId) {
    return value.toString() as T;
  }

  if (value instanceof Date) {
    return value.toISOString() as T;
  }

  if (Array.isArray(value)) {
    return value.map((item) =>
      serializeMongo(item)
    ) as T;
  }

  if (
    value !== null &&
    typeof value === "object"
  ) {
    const result: Record<
      string,
      unknown
    > = {};

    for (const [key, val] of Object.entries(
      value as Record<string, unknown>
    )) {
      result[key] =
        serializeMongo(val);
    }

    return result as T;
  }

  return value;
}