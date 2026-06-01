// Plan / access helpers. Free accounts -> movies & series only.
// Paying (active subscription) accounts -> also live channels.

export function hasLiveAccess(user) {
  if (!user) return false;
  if (user.role === "ADMIN") return true;
  return user.subscriptionStatus === "ACTIVE";
}

export const PLAN = {
  price: 29.9,
  currency: "BRL",
  reason: "QPCSR Premium — Ao Vivo + Filmes + Séries",
  frequency: 1,
  frequency_type: "months",
};
