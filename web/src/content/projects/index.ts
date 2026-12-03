import type { Lang, Project } from "../types";
import en_eventsHubProposedMockup from "./en/events-hub-proposed-mockup";
import en_merakiDermaJeddah from "./en/meraki-derma-jeddah";
import en_texpoDamascus from "./en/texpo-damascus";
import en_texpoDamascusItServices from "./en/texpo-damascus-it-services";
import en_hitechDamascus from "./en/hitech-damascus";
import en_mannaiHitechDamascus from "./en/mannai-hitech-damascus";
import en_syrpetroDamascus from "./en/syrpetro-damascus";
import en_syrpetroDamascusAgt from "./en/syrpetro-damascus-agt";
import en_worldDefenseShowRiyadh from "./en/world-defense-show-riyadh";
import en_ictExhibitionCairo from "./en/ict-exhibition-cairo";
import en_issExhibitionKualaLumpur from "./en/iss-exhibition-kuala-lumpur";
import en_issExhibitionJohannesburg from "./en/iss-exhibition-johannesburg";
import en_gitexExhibitionDubai from "./en/gitex-exhibition-dubai";
import en_damphadExhibitionDamascus from "./en/damphad-exhibition-damascus";
import ar_eventsHubProposedMockup from "./ar/events-hub-proposed-mockup";
import ar_merakiDermaJeddah from "./ar/meraki-derma-jeddah";
import ar_texpoDamascus from "./ar/texpo-damascus";
import ar_texpoDamascusItServices from "./ar/texpo-damascus-it-services";
import ar_hitechDamascus from "./ar/hitech-damascus";
import ar_mannaiHitechDamascus from "./ar/mannai-hitech-damascus";
import ar_syrpetroDamascus from "./ar/syrpetro-damascus";
import ar_syrpetroDamascusAgt from "./ar/syrpetro-damascus-agt";
import ar_worldDefenseShowRiyadh from "./ar/world-defense-show-riyadh";
import ar_ictExhibitionCairo from "./ar/ict-exhibition-cairo";
import ar_issExhibitionKualaLumpur from "./ar/iss-exhibition-kuala-lumpur";
import ar_issExhibitionJohannesburg from "./ar/iss-exhibition-johannesburg";
import ar_gitexExhibitionDubai from "./ar/gitex-exhibition-dubai";
import ar_damphadExhibitionDamascus from "./ar/damphad-exhibition-damascus";

/** Projects in homepage rail order. */
export const projects: Record<Lang, Project[]> = {
  en: [en_eventsHubProposedMockup, en_gitexExhibitionDubai, en_hitechDamascus, en_syrpetroDamascus, en_damphadExhibitionDamascus, en_worldDefenseShowRiyadh, en_merakiDermaJeddah, en_texpoDamascusItServices, en_issExhibitionJohannesburg, en_texpoDamascus, en_syrpetroDamascusAgt, en_issExhibitionKualaLumpur, en_ictExhibitionCairo, en_mannaiHitechDamascus],
  ar: [ar_eventsHubProposedMockup, ar_gitexExhibitionDubai, ar_hitechDamascus, ar_syrpetroDamascus, ar_damphadExhibitionDamascus, ar_worldDefenseShowRiyadh, ar_merakiDermaJeddah, ar_texpoDamascusItServices, ar_issExhibitionJohannesburg, ar_texpoDamascus, ar_syrpetroDamascusAgt, ar_issExhibitionKualaLumpur, ar_ictExhibitionCairo, ar_mannaiHitechDamascus],
};

export const projectSlugs = projects.en.map((p) => p.slug);

export function getProject(lang: Lang, slug: string): Project | undefined {
  return projects[lang].find((p) => p.slug === slug);
}
