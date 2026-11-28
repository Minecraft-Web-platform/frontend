export const normalizePlayerDate = (dateToNormalize?: string | null): string => {
  if (!dateToNormalize) return "-";
  const cleanDate = dateToNormalize.split("[")[0];
  const date = new Date(cleanDate);
  if (Number.isNaN(date.getTime())) return "-";

  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const year = date.getUTCFullYear();
  return `${day}.${month}.${year}`;
};
