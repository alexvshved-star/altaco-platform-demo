"use client";
import { useEffect, useState } from "react";
import { readCart, type CartLine } from "@/scripts/cart";

/** Заявка з localStorage; оновлюється при змінах у цій і в інших вкладках. */
export function useCart(): CartLine[] | null {
  const [lines, setLines] = useState<CartLine[] | null>(null);
  useEffect(() => {
    const read = () => setLines(readCart());
    read();
    window.addEventListener("altaco:cart", read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener("altaco:cart", read);
      window.removeEventListener("storage", read);
    };
  }, []);
  return lines;
}
