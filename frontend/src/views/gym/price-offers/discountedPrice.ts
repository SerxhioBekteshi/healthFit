export const discountedPrice = (
  regularPrice: number,
  discount: number
): number => {
  const cents = Math.round(regularPrice * 100);
  const discountedCents = Math.round((cents * (100 - discount)) / 100);
  return Math.min(cents - 1, Math.max(1, discountedCents)) / 100;
};
