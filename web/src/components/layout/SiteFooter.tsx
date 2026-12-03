import type { Dict } from "@/content/dict";
import { EMAIL, PHONE, PHONES_EXTRA, SOCIAL, WA_URL } from "@/content/site";
import { pagesDicts } from "@/content/pages";
import { PAGE_IDS } from "@/content/pages/types";
import { homePath, pagePath } from "@/lib/paths";
import { Rich } from "../Rich";
import { Split } from "../Split";
import { Logo, WhatsAppIcon } from "./icons";
import type { PageRef } from "./SiteHeader";
import { SiteLink } from "./SiteLink";

export function SiteFooter({ dict, page }: { dict: Dict; page: PageRef }) {
  const home = page.kind === "home";
  const hash = (id: string) => (home ? `#${id}` : `${homePath(dict.lang)}#${id}`);
  const f = dict.footer;
  const n = dict.header.nav;
  return (
    <>
      <footer className="footer">
        <div className="wrap">
          <div className="foot-cta">
            <Split as="p" className="foot-big" html={f.big} />
            <SiteLink className="btn btn-primary magnetic" href={hash("quote")}><span>{f.cta}</span></SiteLink>
          </div>
          <div className="foot-cols">
            <div>
              <SiteLink className="logo foot-logo" href={home ? "#home" : homePath(dict.lang)} aria-label={dict.header.logoLabel}>
                <Logo />
              </SiteLink>
              <p><Rich html={f.blurb} /></p>
            </div>
            <div>
              <h2>{f.explore}</h2>
              <SiteLink href={hash("configure")}>{n.configure}</SiteLink>
              <SiteLink href={hash("projects")}>{n.projects}</SiteLink>
              <SiteLink href={hash("services")}>{n.services}</SiteLink>
              <SiteLink href={hash("quote")}>{n.contact}</SiteLink>
            </div>
            <div>
              <h2>{f.guides}</h2>
              {PAGE_IDS.map((id) => <SiteLink key={id} href={pagePath(dict.lang, id)}>{pagesDicts[dict.lang].pageTitles[id]}</SiteLink>)}
            </div>
            <div>
              <h2>{f.contact}</h2>
              <a className="foot-phone" dir="ltr" href={PHONE.href}>{PHONE.label}</a>
              <a href={WA_URL} target="_blank" rel="noopener">{f.whatsapp}</a>
              <a dir="ltr" href={`mailto:${EMAIL}`}>{EMAIL}</a>
              {PHONES_EXTRA.map((p) => <a key={p.href} dir="ltr" href={p.href}>{p.label}</a>)}
            </div>
            <div>
              <h2>{f.officesTitle}</h2>
              {f.offices.map((o) => <p key={o}>{o}</p>)}
            </div>
            <div>
              <h2>{f.follow}</h2>
              <a href={SOCIAL.instagram} target="_blank" rel="noopener">{f.social.instagram}</a>
              <a href={SOCIAL.facebook} target="_blank" rel="noopener">{f.social.facebook}</a>
              <a href={SOCIAL.linkedin} target="_blank" rel="noopener">{f.social.linkedin}</a>
              <a href={SOCIAL.youtube} target="_blank" rel="noopener">{f.social.youtube}</a>
              <a href={SOCIAL.dash} target="_blank" rel="noopener">dashmarketing.us ↗</a>
            </div>
          </div>
        </div>
      </footer>
      <a className="wa-float" href={WA_URL} target="_blank" rel="noopener" aria-label={dict.waFloat}>
        <WhatsAppIcon />
      </a>
    </>
  );
}
