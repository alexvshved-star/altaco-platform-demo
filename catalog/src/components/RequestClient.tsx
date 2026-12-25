"use client";
// Заявка: кошик у браузері, сляби, суми за позиціями й разом. «Сформувати КП в PDF» →
// «Переглянути / Завантажити PDF / Поділитися PDF» — як на NEURICA (pdf-actions.ts).
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { readCart, writeCart, type CartLine } from "@/scripts/cart";
import { useCart } from "./useCart";
import MailForm from "./MailForm";
import { localePath } from "@/i18n";
import { qtySummary } from "@/lib/qty";
import { countWord } from "@/lib/plural";
import { lineTotal as slabLineTotal, requestMailText, splitOffer } from "@/lib/requestMail";
import { kpStamp } from "@/lib/kpNumber";
import { useLocale } from "@/i18n/useLocale";

export interface RequestItem {
  id: string; name: string; path: string; img: string; pdfImg: string; cover: string; type: string; finish: string;
  coll: string; format: string; thick: string; area: number; price: number; slab: number; stock: boolean; city: string; step: number;
  /** Шматок сляба (Р-43): ціна й кількість — за шматок. */
  piece?: boolean;
}

type Pdf =
  | { state: "idle" | "building" | "error" | "stale" | "only-stock" }
  | { state: "ready"; url: string; name: string; file: File | Blob; share: boolean };

const fmt = (loc: string) => ({
  eur: (n: number) => "€" + new Intl.NumberFormat(loc, { maximumFractionDigits: 0 }).format(n),
  num: (n: number) => new Intl.NumberFormat(loc, { maximumFractionDigits: 1 }).format(n),
});
const plain = (s: string) => s.replace(/[\u00A0\u2009\u202F]/g, " "); // шрифт PDF має лише звичайний пробіл
const lineTotal = (m: RequestItem, q: number) => slabLineTotal(m.slab, q);

/** Поле кількості. Нативний change (Enter, стрілки або вихід з поля), а не кожна введена цифра.
 *  Поле не перестворюється після зміни, тож фокус лишається для наступного натискання (Р-48). */
function QtyInput({ q, step, onQty }: { q: number; step: number; onQty: (v: number) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (ref.current) ref.current.value = String(q); }, [q]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.onchange = () => {
      let v = Number(el.value.replace(",", "."));
      if (!Number.isFinite(v) || v < step) v = step;
      v = Math.round(v / step) * step;
      el.value = String(v);
      if (v !== q) onQty(v);
    };
  });
  return <input type="number" inputMode="decimal" min={step} step={step} defaultValue={q} data-q ref={ref} />;
}

