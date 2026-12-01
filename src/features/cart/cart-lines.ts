export interface CartLine {
  productId: string;
  name: string;
  unitPriceCents: number;
  quantity: number;
  tags: string[];
  currency: string;
  imageUrl: string | null;
}

export type CartDraft = Omit<CartLine, 'quantity'> & { quantity?: number };

const MAX_QTY = 99;

export function addLine(lines: CartLine[], draft: CartDraft): CartLine[] {
  const quantity = clampQty(draft.quantity ?? 1);
  const existing = lines.find((line) => line.productId === draft.productId);
  if (!existing) {
    return [...lines, { ...draft, quantity, imageUrl: draft.imageUrl }];
  }
  return lines.map((line) =>
    line.productId === draft.productId
      ? {
          ...line,
          name: draft.name,
          unitPriceCents: draft.unitPriceCents,
          currency: draft.currency,
          tags: draft.tags,
          imageUrl: draft.imageUrl,
          quantity: clampQty(line.quantity + quantity),
        }
      : line,
  );
}

export function addLines(lines: CartLine[], drafts: CartDraft[]): CartLine[] {
  return drafts.reduce((current, draft) => addLine(current, draft), lines);
}

export function setLineQty(lines: CartLine[], productId: string, quantity: number): CartLine[] {
  if (quantity <= 0) return lines.filter((line) => line.productId !== productId);
  return lines.map((line) => (line.productId === productId ? { ...line, quantity: clampQty(quantity) } : line));
}

export function setLinePrice(lines: CartLine[], productId: string, unitPriceCents: number): CartLine[] {
  return lines.map((line) => (line.productId === productId ? { ...line, unitPriceCents } : line));
}

export function lineCount(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function subtotalCents(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0);
}

function clampQty(quantity: number): number {
  return Math.min(MAX_QTY, Math.max(1, Math.floor(quantity)));
}
