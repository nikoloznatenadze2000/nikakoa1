/** Sums are kept in tetri. */
export const toTetri = (gel: number) => Math.round(gel * 100);
export const formatGel = (tetri: number) => `${(tetri / 100).toFixed(2)} ₾`;

export const PAYMENT_STATUS = { PENDING: "მოწმდება", PAID: "გადახდილია", FAILED: "არ შესრულდა", REFUNDED: "დაბრუნებულია" } as const;
