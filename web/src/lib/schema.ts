import { dicts } from "@/content/dict";
import type { Faq, LandingPage } from "@/content/pages/types";
import type { Lang, Project } from "@/content/types";
import {
  EMAIL, LAST_MODIFIED, LOGO, PHONE, SITE_NAME, SITE_NAME_AR, SITE_ORIGIN, SITE_URL, SOCIAL, ogImage,
} from "@/content/site";
import { absolute, absoluteAsset, homePath, pagePath, projectPath } from "./paths";

export const ORG_ID = `${SITE_URL}/#organization`;
export const SITE_ID = `${SITE_URL}/#website`;

const COUNTRIES = ["Syria", "United Arab Emirates", "Saudi Arabia", "Egypt", "South Africa", "Malaysia"];

const SERVICES_EN = [
  "Exhibition stand design", "3D visualization", "Exhibition stand fabrication and build", "LED and AV", "Branding and graphics",
  "Event marketing and promotion", "International events", "Custom and private events", "Hospitality and hostesses", "Event reels and coverage",
];

const place = (locality: string, country: string) => ({ "@type": "Place", address: { "@type": "PostalAddress", addressLocality: locality, addressCountry: country } });

export function organizationNode() {
  return {
    "@type": ["Organization", "ProfessionalService"],
    "@id": ORG_ID,
    name: SITE_NAME,
    alternateName: ["EVENTS HUB", SITE_NAME_AR, "Dash Marketing Events"],
    url: `${SITE_URL}/`,
    logo: { "@type": "ImageObject", "@id": `${SITE_URL}/#logo`, url: absoluteAsset(LOGO.src), width: LOGO.width, height: LOGO.height, caption: SITE_NAME },
    image: absoluteAsset(ogImage("home-en", "").src),
    description:
      "EVENTS HUB is the exhibitions and events studio of Dash Marketing. It designs and builds exhibition stands for Syrian and international shows from Damascus, with 3D visualization, fabrication, LED and AV, hospitality and event coverage.",
    slogan: "We’re your partners in success.",
    telephone: PHONE.label,
    email: EMAIL,
    address: { "@type": "PostalAddress", addressLocality: "Damascus", addressCountry: "SY" },
    location: [place("Damascus", "SY"), place("Atlanta, Georgia", "US"), place("New Cairo", "EG")],
    areaServed: COUNTRIES.map((name) => ({ "@type": "Country", name })),
    knowsLanguage: ["ar", "en"],
    knowsAbout: ["Exhibition stand design", "Exhibition stand construction", "3D visualization", "LED and AV for exhibitions", "Event production", "Exhibitions in Syria"],
    contactPoint: [
      { "@type": "ContactPoint", contactType: "sales", telephone: PHONE.label, email: EMAIL, availableLanguage: ["Arabic", "English"], areaServed: COUNTRIES },
    ],
    parentOrganization: { "@type": "Organization", "@id": `${SITE_ORIGIN}/#person`, name: "Dash Marketing", url: `${SITE_ORIGIN}/` },
    sameAs: [SOCIAL.instagram, SOCIAL.facebook, SOCIAL.linkedin, SOCIAL.youtube, SOCIAL.dash],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Exhibition stand design and build services",
      itemListElement: SERVICES_EN.map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
    },
  };
}

export function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": SITE_ID,
    name: SITE_NAME,
    alternateName: SITE_NAME_AR,
    url: `${SITE_URL}/`,
    inLanguage: ["ar", "en"],
    publisher: { "@id": ORG_ID },
  };
}

function breadcrumbNode(lang: Lang, url: string, trail: { name: string; url: string }[]) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: t.url })),
    inLanguage: lang,
  };
}

