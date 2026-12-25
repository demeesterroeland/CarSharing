export function calcTripAmount(
  km: number,
  pricePerKm: number,
  discount: number,
  discountLong: number
): number {
  const shortKm = Math.min(km, 500);
  const longKm = Math.max(km - 500, 0);
  return pricePerKm * shortKm * (1 - discount) + pricePerKm * longKm * (1 - discountLong);
}

/**
 * The amount of a saved trip whose distance changes while car and driver stay the same. It keeps
 * the price and discount the trip was entered with. Those are not saved, so the old amount is
 * scaled: exact when only the price changed since, or when both distances are at most 500 km.
 */
export function rescaleTripAmount(
  saved: { km: number; amount: number },
  km: number,
  pricePerKm: number,
  discount: number,
  discountLong: number
): number {
  if (km === saved.km) return saved.amount;
  const today = calcTripAmount(km, pricePerKm, discount, discountLong);
  // A 0 km trip has no price of its own yet.
  if (saved.km <= 0) return today;
  const savedToday = calcTripAmount(saved.km, pricePerKm, discount, discountLong);
  if (savedToday <= 0) return (saved.amount / saved.km) * km;
  return saved.amount * (today / savedToday);
}

export function calcPricePerLiter(amount: number, liters: number): number {
  if (liters === 0) return 0;
  return amount / liters;
}

export function calcPaymentYear(date: string): number {
  return Number(date.slice(0, 4)) - 1;
}