export default function RequestClient({ items }: { items: RequestItem[] }) {
  const { locale, t } = useLocale();
  const { eur, num } = fmt(t.numberLocale);
  const u = t.ui;
  const P = t.pdf;
  const byId = useMemo(() => new Map(items.map((m) => [m.id, m])), [items]);
  const cart = useCart();
  const lines = (cart ?? []).flatMap((l) => (byId.get(l.id) ? [{ m: byId.get(l.id)!, q: l.q }] : []));
  const [pdf, setPdf] = useState<Pdf>({ state: "idle" });
  const [shareMsg, setShareMsg] = useState("");
  const ticket = useRef(0);
  const sharing = useRef(false);
  const client = useRef<HTMLInputElement>(null);
  const [channel, setChannel] = useState("");

  // Після повторної зміни підказка залишається, доки не сформовано нове КП.
  useEffect(() => {
    if (pdf.state === "ready") return () => URL.revokeObjectURL(pdf.url);
  }, [pdf]);

  const drop = (next: "stale" | "idle") => {
    ticket.current++;
    setPdf((p) => {
      const had = p.state === "ready" || p.state === "building" || p.state === "stale";
      return { state: next === "stale" && !had ? "idle" : next };
    });
    setShareMsg("");
  };
  useEffect(() => {
    const onOther = () => drop("stale");
    window.addEventListener("storage", onOther);
    return () => window.removeEventListener("storage", onOther);
  }, []);

  const update = (mut: (c: CartLine[]) => CartLine[]) => {
    writeCart(mut(readCart()));
    drop("stale");
  };

  // Р-46: сума «разом», КП і лист рахуються лише з позицій у наявності.
  const { inOffer, toOrder, total } = splitOffer(lines);
  const vol = qtySummary(inOffer.map((l) => ({ q: l.q, piece: l.m.piece })), P, num);
  const orderOnly = toOrder.map((l) => l.m.name);
  const volWord = (n: number, piece: boolean) => countWord(n, piece ? "piece" : "slab", locale).toUpperCase();

  async function make() {
    const ls = inOffer;
    if (!ls.length) { setPdf({ state: "only-stock" }); return; }
    drop("idle");
    const my = ++ticket.current;
    setPdf({ state: "building" });
    try {
      const d = new Date();
      const pad = (n: number) => String(n).padStart(2, "0");
      const { no, date, validUntil } = kpStamp(d);
      const name = `ALTACO_Commercial_Offer_${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.pdf`;
      const first = ls[0].m;
      const kVol = qtySummary(ls.map((l) => ({ q: l.q, piece: l.m.piece })), P, (n) => plain(num(n)));
      const kTotal = total;
      const { buildKpPdf, pdfFile, canSharePdf } = await import("@/scripts/kp-pdf");
      const blob = await buildKpPdf({
        no,
        date,
        validUntil,
        title: ls.length === 1 ? first.name : P.selection,
        sub: ls.length === 1 ? `${first.type} / ${first.finish}`.toUpperCase() : P.positions.replace("{n}", String(ls.length)),
        coll: ls.length === 1 ? first.coll : P.warehouse,
        labels: P,
        qty: kVol.long,
        qtyShort: kVol.short,
        total: plain(eur(kTotal)),
        client: (client.current?.value ?? "").trim(),
        cover: first.cover,
        rows: ls.map(({ m, q }) => ({
          name: m.name, q: plain(num(q)), qUnit: plain(`${num(q)} ${m.piece ? P.unitPc : P.unitSl}`), slabPrice: plain(eur(m.slab)), total: plain(eur(lineTotal(m, q))), price: plain(eur(m.price)),
          type: m.type, finish: m.finish, format: plain(m.format), area: plain(new Intl.NumberFormat(t.numberLocale, { minimumFractionDigits: 2, maximumFractionDigits: 3 }).format(m.area)) + " " + u.m2, coll: m.coll, img: m.pdfImg,
          half: q % 1 !== 0 ? P.half : "",
          qWord: countWord(q, m.piece ? "piece" : "slab", locale),
          piece: m.piece,
        })),
      });
      if (my !== ticket.current) return;
      const file = pdfFile(blob, name);
      setPdf({ state: "ready", url: URL.createObjectURL(file), name, file, share: canSharePdf(file) });
    } catch (err) {
      console.error(err);
      if (my === ticket.current) setPdf({ state: "error" });
    }
  }

  async function share() {
    if (pdf.state !== "ready" || sharing.current) return;
    const sent = pdf.file;
    const version = ticket.current;
    setShareMsg("");
    sharing.current = true;
    try {
      await navigator.share({ files: [sent as File] });
      if (version === ticket.current) setShareMsg(u.pdfShared);
    } catch (e) {
      if (version === ticket.current && !(e instanceof DOMException && e.name === "AbortError")) setShareMsg(u.pdfShareFail);
    } finally {
      sharing.current = false;
    }
  }

  const status: Record<string, [string, string]> = {
    building: [u.pdfBuilding, ""],
    ready: [u.pdfReady, ""],
    error: [u.pdfError, "err"],
    stale: [u.pdfStale, "warn"],
    "only-stock": [u.kpOnlyStock, "err"],
  };
  const [msg, cls] = status[pdf.state] ?? ["", ""];

  return (
    <>
      <main className="wrap" style={{ paddingTop: 32, paddingBottom: 48 }}>
        <h1 className="ghost">{u.requestTitle}</h1>
        <p className="lead" style={{ marginTop: 16 }}>{u.requestLead}</p>

        {cart !== null && lines.length === 0 && (
          <div className="cart-empty" data-empty>
            <span style={{ fontSize: 15, color: "#4c5158" }}>{u.requestEmpty}</span>
            <Link className="btn btn-line" href={localePath(locale, "/katalog/")}>{u.toCatalog}</Link>
          </div>
        )}

        {lines.length > 0 && (
          <div data-full>
            <ul className="cart-list">
              {lines.map(({ m, q }) => (
                <li className="cart-row" key={m.id} data-id={m.id}>
                  <Link href={m.path} aria-label={m.name} style={{ flex: "0 0 auto", display: "block", borderRadius: 10 }}><img src={m.img} alt="" /></Link>
                  <span className="info">
                    <Link href={m.path} className="h9" style={{ fontSize: 17, color: "#7d8086", textDecoration: "none" }}>{m.name}</Link>
                    <span className="small-up">{[m.type, m.finish, m.thick ? `${m.thick} ${u.mm}` : ""].filter(Boolean).join(" · ")}</span>
                    <span className="small-up" style={{ color: m.stock ? "#111820" : "#d1102a" }}>{m.stock ? `${u.inStock} · ${m.city}` : u.onOrder}</span>
                    <span style={{ fontSize: 13, color: "#5e636a" }}>{eur(m.slab)} {m.piece ? u.perPiece : u.perSlab} · {eur(m.price)} {u.perM2}</span>
                  </span>
                  <label className="qty">{m.piece ? u.pieces : u.slabs}
                    <QtyInput q={q} step={m.step} onQty={(v) => update((c) => c.map((l) => (l.id === m.id ? { id: m.id, q: v } : l)))} />
                  </label>
                  <span className="sum">
                    {m.stock ? (
                      <>
                        <span className="h9" style={{ fontSize: 18 }} data-line-total>{eur(lineTotal(m, q))}</span>
                        <span style={{ fontSize: 12, color: "#5e636a" }}>{num(q)} × {eur(m.slab)}</span>
                      </>
                    ) : (
                      <span style={{ fontSize: 12, color: "#5e636a", maxWidth: 160, textAlign: "right" }} data-to-order>{u.toOrderPrice}</span>
                    )}
                    <button type="button" className="lnk ulink" style={{ minHeight: 36, fontSize: 12 }} data-remove onClick={() => update((c) => c.filter((l) => l.id !== m.id))}>{u.remove}</button>
                  </span>
                </li>
              ))}
            </ul>
            {inOffer.length > 0 && (
              <div className="prices" style={{ marginTop: 24 }}>
                {(vol.slabs > 0 || vol.pieces === 0) && <span><span className="v h9" data-slabs>{num(vol.slabs)}</span><span className="u">{volWord(vol.slabs, false)}</span></span>}
                {vol.pieces > 0 && <span><span className="v h9" data-pieces>{num(vol.pieces)}</span><span className="u">{volWord(vol.pieces, true)}</span></span>}
                <span><span className="v h9" style={{ color: "#111820" }} data-total>{eur(total)}</span><span className="u">{(toOrder.length ? u.totalInOffer : u.total).toUpperCase()}</span></span>
                <span className="note">{t.card.priceNote}</span>
              </div>
            )}
            {orderOnly.length > 0 && <p className="msg err" style={{ fontSize: 12, marginTop: 12 }}>{u.orderOnlyNote.replace("{names}", orderOnly.join(", "))}</p>}
            <div className="btn-row">
              <Link className="btn btn-line" href={localePath(locale, "/katalog/")}>{u.addMore}</Link>
              <button type="button" className="btn btn-gold" data-make onClick={make} disabled={pdf.state === "building"}>{u.makeKp}</button>
            </div>
            <p style={{ margin: "10px 0 0", fontSize: 12, lineHeight: 1.45, color: "#7d8086" }}>{u.kpRules}</p>
            <p role="status" className={`msg ${cls}`} data-pdf-status>{msg}</p>
            {pdf.state === "ready" && (
              <section className="pdf-box" aria-label={u.pdfAria} data-pdf>
                <p style={{ margin: 0, fontSize: 13, overflowWrap: "anywhere" }} data-pdf-filename>{pdf.name}</p>
                <div className="acts">
                  <a className="btn btn-line" style={{ color: "#7a6236" }} target="_blank" rel="noopener" href={pdf.url} data-pdf-view>{u.pdfView}</a>
                  <a className="btn btn-line" style={{ color: "#7a6236" }} href={pdf.url} download={pdf.name} data-pdf-download>{u.pdfDownload}</a>
                  {pdf.share && <button type="button" className="btn btn-gold" onClick={share} data-pdf-share>{u.pdfShare}</button>}
                </div>
                <p style={{ margin: "10px 0 0", fontSize: 12, lineHeight: 1.45, color: "#5e636a" }}>{pdf.share ? u.pdfHelpShare : u.pdfHelpNoShare}</p>
                {shareMsg && <p role="status" style={{ margin: "8px 0 0", fontSize: 12 }}>{shareMsg}</p>}
              </section>
            )}
          </div>
        )}
      </main>

      <section className="dark" aria-labelledby="req-h">
        <div className="wrap" style={{ paddingTop: 40, paddingBottom: 48 }}>
          <h2 id="req-h" className="h9" style={{ margin: 0, fontSize: "clamp(28px, 5vw, 40px)", color: "#f3f4f5" }}>{u.contactsTitle}</h2>
          <MailForm
            subject={u.mailSubjectRequest}
            note={u.sendReq}
            style={{ marginTop: 22 }}
            extra={() => requestMailText(lines.map(({ m, q }) => ({ name: m.name, spec: [m.finish, m.format].filter(Boolean).join(", "), q, slab: m.slab, stock: m.stock, piece: m.piece })), u, eur, num)}
            resetKey={`${channel}|${lines.map((l) => `${l.m.id}:${l.q}`).join(",")}`}
          >
            <div className="two">
              <label>{u.name}<input type="text" name="name" autoComplete="name" ref={client} onChange={() => drop("stale")} /></label>
              <label>{u.contact}<input type="text" name="contact" autoComplete="tel" /></label>
            </div>
            <fieldset style={{ margin: 0, padding: 0, border: 0 }}>
              <legend style={{ padding: 0, fontSize: 14 }}>{u.how}</legend>
              <input type="hidden" name="channel" value={channel} />
              <div className="chips">
                {u.channels.map((c) => <button type="button" key={c} aria-pressed={channel === c} onClick={() => setChannel(c)}>{c}</button>)}
              </div>
            </fieldset>
            <label>{u.comment}<textarea name="text" rows={3} /></label>
          </MailForm>
        </div>
      </section>
    </>
  );
}