export const faqNode = (url: string, lang: Lang, items: Faq[]) => ({
  "@type": "FAQPage",
  "@id": `${url}#faq`,
  inLanguage: lang,
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

const graph = (...nodes: unknown[]) => ({ "@context": "https://schema.org", "@graph": [organizationNode(), websiteNode(), ...nodes] });

export function homeSchema(lang: Lang, projects: Project[]) {
  const url = absolute(homePath(lang));
  const d = dicts[lang];
  const nodes: unknown[] = [
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: d.meta.title,
      description: d.meta.description,
      inLanguage: lang,
      isPartOf: { "@id": SITE_ID },
      about: { "@id": ORG_ID },
      primaryImageOfPage: { "@type": "ImageObject", url: absoluteAsset(ogImage(`home-${lang}`, "").src), width: 1200, height: 630 },
      dateModified: LAST_MODIFIED,
    },
    {
      "@type": "ItemList",
      "@id": `${url}#projects`,
      name: lang === "ar" ? "أعمال EVENTS HUB في أجنحة المعارض" : "EVENTS HUB exhibition stand projects",
      itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: absolute(projectPath(lang, p.slug)), name: p.seo.breadcrumbName })),
    },
  ];
  nodes.push(faqNode(url, lang, d.info.faq));
  return graph(...nodes);
}

export function projectSchema(project: Project) {
  const lang = project.lang;
  const home = homePath(lang);
  const url = absolute(projectPath(lang, project.slug));
  const proposed = project.hero.specs.some((s) => /proposed|مقترح/i.test(String(s.value)));
  return graph(
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: project.seo.title,
      description: project.seo.description,
      inLanguage: lang,
      isPartOf: { "@id": SITE_ID },
      breadcrumb: { "@id": `${url}#breadcrumb` },
      primaryImageOfPage: { "@id": `${url}#image` },
      dateModified: LAST_MODIFIED,
    },
    {
      "@type": "CreativeWork",
      "@id": `${url}#project`,
      name: project.seo.breadcrumbName,
      description: project.seo.description,
      url,
      inLanguage: lang,
      creator: { "@id": ORG_ID },
      publisher: { "@id": ORG_ID },
      about: lang === "ar" ? "تصميم أجنحة المعارض" : "Exhibition stand design",
      image: { "@type": "ImageObject", "@id": `${url}#image`, url: absoluteAsset(ogImage(`project-${project.slug}-${lang}`, "").src), width: 1200, height: 630, caption: project.seo.image.alt },
      ...(proposed ? { creativeWorkStatus: "Proposed design" } : { creativeWorkStatus: "Completed" }),
      dateModified: LAST_MODIFIED,
    },
    breadcrumbNode(lang, url, [
      { name: "EVENTS HUB", url: absolute(home) },
      { name: lang === "ar" ? dicts.ar.header.nav.projects : "Projects", url: absolute(`${home}#projects`) },
      { name: project.seo.breadcrumbName, url },
    ]),
  );
}

export function pageSchema(lang: Lang, page: LandingPage, crumbHome: string) {
  const url = absolute(pagePath(lang, page.id));
  const nodes: unknown[] = [
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: page.seo.title,
      description: page.seo.description,
      inLanguage: lang,
      isPartOf: { "@id": SITE_ID },
      about: { "@id": ORG_ID },
      breadcrumb: { "@id": `${url}#breadcrumb` },
      primaryImageOfPage: { "@type": "ImageObject", url: absoluteAsset(ogImage(`page-${page.id}-${lang}`, "").src), width: 1200, height: 630 },
      dateModified: LAST_MODIFIED,
    },
    breadcrumbNode(lang, url, [
      { name: crumbHome, url: absolute(homePath(lang)) },
      { name: page.seo.breadcrumbName, url },
    ]),
  ];
  if (page.id === "exhibition-stand-design-syria" || page.id === "syrian-international-stands" || page.id === "services") {
    nodes.push({
      "@type": "Service",
      "@id": `${url}#service`,
      name: page.seo.breadcrumbName,
      serviceType: "Exhibition stand design and build",
      provider: { "@id": ORG_ID },
      areaServed: page.id === "exhibition-stand-design-syria" ? [{ "@type": "Country", name: "Syria" }] : COUNTRIES.map((name) => ({ "@type": "Country", name })),
      inLanguage: lang,
      url,
    });
  }
  const faqs = page.blocks.flatMap((b) => (b.type === "faq" ? b.items : []));
  if (faqs.length) nodes.push(faqNode(url, lang, faqs));
  return graph(...nodes);
}
