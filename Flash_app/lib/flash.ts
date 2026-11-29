// FLASH sample data and helpers. Swap for real name resolution, bridge and cash-out partners later.

export const HYPE_USD = 30; // sample price

export type Contact = { handle: string; name: string; tint: string };
export const CONTACTS: Contact[] = [
  { handle: "@ada", name: "Ada", tint: "#FFD400" },
  { handle: "@tobi", name: "Tobi", tint: "#9BE3C1" },
  { handle: "@kemi", name: "Kemi", tint: "#FFB4A2" },
  { handle: "@sam", name: "Sam", tint: "#B9C6FF" },
];

export const CHAINS = ["Ethereum", "Arbitrum", "Base", "Solana"] as const;
export type SourceChain = (typeof CHAINS)[number];

export const METHODS = ["Bank account", "Debit card", "Mobile money"] as const;
export type Method = (typeof METHODS)[number];

export type Recipient = { kind: "name" | "link" | "address"; label: string } | null;

export function readRecipient(raw: string): Recipient {
  const t = raw.trim();
  if (/^@?[a-z0-9_]{2,20}$/i.test(t)) return { kind: "name", label: t.startsWith("@") ? t.toLowerCase() : "@" + t.toLowerCase() };
  if (/^(https?:\/\/)?flash\.to\/\S+$/i.test(t)) return { kind: "link", label: t.replace(/^https?:\/\//, "") };
  if (/^0x[0-9a-f]{40}$/i.test(t)) return { kind: "address", label: t.slice(0, 6) + "…" + t.slice(-4) };
  return null;
}

export const KIND_LABEL = { name: "FLASH name", link: "Payment link", address: "Wallet address" } as const;

export function makeLink(amount: number, note: string) {
  const slug = note.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24);
  return `flash.to/@you/${amount}${slug ? "?for=" + slug : ""}`;
}

export function cashOutFee(usd: number, instant: boolean, holder: boolean) {
  if (!instant || holder) return 0;
  return usd * 0.01;
}

const nf = (d: number) => new Intl.NumberFormat("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
export const fmt = (n: number, d = 2) => nf(d).format(n);
export const usd = (n: number) => "$" + fmt(n, 2);

export const TICKER = [
  ["@tobi", "@ada", 12, 0.9],
  ["@kemi", "flash.to/@sam", 40, 1.1],
  ["@dami", "@tobi", 3.5, 0.8],
  ["Base", "@kemi", 150, 2.4],
  ["@sam", "@ada", 7, 1.0],
  ["@zara", "@lola", 22, 0.9],
  ["Arbitrum", "@dami", 80, 2.1],
  ["@lola", "@kemi", 5, 0.7],
] as const;
