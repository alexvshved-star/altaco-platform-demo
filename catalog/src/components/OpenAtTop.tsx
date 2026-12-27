"use client";
// Новий розділ відкривається з початку (Р-81). Next не прокручує вгору, коли сторінку зсунуто менше
// ніж на висоту смуги: вміст ще «видно», але його верх уже під закріпленою смугою.
// «Назад/Вперед» і переходи до якоря не чіпаємо.
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export default function OpenAtTop() {
  const path = usePathname();
  const last = useRef(path);
  const popped = useRef("");
  useEffect(() => {
    const onPop = () => { popped.current = window.location.pathname; };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  useEffect(() => {
    if (last.current === path) return;
    last.current = path;
    const back = popped.current === window.location.pathname;
    popped.current = "";
    if (!back && !window.location.hash && window.scrollY > 0 && window.scrollY < 80) window.scrollTo(0, 0);
  }, [path]);
  return null;
}
