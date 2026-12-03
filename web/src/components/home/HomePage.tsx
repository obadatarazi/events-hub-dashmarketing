import { dicts } from "@/content/dict";
import { projects } from "@/content/projects";
import type { Lang } from "@/content/types";
import { JsonLd } from "../seo/JsonLd";
import { homeSchema } from "@/lib/schema";
import { SiteFooter } from "../layout/SiteFooter";
import { SiteHeader } from "../layout/SiteHeader";
import { PageMotion } from "../motion/PageMotion";
import { Configurator } from "./Configurator";
import { Hero } from "./Hero";
import { HomeInfo } from "./HomeInfo";
import { HomeProviders } from "./HomeProviders";
import { Quote } from "./Quote";
import { RenderReality } from "./RenderReality";
import { Intro, Marquee, Process, Services, Showcase, Stats } from "./Sections";

/* The Events calendar section stays hidden until real Damascus dates exist (see README). */
export function HomePage({ lang }: { lang: Lang }) {
  const dict = dicts[lang];
  const page = { kind: "home" } as const;
  return (
    <>
      <JsonLd data={homeSchema(lang, projects[lang])} />
      <a className="skip-link" href="#main">{dict.skip}</a>
      <HomeProviders loaderSub={dict.loaderSub}>
        <SiteHeader dict={dict} page={page} />
        <main id="main">
          <Hero dict={dict} />
          <Marquee items={dict.marquee} />
          <Intro dict={dict} />
          <Configurator dict={dict} />
          <Showcase dict={dict} projects={projects[lang]} />
          <RenderReality dict={dict} />
          <Services dict={dict} />
          <Process dict={dict} />
          <Stats dict={dict} />
          <HomeInfo dict={dict} />
          <Quote dict={dict} />
        </main>
        <SiteFooter dict={dict} page={page} />
        <PageMotion />
      </HomeProviders>
    </>
  );
}
