"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type MouseEvent } from "react";
import type { Dict } from "@/content/dict";
import type { QuoteField } from "@/content/dict/types";
import { EMAIL, PHONE, WA_URL } from "@/content/site";
import { WhatsAppIcon } from "../layout/icons";
import { useMotion } from "../motion/MotionProvider";
import { Split } from "../Split";
import { useHome, type BoothRequest } from "./HomeProviders";

const FIELDS: QuoteField[] = ["name", "company", "email", "phone", "type", "event", "dates"];
const fill = (t: string, o: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k) => o[k]);

/** WhatsApp-only quote form: builds a prefilled wa.me message from the fields and any booth sent from the configurator. */
export function Quote({ dict }: { dict: Dict }) {
  const q = dict.quote;
  const { request } = useHome();
  const { scrollToEl } = useMotion();
  const formRef = useRef<HTMLFormElement>(null);
  const carryRef = useRef<HTMLDivElement>(null);
  const waRef = useRef<HTMLAnchorElement>(null);
  const customRef = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState<{ text: string; error: boolean } | null>(null);
  const [nameInvalid, setNameInvalid] = useState(false);
  const [customSize, setCustomSize] = useState(false);
  const booth = request;
  const f = q.form;
  const sizeLabels = useMemo(
    () => Object.fromEntries(f.sizeGroups.flatMap((g) => g.options.map((o) => [o.value, o.label] as const))),
    [f.sizeGroups],
  );

  const waText = useCallback((b: BoothRequest | null) => {
    const form = formRef.current;
    if (!form) return WA_URL;
    const fd = new FormData(form);
    const get = (k: string) => String(fd.get(k) || "");
    const lines = [q.wa.hi];
    FIELDS.forEach((k) => get(k) && lines.push(`${q.wa.fields[k]}: ${get(k)}`));
    if (b) lines.push(fill(q.wa.boothLine, { size: b.text.size, accent: b.text.accent, mods: b.text.mods }));
    else {
      const size = get("size");
      const sizeVal = size === "custom" ? get("sizeCustom").trim() : (sizeLabels[size] || size);
      if (sizeVal) lines.push(fill(q.wa.boothSize, { v: sizeVal }));
    }
    if (get("msg")) lines.push(get("msg"));
    return `${WA_URL}?text=${encodeURIComponent(lines.join("\n"))}`;
  }, [q, sizeLabels]);

  // The href depends on live form values, so it is written to the DOM rather than kept in state.
  const refresh = useCallback(() => {
    if (waRef.current) waRef.current.href = waText(booth);
  }, [waText, booth]);
  useEffect(refresh, [refresh]);

  useEffect(() => {
    if (!customSize) return;
    customRef.current?.focus();
  }, [customSize]);

  // "Request this booth" from the configurator
  useEffect(() => {
    if (!request) return;
    const form = formRef.current;
    if (!form) return;
    (form.elements.namedItem("type") as HTMLSelectElement).selectedIndex = 0;
    const sizeEl = form.elements.namedItem("size") as HTMLSelectElement;
    // Configurator still uses "island"; quote form uses "island-stand".
    sizeEl.value = request.size === "island" ? "island-stand" : request.size;
    setCustomSize(false);
    refresh();
    scrollToEl(document.getElementById("quote"));
    const t = setTimeout(() => {
      const c = carryRef.current;
      if (!c) return;
      c.classList.remove("flash"); void c.offsetWidth; c.classList.add("flash");
    }, 900);
    return () => clearTimeout(t);
  }, [request, refresh, scrollToEl]);

  const send = (e: FormEvent | MouseEvent) => {
    e.preventDefault();
    const name = formRef.current?.elements.namedItem("name") as HTMLInputElement | null;
    if (!name) return;
    const bad = !name.value.trim();
    setNameInvalid(bad);
    if (bad) { setNote({ text: q.wa.needName, error: true }); name.focus(); return; }
    if (customSize && !customRef.current?.value.trim()) {
      setNote({ text: q.wa.needCustomSize, error: true });
      customRef.current?.focus();
      return;
    }
    setNote({ text: q.wa.opening, error: false });
    window.open(waText(booth), "_blank", "noopener");
  };

  return (
    <section className="section quote" id="quote">
      <div className="wrap quote-grid">
        <div className="quote-copy">
          <p className="section-kicker">{q.kicker}</p>
          <Split html={q.title} />
          <p className="section-sub">{q.sub}</p>
          <ul className="quote-points">{q.points.map((p) => <li key={p}>{p}</li>)}</ul>
          <a className="wa-inline" href={WA_URL} target="_blank" rel="noopener"><WhatsAppIcon />{q.waInline}</a>
          <div className="quote-contact">
            <a className="qc-phone" dir="ltr" href={PHONE.href}>{PHONE.label}</a>
            <a dir="ltr" href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <span>{q.offices}</span>
          </div>
        </div>
        <form className="quote-form" id="quote-form" noValidate ref={formRef} onInput={refresh} onChange={refresh} onSubmit={send}>
          <div className="cfg-carry" id="cfg-carry" hidden={!booth} ref={carryRef}>
            {booth && (
              <>
                <b>{q.wa.carryTitle}</b>{booth.text.size} · {q.wa.accentWord} <span style={{ color: booth.accent }}>●</span>{" "}
                <bdi dir="ltr">{booth.text.accent}</bdi> · {booth.text.mods}
              </>
            )}
          </div>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
            style={{ position: "absolute", top: 0, left: 0, width: 1, height: 1, opacity: 0, pointerEvents: "none", overflow: "hidden", clip: "rect(0,0,0,0)" }} />
          <div className="row2">
            <label>{f.name}<input name="name" required autoComplete="name" placeholder={f.namePh} className={nameInvalid ? "is-invalid" : undefined} /></label>
            <label>{f.company}<input name="company" autoComplete="organization" placeholder={f.companyPh} /></label>
          </div>
          <div className="row2">
            <label>{f.email}<input name="email" type="email" required autoComplete="email" placeholder={f.emailPh} /></label>
            <label>{f.phone}<input name="phone" autoComplete="tel" placeholder={f.phonePh} /></label>
          </div>
          <div className="row2">
            <label>{f.type}
              <select name="type" id="q-type">{f.types.map((t) => <option key={t}>{t}</option>)}</select>
            </label>
            <label>{f.size}
              <select
                name="size"
                id="q-size"
                onChange={(e) => setCustomSize(e.target.value === "custom")}
              >
                {f.sizeGroups.map((group, i) =>
                  group.label ? (
                    <optgroup key={group.label} label={group.label}>
                      {group.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </optgroup>
                  ) : (
                    group.options.map((o) => <option key={o.value || `empty-${i}`} value={o.value}>{o.label}</option>)
                  ),
                )}
              </select>
            </label>
          </div>
          {customSize && (
            <label>
              {f.customSize}
              <input
                ref={customRef}
                name="sizeCustom"
                id="q-size-custom"
                placeholder={f.customSizePh}
                autoComplete="off"
                dir="ltr"
                required
              />
            </label>
          )}
          <div className="row2">
            <label>{f.event}<input name="event" placeholder={f.eventPh} /></label>
            <label>{f.dates}<input name="dates" placeholder={f.datesPh} /></label>
          </div>
          <label>{f.msg}<textarea name="msg" rows={3} placeholder={f.msgPh}></textarea></label>
          <div className="form-actions">
            <a className="btn btn-primary magnetic" id="q-wa" href={WA_URL} ref={waRef} target="_blank" rel="noopener" onClick={send}><span>{f.send}</span></a>
          </div>
          <p className="form-note" id="form-note" role="status" aria-live="polite" style={note?.error ? { color: "#ff7a7a" } : undefined}>{note?.text}</p>
        </form>
      </div>
    </section>
  );
}
