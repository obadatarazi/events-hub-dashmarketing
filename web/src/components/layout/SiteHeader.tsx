"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Dict } from "@/content/dict";
import { homePath, pagePath, projectPath } from "@/lib/paths";
import { Logo } from "./icons";
import { SiteLink } from "./SiteLink";

export type PageRef = { kind: "home" } | { kind: "project"; slug: string } | { kind: "page"; id: string };

const NAV = ["configure", "projects", "services", "process", "quote"] as const;

export function SiteHeader({ dict, page }: { dict: Dict; page: PageRef }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const openRef = useRef(open);
  useEffect(() => { openRef.current = open; }, [open]);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (y > 500 && y > lastY + 4 && !openRef.current) setHidden(true);
      if (y < lastY - 4) setHidden(false);
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const lang = dict.lang;
  const home = page.kind === "home";
  const hash = (id: string) => (home ? `#${id}` : `${homePath(lang)}#${id}`);
  const label = (id: (typeof NAV)[number]) => (id === "quote" ? dict.header.nav.contact : dict.header.nav[id]);
  const pathFor = (l: "en" | "ar") =>
    page.kind === "project" ? projectPath(l, page.slug) : page.kind === "page" ? pagePath(l, page.id) : homePath(l);
  const close = () => setOpen(false);

  return (
    <header className={`header${scrolled ? " is-scrolled" : ""}${hidden ? " is-hidden" : ""}`} id="top">
      <div className="wrap">
        <SiteLink className="logo" href={home ? "#home" : homePath(lang)} aria-label={dict.header.logoLabel}>
          <Logo />
        </SiteLink>
        <nav className="nav" aria-label={dict.header.navLabel}>
          {NAV.map((id) => <SiteLink key={id} href={hash(id)}>{label(id)}</SiteLink>)}
        </nav>
        <div className="lang-switch" role="group" aria-label={dict.header.langLabel}>
          {(["ar", "en"] as const).map((l) => (
            <Link key={l} className={l === lang ? "is-on" : undefined} href={pathFor(l)} hrefLang={l} lang={l}
              aria-current={l === lang ? "true" : undefined} title={l === "ar" ? "العربية" : "English"}>
              {l.toUpperCase()}
            </Link>
          ))}
        </div>
        <SiteLink className="btn btn-primary header-cta magnetic" href={hash("quote")}><span>{dict.header.cta}</span></SiteLink>
        <button className="burger" type="button" aria-label={dict.header.openMenu} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span></span><span></span><span></span>
        </button>
      </div>
      <div className="nav-panel" hidden={!open}>
        {NAV.map((id) => <SiteLink key={id} href={hash(id)} onClick={close}>{label(id)}</SiteLink>)}
        <SiteLink className="btn btn-primary" href={hash("quote")} onClick={close}>{dict.header.cta}</SiteLink>
      </div>
    </header>
  );
}
