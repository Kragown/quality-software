export function pickAllowedFields<T extends Record<string, unknown>>(
  body: Record<string, unknown>,
  allowed: readonly (keyof T)[]
): Partial<T> {
  const result: Partial<T> = {};
  for (const key of allowed) {
    if (key in body) {
      result[key] = body[key as string] as T[keyof T];
    }
  }
  return result;
}

export const publicUserSelect = {
  id: true,
  email: true,
  displayName: true,
  phone: true,
  role: true,
  isAdmin: true,
  createdAt: true
} as const;

export const profileUpdateFields = ["displayName", "phone"] as const;
