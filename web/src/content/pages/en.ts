import type { PagesDict } from "./types";

const quoteCta = (title: string, text: string, waText: string) => ({
  script: "your brand",
  title,
  text,
  primary: "Request a quote",
  whatsapp: "Chat on WhatsApp",
  whatsappText: waText,
});

const en: PagesDict = {
  crumbsLabel: "Breadcrumb",
  home: "EVENTS HUB",
  relatedKicker: "Keep reading",
  go: "→",
  viewProject: "View project →",
  pageTitles: {
    "exhibition-stand-design-syria": "Exhibition stand design in Syria",
    "syrian-international-stands": "Syrian and international exhibition stands",
    "best-exhibition-stand-companies": "How to choose the best exhibition stand company",
    services: "Exhibition stand design and build services",
    faq: "Exhibition stand design FAQ",
  },
  pages: {
    "exhibition-stand-design-syria": {
      id: "exhibition-stand-design-syria",
      seo: {
        title: "Exhibition Stand Design in Syria | Damascus | EVENTS HUB",
        description:
          "Exhibition stand design and build in Syria by EVENTS HUB, a Damascus team: 3D concept, fabrication, LED & AV and install for HiTech, SYRPETRO, TEXPO and DAMPHAD.",
        breadcrumbName: "Exhibition stand design in Syria",
        shareImage: "photos/events-hub-proposed-mockup/booth-corner.jpg",
        shareAlt: "EVENTS HUB logo over the EVENTS HUB brand exhibition booth concept, black with lime lighting",
      },
      hero: {
        eyebrow: "Syria · Exhibition stands",
        title: "Exhibition stand design <span class=\"script\">in Syria</span>",
        lede: "EVENTS HUB by Dash Marketing designs and builds exhibition stands in Syria, with a team based in Damascus. We take a stand from 3D concept to fabrication, LED and AV, and on-site installation for Syrian and international exhibitors.",
        specsLabel: "At a glance",
        specs: [
          { label: "Based in", value: "Damascus, Syria" },
          { label: "Syrian shows built", value: "HiTech, SYRPETRO, TEXPO, DAMPHAD" },
          { label: "Scope", value: "Design, 3D, build, LED &amp; AV, install" },
          { label: "Languages", value: "Arabic and English" },
        ],
      },
      blocks: [
        {
          type: "text",
          title: "A local team for Syrian exhibitions",
          paragraphs: [
            "Exhibiting in Syria means working with local venues, local suppliers and tight show calendars. EVENTS HUB runs from Damascus, so design, fabrication and installation are handled by one team close to the show floor instead of being outsourced.",
            "We have built stands at Damascus shows including HiTech, SYRPETRO, TEXPO and DAMPHAD, for technology companies, energy companies and government bodies. Each project page below shows the finished stand.",
            "Because the same team also produces stands abroad, a Syrian company can use one partner at home and in the Gulf, Africa, Asia and Egypt.",
          ],
        },
        {
          type: "cards",
          title: "What we deliver for a stand in Syria",
          items: [
            { title: "Stand concept and layout", text: "A design built around your goals, the hall’s sightlines and the stand type: inline, corner, semi-island or island." },
            { title: "3D visualization", text: "Photoreal renders and a walk-around you approve before any panel is cut." },
            { title: "Fabrication and build", text: "Joinery, CNC cutting, finishing and installation by our own crew." },
            { title: "LED, AV and lighting", text: "LED walls, screens, sound and backlit branding, plus the content loop that plays on them." },
            { title: "Branding and print", text: "Backlit logos, large-format graphics, roll-ups and branded merchandise." },
            { title: "Hospitality and coverage", text: "Hostesses and ushers, plus reels and photo or video coverage for your social media." },
          ],
        },
        {
          type: "projects",
          title: "Stands we built in Damascus",
          intro: "Real stands at Syrian exhibitions, with photos and details.",
          slugs: ["hitech-damascus", "mannai-hitech-damascus", "syrpetro-damascus", "syrpetro-damascus-agt", "damphad-exhibition-damascus", "texpo-damascus", "texpo-damascus-it-services"],
        },
        {
          type: "cards",
          title: "How a stand project runs, step by step",
          ordered: true,
          items: [
            { title: "Brief", text: "Goals, floor plan, venue rules, budget and dates." },
            { title: "3D concept", text: "Renders and a walk-around you can comment on." },
            { title: "Production", text: "Shop drawings, fabrication, print and AV preparation." },
            { title: "Install", text: "Our crew builds, lights and tests the stand on site." },
            { title: "Show day", text: "On-call support, content and live coverage." },
            { title: "Dismantle", text: "Clean teardown, storage or reuse of key pieces." },
          ],
        },
        {
          type: "faq",
          title: "Questions about exhibiting in Syria",
          items: [
            { q: "Who designs and builds exhibition stands in Syria?", a: "EVENTS HUB by Dash Marketing designs and builds exhibition stands in Syria from Damascus. Its portfolio includes stands at HiTech, SYRPETRO, TEXPO and DAMPHAD in Damascus." },
            { q: "Can one company handle design, build, LED and installation?", a: "Yes. EVENTS HUB covers stand design, 3D visualization, fabrication, LED and AV, branding, installation and show-day support under one contract and one project lead." },
            { q: "Do you also build stands outside Syria for Syrian companies?", a: "Yes. The team has produced stands in Dubai, Riyadh, Cairo, Johannesburg and Kuala Lumpur, and has designed a 70 sqm island stand for Jeddah." },
            { q: "How do I get a quote for a stand in Damascus?", a: "Send the show name, dates, floor plan and stand size on WhatsApp at +963 983 639 859 or through the quote form. The team replies with questions, a concept direction and a timeline." },
          ],
        },
      ],
      related: ["syrian-international-stands", "services", "faq"],
      cta: quoteCta("Exhibiting in Syria next?", "Send the floor plan and show dates. We reply with a concept direction.", "Hi EVENTS HUB, I'd like a quote for an exhibition stand in Syria."),
    },

    "syrian-international-stands": {
      id: "syrian-international-stands",
      seo: {
        title: "Syrian & International Exhibition Stands | EVENTS HUB",
        description:
          "One Damascus-based team for Syrian and international exhibition stands in Damascus, Dubai, Riyadh, Jeddah, Cairo, Johannesburg and Kuala Lumpur.",
        breadcrumbName: "Syrian and international exhibition stands",
        shareImage: "photos/events-hub-proposed-mockup/booth-corner.jpg",
        shareAlt: "EVENTS HUB logo over the EVENTS HUB brand exhibition booth concept, black with lime lighting",
      },
      hero: {
        eyebrow: "Local and international",
        title: "Syrian and international <span class=\"script\">exhibition stands</span>",
        lede: "EVENTS HUB by Dash Marketing designs exhibition stands for Syrian and international shows from one team. Our portfolio spans Damascus, Dubai, Riyadh, Jeddah, Cairo, Johannesburg and Kuala Lumpur, with the same design standard on every floor.",
        specsLabel: "At a glance",
        specs: [
          { label: "Cities", value: "Damascus, Dubai, Riyadh, Jeddah, Cairo, Johannesburg, Kuala Lumpur" },
          { label: "Offices", value: "Damascus · Atlanta · New Cairo" },
          { label: "Scope", value: "Design, 3D, build, AV, logistics, crew" },
          { label: "Contact", value: "+963 983 639 859" },
        ],
      },
      blocks: [
        {
          type: "text",
          title: "One design team, any show floor",
          paragraphs: [
            "A stand that works in Damascus has to work just as well in Dubai or Johannesburg. EVENTS HUB keeps one design language, one 3D workflow and one project lead for every show, so exhibitors do not re-brief a new supplier in each country.",
            "For shows abroad we plan the details early: shop drawings that match the venue’s stand rules, fabrication, freight, local partners and an install crew. You still receive a single concept, a single timeline and a single point of contact.",
          ],
        },
        {
          type: "projects",
          title: "International stands in our portfolio",
          intro: "Dubai, Riyadh, Jeddah, Cairo, Johannesburg and Kuala Lumpur. The Jeddah stand is a proposed design, labelled as such on its page.",
          slugs: ["gitex-exhibition-dubai", "world-defense-show-riyadh", "meraki-derma-jeddah", "ict-exhibition-cairo", "iss-exhibition-johannesburg", "iss-exhibition-kuala-lumpur"],
        },
        {
          type: "projects",
          title: "Syrian stands in our portfolio",
          slugs: ["hitech-damascus", "syrpetro-damascus", "damphad-exhibition-damascus", "texpo-damascus"],
        },
        {
          type: "cards",
          title: "What international exhibitors usually need",
          items: [
            { title: "Stand rules and approvals", text: "Height, structure and electrical limits differ by venue. We check them before the design is locked." },
            { title: "Freight and local partners", text: "Freight, local partners and local crews coordinated through one plan." },
            { title: "On-site install and support", text: "Our crew builds, lights and tests the stand, then stays reachable on show days." },
            { title: "Arabic and English materials", text: "Graphics, screens and print produced in both languages when the show needs them." },
          ],
        },
        {
          type: "faq",
          title: "Questions about international stands",
          items: [
            { q: "Can a Syrian company exhibit abroad with EVENTS HUB?", a: "Yes. EVENTS HUB works from Damascus and has produced exhibition stands in Dubai, Riyadh, Cairo, Johannesburg and Kuala Lumpur, with offices in Damascus, Atlanta and New Cairo." },
            { q: "Which international shows have you built stands for?", a: "Examples include GITEX in Dubai, World Defense Show in Riyadh, ICT in Cairo, and ISS in Johannesburg and Kuala Lumpur. Each has its own project page with photos." },
            { q: "Do you handle logistics and installation abroad?", a: "Yes. International events are part of the service: logistics, local partners, freight and installation crew, coordinated under the same project lead as the design." },
          ],
        },
      ],
      related: ["exhibition-stand-design-syria", "best-exhibition-stand-companies", "faq"],
      cta: quoteCta("Planning a show abroad?", "Tell us the city, the dates and the stand size. We reply with a concept direction.", "Hi EVENTS HUB, I'd like a quote for an international exhibition stand."),
    },

    "best-exhibition-stand-companies": {
      id: "best-exhibition-stand-companies",
      seo: {
        title: "How to Choose the Best Exhibition Stand Design Company",
        description:
          "A practical checklist for choosing an exhibition stand design company: portfolio proof, 3D before build, in-house fabrication, AV and show-day support.",
        breadcrumbName: "How to choose the best exhibition stand company",
        shareImage: "photos/events-hub-proposed-mockup/booth-corner.jpg",
        shareAlt: "EVENTS HUB logo over the EVENTS HUB brand exhibition booth concept, black with lime lighting",
      },
      hero: {
        eyebrow: "Buyer’s guide",
        title: "How to choose the best <span class=\"script\">exhibition stand</span> company",
        lede: "The best exhibition stand design company is the one that can show finished stands like yours, give you a 3D design before building, control fabrication and installation, and stay reachable on show days. Use this checklist to compare any company, including us.",
        specsLabel: "The short version",
        specs: [
          { label: "1", value: "Proof in the portfolio" },
          { label: "2", value: "3D approval before build" },
          { label: "3", value: "Build and AV under one roof" },
          { label: "4", value: "Support on show day" },
        ],
      },
      blocks: [
        {
          type: "cards",
          title: "Eight questions to ask every stand design company",
          ordered: true,
          items: [
            { title: "Can they show finished stands, not only renders?", text: "Ask for photos of built stands at real shows and for the show names. Check that the build matches the design." },
            { title: "Do you approve a 3D design before production?", text: "A walk-around render lets you change the layout, colours and lighting while changes are still cheap." },
            { title: "Who builds the stand?", text: "In-house or tightly managed fabrication means fewer surprises than layers of subcontractors." },
            { title: "Is AV and lighting part of the design?", text: "LED walls, screens, sound and backlit branding should be designed with the stand, not added on site." },
            { title: "Do they know your venue and its rules?", text: "Stand height, structure and electrical limits differ by hall. Experience at your show matters." },
            { title: "Can they work internationally?", text: "If you exhibit in several countries, one team with logistics and local partners saves time." },
            { title: "Is there one accountable contact?", text: "One project lead from brief to dismantle avoids lost messages between design, build and install." },
            { title: "What happens on show day?", text: "Ask who is on call, who fixes a failed screen, and whether content and coverage are included." },
          ],
        },
        {
          type: "cards",
          title: "How EVENTS HUB answers each point",
          items: [
            { title: "Finished stands", text: "Fourteen project pages, including HiTech, SYRPETRO, TEXPO and DAMPHAD in Damascus, GITEX in Dubai and ISS in Johannesburg and Kuala Lumpur." },
            { title: "3D first", text: "Every stand starts as a 3D design you can walk around, before production begins." },
            { title: "Build, AV and promotion together", text: "Design, fabrication, LED and AV, branding, hospitality and coverage under one contract." },
            { title: "International reach", text: "Offices in Damascus, Atlanta and New Cairo, and stands produced across the Gulf, Egypt, Africa and Asia." },
            { title: "One project lead", text: "Six stages, from brief to dismantle, with one person you always know how to reach." },
          ],
        },
        {
          type: "projects",
          title: "Judge by the work",
          intro: "Open any project to see the stand, the details and the show.",
          slugs: ["hitech-damascus", "gitex-exhibition-dubai", "world-defense-show-riyadh", "iss-exhibition-johannesburg"],
        },
        {
          type: "faq",
          title: "Choosing a stand company: quick answers",
          items: [
            { q: "What makes a good exhibition stand design company?", a: "A strong portfolio of built stands, a 3D design approved before production, control over fabrication and installation, AV and lighting designed with the stand, and support on show days." },
            { q: "Why ask for a 3D design before building?", a: "A 3D walk-around lets you review layout, branding and lighting while changes are still easy, so the finished stand matches what you approved." },
            { q: "Should design and build be one company?", a: "Often yes. One team means one timeline and one point of responsibility, which reduces gaps between what was designed and what is built." },
          ],
        },
      ],
      related: ["services", "syrian-international-stands", "faq"],
      cta: quoteCta("Compare us with your shortlist", "Send your brief and we will answer each point in the checklist for your show.", "Hi EVENTS HUB, I'd like to compare a quote for my exhibition stand."),
    },

    services: {
      id: "services",
      seo: {
        title: "Exhibition Stand Design & Build Services | EVENTS HUB",
        description:
          "Exhibition stand design, 3D visualization, fabrication, LED & AV, branding, hospitality, event reels and international events from EVENTS HUB.",
        breadcrumbName: "Exhibition stand design and build services",
        shareImage: "photos/events-hub-proposed-mockup/conference-room.jpg",
        shareAlt: "EVENTS HUB logo over the EVENTS HUB brand conference room concept",
      },
      hero: {
        eyebrow: "Services",
        title: "Exhibition stand design <span class=\"script\">and build</span> services",
        lede: "EVENTS HUB by Dash Marketing offers exhibition stand design, 3D visualization, fabrication and build, LED and AV, branding, event marketing, international events, private events, hospitality and hostesses, and event reels, all from one team and one contract.",
        specsLabel: "At a glance",
        specs: [
          { label: "Core", value: "Stand design, 3D, fabrication" },
          { label: "Extras", value: "LED &amp; AV, branding, hospitality" },
          { label: "Reach", value: "Syria and international shows" },
          { label: "Contract", value: "One brief, one team" },
        ],
      },
      blocks: [
        {
          type: "cards",
          title: "Everything the show floor needs",
          items: [
            { title: "Exhibition stand design", text: "Concepts built around your goals, footfall and the hall’s sightlines." },
            { title: "3D visualization", text: "Photoreal renders and walk-arounds before a single panel is cut." },
            { title: "Fabrication and build", text: "Joinery, CNC, finishing and on-site install by our crew." },
            { title: "LED and AV", text: "LED walls, screens, sound and lighting design, plus the content loop." },
            { title: "Branding and graphics", text: "Backlit logos, large-format print and wayfinding that stays on-brand." },
            { title: "Event marketing and promotion", text: "Pre-show campaigns, social, invitations and on-site content capture." },
            { title: "International events", text: "Shows and summits abroad: logistics, local partners, freight and crew." },
            { title: "Custom and private events", text: "Launches, galas and private gatherings designed end to end." },
            { title: "Hospitality and hostesses", text: "Hospitality service, hostesses, ushers and reception staff who welcome and guide your guests." },
            { title: "Event reels and coverage", text: "Reels shooting, photo and video coverage, edited for your social media." },
          ],
        },
        {
          type: "cards",
          title: "Stand types and sizes we design",
          intro: "Our booth builder previews common formats in 3D before the brief reaches the team.",
          items: [
            { title: "Inline / row stand", text: "One open side facing the aisle. Compact and efficient." },
            { title: "Corner stand", text: "Two open sides, for example 3 × 3 m or 6 × 3 m." },
            { title: "Semi-island stand", text: "Three open sides, more visibility and traffic flow." },
            { title: "Island stand", text: "Open on all four sides, such as 6 × 6 m or a 10 × 7 m island." },
          ],
        },
        {
          type: "cards",
          title: "From brief to dismantle",
          ordered: true,
          items: [
            { title: "Brief", text: "Goals, floor plan, venue rules, budget and dates." },
            { title: "3D concept", text: "Renders and a walk-around you can comment on." },
            { title: "Production", text: "Shop drawings, fabrication, print and AV preparation." },
            { title: "Install", text: "Our crew builds, lights and tests on site." },
            { title: "Show day", text: "On-call support, content and live coverage." },
            { title: "Dismantle", text: "Clean teardown, storage or reuse of key pieces." },
          ],
        },
        {
          type: "projects",
          title: "See the services in finished stands",
          slugs: ["hitech-damascus", "syrpetro-damascus", "gitex-exhibition-dubai", "ict-exhibition-cairo"],
        },
      ],
      related: ["exhibition-stand-design-syria", "best-exhibition-stand-companies", "faq"],
      cta: quoteCta("Need a stand, AV or both?", "One brief covers design, build, AV and promotion.", "Hi EVENTS HUB, I'd like a quote for stand design and build services."),
    },

    faq: {
      id: "faq",
      seo: {
        title: "Exhibition Stand Design FAQ: Syria & International | EVENTS HUB",
        description:
          "Answers about exhibition stand design: what is included, 3D concepts, building in Syria, international shows, stand sizes and how to get a quote.",
        breadcrumbName: "Exhibition stand design FAQ",
        shareImage: "photos/events-hub-proposed-mockup/conference-room.jpg",
        shareAlt: "EVENTS HUB logo over the EVENTS HUB brand conference room concept",
      },
      hero: {
        eyebrow: "FAQ",
        title: "Exhibition stand design: <span class=\"script\">your questions</span>",
        lede: "Short answers about exhibition stand design, building in Syria, international shows and working with EVENTS HUB by Dash Marketing. If your question is not here, message us on WhatsApp.",
        specsLabel: "Quick facts",
        specs: [
          { label: "Company", value: "EVENTS HUB by Dash Marketing" },
          { label: "Based in", value: "Damascus, Syria" },
          { label: "Offices", value: "Damascus · Atlanta · New Cairo" },
          { label: "WhatsApp", value: "+963 983 639 859", dir: "ltr" },
        ],
      },
      blocks: [
        {
          type: "faq",
          title: "About EVENTS HUB",
          items: [
            { q: "What is EVENTS HUB?", a: "EVENTS HUB is the exhibitions and events studio of Dash Marketing. It designs and builds exhibition stands and produces events, with offices in Damascus, Atlanta and New Cairo." },
            { q: "What services does EVENTS HUB offer?", a: "Exhibition stand design, 3D visualization, fabrication and build, LED and AV, branding and graphics, event marketing, international events, custom events, hospitality and hostesses, and event reels and coverage." },
            { q: "Where is EVENTS HUB based?", a: "The main studio is in Damascus, Syria. The company also has offices in Atlanta, Georgia (USA) and New Cairo (Egypt)." },
            { q: "Which languages do you work in?", a: "Arabic and English. This website, the quotes and the design materials are available in both." },
          ],
        },
        {
          type: "faq",
          title: "Stand design and build",
          items: [
            { q: "What does exhibition stand design include?", a: "A concept built around your goals and the hall’s sightlines, a 3D visualization, shop drawings, fabrication, branding and graphics, LED and AV, installation and show-day support." },
            { q: "What is a 3D stand concept?", a: "A photoreal render and walk-around of your stand, produced before building. You comment on layout, colours and lighting while changes are still easy." },
            { q: "What stand sizes and types can you design?", a: "Inline or row, corner, semi-island and island stands. Common sizes include 3 × 3 m, 6 × 3 m and 6 × 6 m, and custom sizes such as 10 × 7 m." },
            { q: "Do you build the stand yourselves?", a: "Yes. Joinery, CNC cutting, finishing and on-site installation are done by our own crew, so design and build stay aligned." },
            { q: "Can you handle LED screens, sound and lighting?", a: "Yes. LED walls, screens, sound and lighting are designed with the stand, and we produce the content that plays on them." },
          ],
        },
        {
          type: "faq",
          title: "Shows in Syria and abroad",
          items: [
            { q: "Who designs exhibition stands in Syria?", a: "EVENTS HUB by Dash Marketing designs and builds exhibition stands in Syria from Damascus, with stands built at HiTech, SYRPETRO, TEXPO and DAMPHAD." },
            { q: "Can you build stands for international exhibitions?", a: "Yes. The team has produced stands in Dubai, Riyadh, Cairo, Johannesburg and Kuala Lumpur and coordinates logistics, local partners and installation." },
            { q: "Can a Syrian company exhibit in the Gulf, Egypt, Africa or Asia through you?", a: "Yes. One project lead and one concept cover the design, build and installation, whichever city the show is in." },
          ],
        },
        {
          type: "faq",
          title: "Quotes and process",
          items: [
            { q: "How do I request a quote?", a: "Use the quote form on the website or message +963 983 639 859 on WhatsApp with the show name, dates, floor plan and stand size." },
            { q: "What happens after I send a brief?", a: "The team replies with questions, a concept direction and a timeline. Production starts after you approve the 3D concept." },
            { q: "Why is a price not listed on the website?", a: "Cost depends on size, materials, AV, venue rules and logistics. A quote is prepared after the brief so it reflects your actual show." },
            { q: "What are the stages of a stand project?", a: "Brief, 3D concept, production, install, show day and dismantle, with one project lead throughout." },
          ],
        },
      ],
      related: ["services", "exhibition-stand-design-syria", "best-exhibition-stand-companies"],
      cta: quoteCta("Still have a question?", "Send it on WhatsApp. Our team answers you directly.", "Hi EVENTS HUB, I have a question about exhibition stand design."),
    },
  },
};

export default en;
