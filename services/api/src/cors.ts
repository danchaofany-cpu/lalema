export const parseCorsOrigins = (value = process.env.CORS_ORIGINS): string[] | true => {
  if (!value || value.trim() === "*") {
    return true;
  }

  return value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

