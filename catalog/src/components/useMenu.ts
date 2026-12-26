"use client";
// Меню на телефоні на всю висоту під шапкою (Р-73). Верх меню — нижній край шапки в момент відкриття,
// тож воно стоїть рівно, навіть якщо сторінку трохи прокручено. Прокрутку сторінки зупиняє CSS (html:has).
import { useRef, useState } from "react";

export function useMenu() {
  const header = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [top, setTop] = useState(0);
  const toggle = () => {
    if (!open) setTop(header.current?.getBoundingClientRect().bottom ?? 0);
    setOpen(!open);
  };
  const headerProps = {
    ref: header,
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Escape") setOpen(false); },
    // Клавіатурою вийшли за межі меню: закриваємо, щоб фокус не опинився під ним.
    onBlur: (e: React.FocusEvent<HTMLElement>) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); },
  };
  return { open, setOpen, toggle, headerProps, menuStyle: { top } };
}
