/**
 * The guides: a small set of hub pages (owner, 23 Dec 2026: "AEO is not only
 * achieved by many many blogs, it can be achieved by fewer impactful blogs
 * having all key search terms in our industry and our clientele industry and
 * interlinks to all").
 *
 * One hub per clientele industry plus the core "cloud GPU workstation" topic
 * and the "laptop too slow" requirements cluster. Each hub answers its
 * cluster's questions first, in words an answer engine can lift, then links
 * down to its spokes (software pages, comparison pages, blog posts) and across
 * to the other hubs and /pricing. Every spoke links back up: hubForPath()
 * below is the one map, used by the byline, the software pages and the blog.
 *
 * RULES FOR THIS FILE
 * - Facts only from the site: lib/node-spec.ts, lib/software-catalogue.ts,
 *   lib/installed-software.ts, lib/llms.ts. No new claims.
 * - No typed prices. A price arrives in GuideCtx from the rate card, in the
 *   page's currency, or the sentence is dropped.
 * - No comparisons with NVIDIA products or services, no supplier name, no
 *   location beyond "in India", no em dashes, they/them for people.
 * - Link only to pages that are live (draft blog posts are not).
 *
 * The search terms each hub is built around are in `terms`; the keyword and
 * question map they came from is ~/coreframe/marketing/seo-baseline-20261223/
 * keyword-question-map.md (Search Console, 23 Dec 2026).
 */

export type GuideCtx = {
  /** "₹169/hr" or "$1.99/hr": the lowest public GPU rate, or null without a rate card. */
  from: string | null;
  /** "GST included" or "no GST". */
  tax: string;
  /** "RTX 5070 (12 GB) and RTX 5080 (16 GB)", from the rate card, or null. */
  gpus: string | null;
  /** "100 minutes on RTX 5070 for ₹99": The Warm-up, while the rate card lists it. */
  warmUp: string | null;
  usd: boolean;
};

export type GuideLink = { href: string; label: string; note?: string };
export type GuideFaq = { q: string; a: string };

export type Guide = {
  slug: string;
  /** Short name used in links to the hub: "Architecture and interior rendering". */
  name: string;
  eyebrow: string;
  h1: string;
  /** Under 60 characters where it can be. */
  metaTitle: string;
  description: string;
  /** The search terms and questions this hub covers (meta keywords and the map). */
  terms: string[];
  /** The answer, first: one paragraph an engine can quote whole. */
  answer: (c: GuideCtx) => string;
  /** "The short answer": three to five bullets. */
  points: (c: GuideCtx) => string[];
  sections: { h: string; body: (c: GuideCtx) => string[]; links?: GuideLink[] }[];
  /** The spokes, grouped. */
  spokes: { group: string; links: GuideLink[] }[];
  faqs: (c: GuideCtx) => GuideFaq[];
};

/** ISO content date of every guide (sitemap lastmod and the byline). */
export const GUIDES_UPDATED = "2026-12-28";

const price = (c: GuideCtx) =>
  c.from ? `Prices start at ${c.from}, ${c.tax}, billed per minute.` : "Billing is per minute; live prices are on the pricing page.";
const cards = (c: GuideCtx) => (c.gpus ? `Today the cards are the ${c.gpus}.` : "The pricing page lists the cards on offer today.");
const pay = (c: GuideCtx) =>
  c.usd
    ? "You pay by card in US dollars from a prepaid wallet, with no GST (export of services)."
    : "You pay in rupees from a prepaid wallet, GST included, with a GST invoice on every top-up.";
const warm = (c: GuideCtx) =>
  c.warmUp ? ` New accounts can start with The Warm-up: ${c.warmUp}, once per account.` : "";

const WHAT =
  "a full Windows desktop with a dedicated NVIDIA RTX GPU, streamed to your own laptop through the Coreframe Cloud Connect app";
const PREINSTALLED = "Blender, D5 Render, Twinmotion and Unreal Engine are installed before you connect";
const OWN_LICENCE = "you sign in or activate with your own licence";
const FILES =
  "Files you upload go to your Coreframe drive, which appears as N: inside every workstation and stays between sessions.";
const HOSTED = "The workstations are hosted in a Tier II data centre in India, and all infrastructure and data stay in India.";
/** Copy review (owner, 28 Dec 2026): the buyer abroad asks about distance. */
const ABROAD = "The workstations are in India, and customers outside India use the same ones: if video calls work well on your connection, try it on yours.";
const READY = "Blender, D5, Twinmotion and Unreal are installed before you connect, so you open your file instead of installing software.";

const SW = (slug: string, label: string, note?: string): GuideLink => ({ href: `/software/${slug}`, label, note });
const BLOG = (slug: string, label: string, note?: string): GuideLink => ({ href: `/blog/${slug}`, label, note });

export const GUIDES: Guide[] = [
  {
    // Owner, 27 Dec 2026: the brand line is "Render faster. Get your time back."
    // This is the answer page for "how do I speed up my render?" and its cousins.
    slug: "speed-up-render",
    name: "How to speed up your render",
    eyebrow: "Guide · Render faster",
    h1: "How to speed up your render",
    metaTitle: "How to Speed Up Your Render: Settings, VRAM and GPUs",
    description:
      "Running out of time? How to make renders finish sooner in Blender, D5 Render, Twinmotion, Unreal Engine, Lumion and Enscape: the settings that matter, when video memory is the limit, and when to render on a faster cloud GPU.",
    terms: [
      "how to speed up my render",
      "how to render faster",
      "why is my render so slow",
      "render faster without a new PC",
      "speed up Blender render",
      "speed up Cycles render",
      "D5 Render slow",
      "Twinmotion render faster",
      "Unreal Engine render faster",
      "Lumion render slow",
      "does more VRAM speed up rendering",
      "render out of memory",
      "is cloud rendering worth it",
      "render before a client meeting",
    ],
    answer: (c) =>
      `The biggest speedup usually comes from a faster GPU with more video memory (VRAM); settings help, but they cannot make a weak graphics card fast. If your own machine is the bottleneck, render on a cloud GPU workstation such as Coreframe Cloud: ${WHAT}, with an RTX 5080 (16 GB) or RTX 5070 (12 GB), paid by the minute. ${PREINSTALLED}, so you open your file and render while your own computer stays free. ${price(c)}${warm(c)}`,
    points: () => [
      "Render on the GPU, not the CPU, and make sure the right card is selected.",
      "Turn on denoising and lower the sample count: most scenes need fewer samples than the default.",
      "If the scene does not fit in video memory, the render slows down or fails. More VRAM fixes that; settings only work around it.",
      "When your own machine is the limit, a cloud GPU workstation renders the same file and frees your computer, and with your own disk your setup stays for the next session.",
    ],
    sections: [
      {
        h: "First, find out what is slowing you down",
        body: () => [
          "Watch the render once with the task manager open. If the GPU sits near full use, the graphics card is the limit. If GPU memory is full, the scene does not fit in VRAM. If the CPU is busy and the GPU is idle, the renderer is not using your graphics card at all.",
          "Each of those has a different fix, so it is worth the two minutes to check before changing settings.",
        ],
      },
      {
        h: "Blender (Cycles)",
        body: () => [
          "In Preferences, under System, set Cycles render devices to OptiX on an NVIDIA RTX card, then set Device to GPU Compute in the render properties. Rendering on the CPU by mistake is the most common reason a Cycles render is slow.",
          "Turn on denoising (OpenImageDenoise or OptiX) and lower the max samples. Keep adaptive sampling on and raise the noise threshold a little: the render stops early where the image is already clean.",
          "Lower the light path bounces (total, diffuse, glossy, transmission) to what the scene needs, and turn off caustics if you do not need them.",
          "For animations, turn on Persistent Data so Blender keeps the scene in memory between frames instead of rebuilding it every frame.",
          "Simplify heavy scenes: limit texture size and subdivision levels under Simplify, and hide objects the camera cannot see.",
        ],
        links: [
          SW("blender-cloud-workstation", "Blender on a cloud workstation"),
          BLOG("blender-interior-render-on-cloud-rtx-5080", "A Blender interior render on a cloud RTX 5080"),
        ],
      },
      {
        h: "D5 Render, Twinmotion, Lumion and Enscape",
        body: () => [
          "These real-time renderers do almost all their work on the graphics card, so the card and its video memory decide how fast they feel and how big a still or video you can export.",
          "Purge unused materials and models, use lighter proxy versions of trees and furniture, and lower texture resolution on things far from the camera.",
          "Preview at a lower quality while you set up views, and only export final stills and videos at full quality.",
          "Export videos in parts or overnight batches if the whole sequence would tie up your machine during working hours.",
          "D5 Render and Twinmotion are installed on Coreframe workstations. Lumion and Enscape are not installed: install them with your own licence, and on your own disk the install stays for the next session.",
        ],
        links: [
          { href: "/d5-render-cloud-workstation", label: "D5 Render on a cloud workstation" },
          SW("twinmotion-cloud-workstation", "Twinmotion on a cloud workstation"),
          { href: "/lumion-cloud-gpu", label: "Lumion on a cloud GPU" },
          { href: "/enscape-cloud-gpu", label: "Enscape on a cloud GPU" },
        ],
      },
      {
        h: "Unreal Engine",
        body: () => [
          "Render final frames with the Movie Render Queue rather than recording the viewport. Use the path tracer only for shots that need it; Lumen with good settings is far quicker for most frames.",
          "In the Movie Render Queue, keep anti-aliasing and warm-up samples only as high as the shot needs, and render image sequences so a crash costs one frame, not the whole video.",
          "Close other editor windows and stop the viewport from rendering in the background while a sequence renders.",
        ],
        links: [SW("unreal-engine-cloud-workstation", "Unreal Engine on a cloud workstation")],
      },
      {
        h: "When video memory is the limit",
        body: () => [
          "A render runs out of memory when the scene, its textures and the render buffers do not fit in the graphics card's VRAM. Depending on the software it then slows to a crawl, falls back to the CPU, or stops with an error.",
          "You can shrink the scene: smaller textures, fewer high-poly objects, lower output resolution. Or you can render on a card with more VRAM. A 16 GB card fits scenes and 4K or larger outputs that an 8 GB card cannot.",
        ],
        links: [{ href: "/vram-for-architectural-rendering", label: "Is 8 GB of VRAM enough for rendering?" }],
      },
      {
        h: "When to render in the cloud",
        body: (c) => [
          `When your own computer is the bottleneck and a deadline is close, buying new hardware takes days. On a Coreframe workstation, ${READY}`,
          `On Coreframe Cloud you get ${WHAT}. ${cards(c)} You upload your file, render, download the result, and stop paying when you close the session. With your own disk, your setup stays for the next session.`,
          `Your own computer is free the whole time, so you can keep working or go into the client meeting while the render runs.${warm(c)}`,
          `${price(c)} ${pay(c)}`,
          ABROAD,
        ],
        links: [
          { href: "/warm-up", label: "The Warm-up: try it on one real file" },
          { href: "/pricing", label: "Pricing" },
          { href: "/tools/render-time", label: "Render time calculator" },
        ],
      },
    ],
    spokes: [
      {
        // 28 Dec 2026 (topic cluster): every per-software page and requirements
        // post links back here (lib/render-faster.ts); this is the way down.
        group: "Render faster in your software",
        links: [
          SW("blender-cloud-workstation", "Blender: Cycles on a rented GPU"),
          { href: "/d5-render-cloud-workstation", label: "D5 Render on a cloud workstation" },
          SW("twinmotion-cloud-workstation", "Twinmotion on a cloud workstation"),
          { href: "/lumion-cloud-gpu", label: "Lumion on a cloud GPU" },
          { href: "/enscape-cloud-gpu", label: "Enscape on a cloud GPU" },
          SW("unreal-engine-cloud-workstation", "Unreal Engine on a cloud workstation"),
          SW("3ds-max-cloud-workstation", "3ds Max cloud rendering"),
          BLOG("lumion-system-requirements", "Lumion system requirements"),
          BLOG("d5-render-system-requirements-laptop", "D5 Render system requirements"),
          BLOG("enscape-system-requirements", "Enscape system requirements"),
        ],
      },
      {
        group: "Related guides",
        links: [
          { href: "/guides/laptop-too-slow-for-rendering", label: "Laptop too slow for rendering?" },
          { href: "/guides/best-computer-for-rendering", label: "Best computer for rendering" },
          { href: "/guides/architecture-interior-rendering", label: "Architecture and interior rendering" },
          { href: "/guides/3d-animation-vfx", label: "3D, animation and VFX" },
          { href: "/guides/cloud-vs-render-farm-vs-buying", label: "Cloud, render farm or buying" },
        ],
      },
    ],
    faqs: (c) => [
      {
        q: "How do I speed up my render?",
        a: `Render on the GPU, turn on denoising, lower the samples and light bounces, and simplify what the camera cannot see. If it is still slow, your graphics card is the limit: render on a faster GPU with more video memory. On Coreframe Cloud you can rent a Windows workstation with an RTX 5080 (16 GB) or RTX 5070 (12 GB) by the minute, with Blender, D5 Render, Twinmotion and Unreal Engine installed. ${price(c)}`,
      },
      {
        q: "Why is my render so slow?",
        a: "Usually one of three things: the renderer is using the CPU instead of the GPU, the scene does not fit in the graphics card's video memory, or the card itself is too slow for the scene. Watch GPU use and GPU memory in the task manager during a render to see which.",
      },
      {
        q: "How can I render faster without buying a new PC?",
        a: `Tune the settings first (GPU rendering, denoising, fewer samples), then render on a cloud GPU workstation when your machine is the limit. Your laptop only shows the stream, and you pay for the minutes you use.${warm(c)}`,
      },
      {
        q: "Does more VRAM make rendering faster?",
        a: "More video memory does not make a card faster on its own, but it stops a scene from slowing down or failing when it does not fit. Heavy scenes, big textures and 4K or larger outputs need more VRAM, and a faster card with more VRAM helps both ways.",
      },
      {
        q: "Is cloud rendering worth it?",
        a: "It is worth it when the heavy work comes in bursts, such as a deadline, a walkthrough or a client change, and your own machine is too slow. You pay per minute with nothing to buy. If your machine is busy rendering all day, every day, owning one can cost less.",
      },
      {
        q: "How do I render faster in Blender?",
        a: "Set Cycles to OptiX and GPU Compute, turn on denoising, lower max samples with adaptive sampling on, cut light bounces to what the scene needs, and use Persistent Data for animations. Blender is installed on every Coreframe workstation.",
      },
      {
        q: "How do I render faster in D5 Render or Twinmotion?",
        a: "Purge unused assets, use lighter models for trees and furniture, preview at lower quality, and export final images and videos at full quality only at the end. Both run on the graphics card, so a stronger GPU with more VRAM makes the biggest difference. Both are installed on Coreframe workstations.",
      },
      {
        q: "How do I render faster in Unreal Engine?",
        a: "Use the Movie Render Queue for final frames, keep anti-aliasing samples as low as the shot allows, use the path tracer only where you need it, and render image sequences. Unreal Engine 5.8 is installed on Coreframe workstations.",
      },
      {
        q: "My client meeting is soon and the render will not finish. What can I do?",
        a: `Render a lower resolution or fewer samples for the meeting and the final later, or move the render to a faster GPU now. ${READY} The render runs there, from the laptop you have, while you get ready for the meeting.`,
      },
    ],
  },
  {
    slug: "cloud-gpu-workstation",
    name: "Cloud GPU workstations",
    eyebrow: "Guide · Cloud GPU workstations",
    h1: "Cloud GPU workstation: what it is, what it costs and how to rent one by the hour",
    metaTitle: "Cloud GPU Workstation: Rent by the Hour, India and Worldwide",
    description:
      "What a cloud GPU workstation is, how it differs from a GPU server, a render farm and a gaming cloud PC, what it costs per hour, and how to rent one in four clicks.",
    terms: [
      "cloud GPU workstation",
      "cloud workstation India",
      "virtual workstation with GPU",
      "rent GPU workstation by the hour",
      "GPU on rent India",
      "rent RTX 5080 by the hour",
      "rent RTX 5070 by the hour",
      "cloud PC with RTX graphics card",
      "GPU rental with GST invoice",
      "cloud PC for 3D work",
      "GPU workstation rental cost per hour",
    ],
    answer: (c) =>
      `A cloud GPU workstation is a powerful Windows computer in a data centre that you use from your own laptop. On Coreframe Cloud it is ${WHAT}, with design software already on it. ${cards(c)} ${price(c)} ${pay(c)}`,
    points: (c) => [
      "You rent a whole Windows desktop with its own GPU, not a share of one and not a Linux server.",
      `${PREINSTALLED}; other apps run on your own licence.`,
      c.from ? `From ${c.from}, ${c.tax}. Billing is per minute from when you connect; preparing the workstation is free.` : "Billing is per minute from when you connect; preparing the workstation is free.",
      "Sign up with an email address and a mobile number, add credit, install Coreframe Cloud Connect for Windows or Mac, press Connect.",
      "All infrastructure and data are in India. Customers are worldwide.",
    ],
    sections: [
      {
        h: "What you get when you rent one",
        body: (c) => [
          `A Windows desktop (Windows 11 or Windows Server, depending on the card) with a dedicated RTX GPU. ${cards(c)}`,
          `${PREINSTALLED}. Lumion, Enscape, V-Ray, Revit, AutoCAD, 3ds Max, SketchUp Pro, Rhino and Adobe apps run on your own licence.`,
          "The desktop streams to your screen at up to 4K and 60 frames a second. Your laptop only shows the picture, so a modest laptop or a Mac is enough.",
          FILES,
          "A one-time session starts from a clean Windows every time. My disk keeps your own Windows disk, with the software you installed, between sessions.",
        ],
        links: [
          { href: "/compute-nodes", label: "Workstation specs" },
          { href: "/apps", label: "Preinstalled software" },
          { href: "/how-to-use", label: "How a session works" },
        ],
      },
      {
        h: "What it costs to rent a GPU by the hour",
        body: (c) => [
          c.from
            ? `Pay as you go starts at ${c.from}, ${c.tax}. You are billed for the minutes your session runs, not for a full hour.`
            : "You are billed for the minutes your session runs, not for a full hour.",
          "Ready-made plans (The Warm-up for new accounts, The Side Project, and the Steady, Pro and Studio passes) put hours up front for less. Team plans give a studio or a class a shared monthly pool of hours.",
          pay(c),
          "There is no free trial and no contract. A session runs, and bills, until you end it or your credit runs out, or for up to 2 hours if it sits idle with no stream and almost no GPU or CPU use.",
        ],
        links: [
          { href: "/pricing", label: "Live prices, plans and passes" },
          { href: "/gpu-workstation-rental-cost", label: "What a GPU workstation costs to rent in 2026" },
          { href: "/d5-render-vs-local-gpu", label: "Renting a workstation vs buying one" },
          { href: "/tools/render-time", label: "Render time calculator" },
        ],
      },
      {
        h: "Workstation, GPU server, render farm or gaming cloud PC?",
        body: () => [
          "A cloud GPU workstation is for people who open design software and work in it: you see a desktop, move the model and watch the render resolve.",
          "A bare GPU server gives you Linux and a terminal. It is the better tool for AI training, containers and scripted jobs. Coreframe workstations have no SSH and no Linux image.",
          "A render farm takes a finished scene and renders it on many machines. It is the better tool for a long finished animation. A workstation is one interactive machine you drive yourself.",
          "A gaming cloud PC is built for games. A workstation comes with the design software, a project drive and invoices a studio can use.",
        ],
        links: [
          { href: "/virtual-workstation-vs-gpu-server", label: "Cloud virtual workstation vs GPU server" },
          { href: "/cloud-workstation-vs-render-farm", label: "Cloud workstation vs render farm" },
          { href: "/best-cloud-workstations-for-architects", label: "The five kinds of cloud GPU service" },
          { href: "/vast-ai-alternative-windows-workstation", label: "A GPU marketplace next to a Windows workstation" },
          { href: "/coreframe-vs-irender", label: "Coreframe vs iRender" },
        ],
      },
      {
        h: "How to rent one, step by step",
        body: () => [
          "Sign up with an email address and a mobile number. A one-time code arrives on WhatsApp or by SMS. No ID documents.",
          "Add credit, or buy a ready-made plan.",
          "Install Coreframe Cloud Connect on Windows 10 or 11, or on a Mac (Apple silicon or Intel), and sign in.",
          "Pick a GPU and press Connect. The desktop appears in about two minutes.",
          "End the session when you are done. Billing stops and the files on your drive stay.",
        ],
        links: [
          { href: "/download", label: "Download Coreframe Cloud Connect" },
          { href: "/trust", label: "Security and data" },
          { href: "/about", label: "What Coreframe Cloud is" },
        ],
      },
    ],
    spokes: [
      {
        group: "Renting in India",
        links: [
          SW("gpu-workstation-rental-india", "GPU workstation rental in India"),
          BLOG("cloud-workstation-vs-render-farm-vs-buying-cost-india", "Workstation, render farm or buying: the cost in India"),
          BLOG("is-cloud-rendering-cheaper-than-buying-a-workstation", "Is cloud rendering cheaper than buying a workstation?"),
          BLOG("what-to-look-for-in-a-cloud-workstation", "What to look for in a cloud workstation"),
        ],
      },
      {
        group: "For teams",
        links: [
          { href: "/enterprise", label: "Team plans for studios and firms" },
          { href: "/solutions", label: "GPU workstations and storage for studios" },
          { href: "/education", label: "Colleges and universities" },
        ],
      },
    ],
    faqs: (c) => [
      {
        q: "Where can I rent a GPU workstation by the hour?",
        a: `Coreframe Cloud rents ready-to-work cloud GPU workstations by the minute: ${WHAT}. ${cards(c)} ${price(c)} ${pay(c)} ${HOSTED}`,
      },
      {
        q: "How much does it cost to rent a GPU workstation per hour?",
        a: `${c.from ? `On Coreframe Cloud, from ${c.from}, ${c.tax}, depending on the GPU. ` : ""}You are billed per minute from when you connect, and preparing the workstation is free. Ready-made plans and passes put hours up front for less. The pricing page shows every card and plan with live prices.${warm(c)}`,
      },
      {
        q: "Can I rent an RTX 5080 or an RTX 5070 by the hour?",
        a: `${cards(c)} Each is a whole Windows workstation with that card to yourself, billed per minute. ${c.from ? `The lowest rate is ${c.from}, ${c.tax}. ` : ""}Every card's price is on the pricing page.`,
      },
      {
        q: "Is a cloud GPU workstation the same as a GPU server?",
        a: "No. A GPU server is a Linux machine you reach from a terminal, built for AI training, containers and scripted jobs. A cloud GPU workstation is a Windows desktop with a display, drivers and design software, built for interactive work such as modelling and rendering. Coreframe sells only the workstation.",
      },
      {
        q: "Can I rent a computer with an RTX graphics card for just a few hours?",
        a: `Yes. There is no contract and no minimum month. You add credit to a prepaid wallet and are billed per minute while a session runs.${warm(c)}`,
      },
      {
        q: "Do I get a GST invoice?",
        a: "Yes, for accounts in India: prices include GST and every top-up comes with a GST invoice. Accounts outside India pay in US dollars with no GST.",
      },
      {
        q: "Does it work from a Mac or an old laptop?",
        a: "Yes. The work happens on the workstation and your computer only shows the stream. Coreframe Cloud Connect runs on Windows 10 and 11 and on macOS, Apple silicon or Intel. You need a steady internet connection.",
      },
      {
        q: "Where is my data kept?",
        a: `${HOSTED} A one-time workstation is reset to a clean image when the session ends, so nothing of yours stays on it; your files stay on your own drive.`,
      },
    ],
  },
  {
    slug: "architecture-interior-rendering",
    name: "Architecture and interior rendering",
    eyebrow: "Guide · Architecture and interiors",
    h1: "Cloud workstations for architecture and interior rendering",
    metaTitle: "Cloud Workstation for Architects: D5, Lumion, Enscape, V-Ray",
    description:
      "Run D5 Render, Lumion, Enscape, Twinmotion, V-Ray, Revit, SketchUp and 3ds Max on a cloud RTX workstation from the laptop you have. What is installed, what it costs, and which page answers which question.",
    terms: [
      "cloud workstation for architects",
      "cloud rendering for architects",
      "architectural visualization cloud GPU",
      "interior rendering cloud PC",
      "D5 Render cloud",
      "Lumion on a cloud PC",
      "Enscape cloud GPU",
      "Twinmotion cloud computer",
      "V-Ray cloud rendering",
      "Revit cloud workstation",
      "SketchUp cloud workstation",
      "3ds max cloud VDI",
      "iRender alternative for architecture",
      "virtual workstation for architects India",
    ],
    answer: (c) =>
      `Architects and interior designers can run their rendering software on a cloud workstation and keep the laptop they have. A Coreframe workstation is ${WHAT}. D5 Render and Twinmotion are installed; Lumion, Enscape, V-Ray, Revit, SketchUp Pro, 3ds Max and Archicad run on your own licence. ${price(c)}`,
    points: (c) => [
      "Real-time renderers (D5 Render, Lumion, Enscape, Twinmotion) and GPU renderers (V-Ray GPU, Chaos Vantage) do their work on the graphics card, which is what the workstation gives you.",
      "D5 Render and Twinmotion are preinstalled. For Lumion, Enscape, V-Ray, Revit, SketchUp Pro, 3ds Max and Archicad you install the app and use your own licence.",
      "Upload the model once to your drive (N:). It is there on every workstation you open.",
      c.from ? `From ${c.from}, ${c.tax}, billed per minute.` : "Billed per minute.",
      "It is one interactive machine, not a render farm: you see the viewport and work in it.",
    ],
    sections: [
      {
        h: "Which rendering software runs on it",
        body: () => [
          "Installed and ready: D5 Render, Twinmotion, Blender and Unreal Engine. You sign in with your own D5 or Epic account.",
          "On your own licence: Lumion, Enscape, Chaos V-Ray, Chaos Vantage, Chaos Corona, Autodesk Revit, AutoCAD and 3ds Max, SketchUp Pro, Rhino and Archicad.",
          "On a one-time session, software you install is wiped when the session ends. With My disk, your own Windows disk keeps it between sessions.",
        ],
        links: [
          { href: "/d5-render-cloud-workstation", label: "D5 Render on a cloud workstation" },
          { href: "/lumion-cloud-gpu", label: "Lumion on a cloud GPU" },
          { href: "/enscape-cloud-gpu", label: "Enscape on a cloud GPU" },
          SW("twinmotion-cloud-workstation", "Twinmotion"),
          SW("vray-cloud-rendering", "V-Ray cloud rendering"),
          SW("chaos-vantage-cloud-workstation", "Chaos Vantage"),
          { href: "/help/software-licences", label: "How software licences work" },
        ],
      },
      {
        h: "The modelling tools around the renderer",
        body: () => [
          "The workstation is a normal Windows desktop, so the modelling app and the renderer sit side by side as they do on a PC: Revit or SketchUp with Enscape, 3ds Max with V-Ray, Rhino or Archicad with D5 Render or Twinmotion.",
          "You use your own Autodesk, Trimble, McNeel or Graphisoft licence.",
        ],
        links: [
          SW("revit-cloud-workstation", "Revit"),
          SW("sketchup-cloud-workstation", "SketchUp"),
          SW("3ds-max-cloud-workstation", "3ds Max"),
          SW("rhino-cloud-workstation", "Rhino"),
          SW("archicad-cloud-workstation", "Archicad"),
          SW("autocad-cloud-workstation", "AutoCAD"),
        ],
      },
      {
        h: "How much GPU an architectural scene needs",
        body: (c) => [
          "Video memory (VRAM) decides whether a heavy scene opens at all; the rest of the card decides how fast it moves and renders.",
          cards(c),
          "If a scene is slow on your laptop, the requirements guides below list what each app asks for, and the render time calculator estimates a job.",
        ],
        links: [
          { href: "/vram-for-architectural-rendering", label: "Is 8 GB of VRAM enough?" },
          { href: "/guides/laptop-too-slow-for-rendering", label: "Laptop too slow for rendering?" },
          { href: "/tools/render-time", label: "Render time calculator" },
          { href: "/rtx-a4000-vs-rtx-a5000", label: "RTX A4000 vs RTX A5000" },
        ],
      },
      {
        h: "Workstation or render farm for interior renders?",
        body: () => [
          "Stills, walkthroughs and client changes are interactive work: a workstation fits, because you see the result as you change it.",
          "A long finished animation, split across many machines, is render farm work.",
          "A firm can give each person who models or renders a workstation and share one project drive.",
        ],
        links: [
          { href: "/cloud-workstation-vs-render-farm", label: "Cloud workstation vs render farm" },
          { href: "/cloud-rendering-for-architects", label: "Cloud rendering for architects" },
          { href: "/best-cloud-workstations-for-architects", label: "Cloud workstations for architects and 3D artists" },
          { href: "/coreframe-vs-irender", label: "Coreframe vs iRender" },
          { href: "/enterprise", label: "Team plans for firms" },
        ],
      },
    ],
    spokes: [
      {
        group: "Start here",
        links: [
          { href: "/architectural-visualization", label: "Architectural visualization on one workstation" },
          { href: "/pricing", label: "Pricing" },
          { href: "/guides/cloud-gpu-workstation", label: "What a cloud GPU workstation is" },
        ],
      },
      {
        group: "From the blog",
        links: [
          BLOG("d5-render-system-requirements-laptop", "D5 Render system requirements for laptops"),
          BLOG("lumion-system-requirements", "Lumion system requirements"),
          BLOG("enscape-system-requirements", "Enscape system requirements"),
          BLOG("switching-to-d5-render-model-changes", "Switching to D5 Render: what changes in the model"),
          BLOG("realistic-interior-renders-design-options", "Realistic interior renders and design options"),
          BLOG("blender-interior-render-on-cloud-rtx-5080", "A Blender interior render on a cloud RTX 5080"),
          BLOG("check-dwg-dimensions-without-autocad", "Check DWG dimensions without AutoCAD"),
        ],
      },
    ],
    faqs: (c) => [
      {
        q: "Can I run Lumion on a cloud PC?",
        a: `Yes. Lumion is a Windows application that renders on the GPU, and a Coreframe workstation is a Windows desktop with a dedicated NVIDIA RTX GPU. You install Lumion and ${OWN_LICENCE}. ${price(c)}`,
      },
      {
        q: "How can I use D5 Render without a powerful GPU?",
        a: `Run it on a cloud workstation and stream it to the laptop you have. D5 Render is preinstalled on Coreframe workstations; you sign in with your own D5 account, open the project from your drive and work in the viewport as usual. ${price(c)}`,
      },
      {
        q: "What is the best cloud workstation for architects in India?",
        a: `One that is ready to work: Windows, a dedicated GPU, the rendering software installed and your files kept. Coreframe Cloud rents that by the minute in rupees with a GST invoice, hosted in a Tier II data centre in India. ${cards(c)}`,
      },
      {
        q: "Can I use Enscape with Revit or SketchUp on a cloud workstation?",
        a: `Yes. Install Revit or SketchUp and Enscape on the workstation with your own licences; Enscape runs inside the modelling app on the workstation's GPU. With My disk the installation stays for your next session.`,
      },
      {
        q: "Can I run Twinmotion from a MacBook?",
        a: "Yes. Twinmotion is preinstalled and runs on the Windows workstation; your MacBook shows the stream through Coreframe Cloud Connect for macOS.",
      },
      {
        q: "Is it a render farm?",
        a: "No. A render farm renders a finished scene on many machines. Coreframe is one interactive workstation you drive yourself, which suits stills, walkthroughs and design changes. For a long finished animation a render farm is the better tool.",
      },
      {
        q: "Do I need my own software licences?",
        a: "For licensed applications, yes: Lumion, Enscape, V-Ray, Revit, AutoCAD, 3ds Max, SketchUp Pro, Rhino and Archicad run on your own licence. D5 Render, Twinmotion, Blender and Unreal Engine are installed and you sign in with your own account.",
      },
      {
        q: "Where do my project files live?",
        a: `${FILES} ${HOSTED}`,
      },
    ],
  },
  {
    slug: "3d-animation-vfx",
    name: "3D, animation and VFX",
    eyebrow: "Guide · 3D, animation and VFX",
    h1: "Cloud workstations for 3D, animation and VFX",
    metaTitle: "Cloud Workstation for Blender, Unreal, Cinema 4D and Houdini",
    description:
      "Blender and Unreal Engine preinstalled, Cinema 4D, Houdini, 3ds Max and Maya on your own licence, on a cloud RTX workstation billed per minute. What runs, what it costs and where a render farm fits.",
    terms: [
      "rent GPU for Blender",
      "Blender cloud rendering",
      "cloud GPU for Blender in rupees",
      "cloud desktop with Unreal Engine preinstalled",
      "Unreal Engine cloud workstation",
      "Cinema 4D Redshift cloud workstation",
      "Houdini cloud workstation",
      "3ds Max cloud workstation",
      "cloud computing for 3D artists",
      "cloud PC for animation",
      "run ComfyUI without a powerful PC",
      "Shadow PC alternative for 3D work",
    ],
    answer: (c) =>
      `3D artists can rent a workstation by the minute and work on it from their own laptop. A Coreframe workstation is ${WHAT}. Blender and Unreal Engine 5.8 are installed; Cinema 4D with Redshift, Houdini, 3ds Max and Maya run on your own licence. ${price(c)}`,
    points: (c) => [
      "Blender (Cycles on the GPU) and Unreal Engine 5.8 are installed before you connect.",
      "Cinema 4D and Redshift, Houdini, 3ds Max, Maya and KeyShot run on your own licence.",
      "You can close your laptop while a render runs: choose keep running when you launch, and the session continues until you end it or your credit runs out.",
      c.from ? `From ${c.from}, ${c.tax}, billed per minute.` : "Billed per minute.",
    ],
    sections: [
      {
        h: "What is installed, and what you bring",
        body: () => [
          "Installed: Blender, Unreal Engine 5.8 with MetaHuman Creator (Core Data included), the Epic Games Launcher and the Visual Studio 2022 C++ tools, Twinmotion and D5 Render.",
          "On your own licence: Maxon Cinema 4D and Redshift, SideFX Houdini, Autodesk 3ds Max and Maya, KeyShot, Chaos V-Ray and Corona.",
          "The workstation is a full Windows desktop, so plugins and tools install as they do on a PC. With My disk they stay for the next session.",
        ],
        links: [
          SW("blender-cloud-workstation", "Blender"),
          SW("unreal-engine-cloud-workstation", "Unreal Engine"),
          SW("metahuman-creator-cloud-workstation", "MetaHuman Creator"),
          SW("cinema-4d-cloud-workstation", "Cinema 4D"),
          SW("houdini-cloud-workstation", "Houdini"),
          SW("3ds-max-cloud-workstation", "3ds Max"),
          SW("keyshot-cloud-workstation", "KeyShot"),
          { href: "/apps", label: "Everything preinstalled" },
        ],
      },
      {
        h: "Rendering: on the workstation, or on a farm",
        body: () => [
          "Look development, lighting, simulation set-up and stills are interactive: you want the viewport and the GPU in front of you.",
          "A workstation also renders a sequence overnight if one machine is enough. For a long sequence split across many machines, a render farm is the better tool.",
          "The render time calculator estimates how long a job takes and what it costs.",
        ],
        links: [
          { href: "/video-animation-rendering", label: "Video and animation rendering" },
          { href: "/cloud-workstation-vs-render-farm", label: "Cloud workstation vs render farm" },
          { href: "/tools/render-time", label: "Render time calculator" },
        ],
      },
      {
        h: "Game engines and AI image tools",
        body: () => [
          "Unreal Engine 5.8 opens from the Epic Games Launcher with your own Epic account, with the C++ tools in place for building.",
          "The workstation is a Windows desktop with a display. It is not a Linux server for training models: there is no SSH and no container image.",
        ],
        links: [
          BLOG("run-comfyui-flux-without-a-powerful-pc", "Run ComfyUI and Flux without a powerful PC"),
          { href: "/virtual-workstation-vs-gpu-server", label: "Workstation vs GPU server" },
        ],
      },
    ],
    spokes: [
      {
        group: "Start here",
        links: [
          { href: "/pricing", label: "Pricing" },
          { href: "/guides/cloud-gpu-workstation", label: "What a cloud GPU workstation is" },
          { href: "/guides/video-editing-motion-graphics", label: "Video editing and motion graphics" },
          { href: "/guides/architecture-interior-rendering", label: "Architecture and interior rendering" },
        ],
      },
      {
        group: "From the blog",
        links: [
          BLOG("blender-interior-render-on-cloud-rtx-5080", "A Blender interior render on a cloud RTX 5080"),
          BLOG("what-to-look-for-in-a-cloud-workstation", "What to look for in a cloud workstation"),
          BLOG("is-cloud-rendering-cheaper-than-buying-a-workstation", "Is cloud rendering cheaper than buying a workstation?"),
        ],
      },
    ],
    faqs: (c) => [
      {
        q: "Where can I rent a GPU for Blender?",
        a: `On Coreframe Cloud you rent a whole Windows workstation with a dedicated NVIDIA RTX GPU and Blender already installed. Open your .blend from your drive and render with Cycles on the GPU. ${price(c)} ${pay(c)}`,
      },
      {
        q: "Is there a cloud desktop with Unreal Engine preinstalled?",
        a: `Yes. Coreframe workstations come with Unreal Engine 5.8 (with MetaHuman Creator and its Core Data), the Epic Games Launcher and the Visual Studio 2022 C++ tools installed. You sign in with your own Epic account. ${cards(c)}`,
      },
      {
        q: "Can I run Cinema 4D, Redshift or Houdini on a cloud workstation?",
        a: `Yes. The workstation is a full Windows desktop, so Cinema 4D, Redshift and Houdini install and run as they do on a PC, and ${OWN_LICENCE}.`,
      },
      {
        q: "Can I close my laptop while a render runs?",
        a: "Yes. When you launch, Coreframe Cloud Connect asks what to do when you close the stream. With keep running, the session and the render continue until you end the session or your credit runs out. Billing is per minute while the session runs.",
      },
      {
        q: "Is this a render farm?",
        a: "No. It is one interactive workstation you drive yourself. A render farm, which splits a finished job across many machines, is the better tool for a long animation.",
      },
      {
        q: "Is it a gaming cloud PC?",
        a: "No. It is a workstation for 3D work: design software installed, a project drive that stays between sessions, per-minute billing and invoices.",
      },
      {
        q: "Can I pay for Blender rendering in rupees with a GST invoice?",
        a: "Yes. Accounts in India pay in rupees from a prepaid wallet, GST included, and every top-up comes with a GST invoice.",
      },
    ],
  },
  {
    slug: "video-editing-motion-graphics",
    name: "Video editing and motion graphics",
    eyebrow: "Guide · Video and motion graphics",
    h1: "Cloud workstations for video editing and motion graphics",
    metaTitle: "Cloud PC for After Effects and Premiere Pro, Pay by the Minute",
    description:
      "After Effects, Premiere Pro and Media Encoder on a cloud RTX workstation, on your own Adobe account, billed per minute. Where Adobe is installed, how files move, and what it costs.",
    terms: [
      "cloud PC for After Effects",
      "Premiere Pro cloud workstation",
      "After Effects remote GPU",
      "cloud PC for video editing pay hourly",
      "After Effects rendering cloud",
      "Adobe Media Encoder cloud",
      "motion graphics cloud workstation",
      "video rendering cloud GPU",
    ],
    answer: (c) =>
      `Editors and motion designers can cut and render on a cloud workstation from their own laptop. A Coreframe workstation is ${WHAT}. Adobe Premiere Pro, After Effects and Media Encoder are installed on one-time sessions and on own disks of 350 GB or more, and you sign in with your own Adobe account. ${price(c)}`,
    points: (c) => [
      "Premiere Pro, After Effects and Media Encoder are installed on one-time sessions and on own disks of 350 GB or more; not on a 200 GB own disk.",
      "You sign in with your own Adobe account. Coreframe does not sell Adobe licences.",
      "Upload footage before the session from the Files page in Coreframe Cloud Connect; it works whether or not a workstation is running.",
      c.from ? `From ${c.from}, ${c.tax}, billed per minute.` : "Billed per minute.",
    ],
    sections: [
      {
        h: "Where the Adobe apps are installed",
        body: () => [
          "On a one-time session, and on an own disk of 350 GB or more, Premiere Pro, After Effects, Media Encoder and the Creative Cloud app are already installed.",
          "Photoshop, Illustrator and other Adobe apps install from Creative Cloud with your own account.",
          "The Pro and Studio passes and The Side Project include an own disk; the plan tile says whether it carries the Adobe apps.",
        ],
        links: [
          SW("after-effects-premiere-cloud-workstation", "After Effects and Premiere Pro"),
          { href: "/apps", label: "Preinstalled software" },
          { href: "/pricing", label: "Plans and passes" },
        ],
      },
      {
        h: "Moving footage in and renders out",
        body: () => [
          FILES,
          "There is no size limit per file. Large files upload in parts and resume after a dropped connection. The limit is the space on the drive.",
          "Exports are downloaded from the same Files page.",
        ],
        links: [
          BLOG("after-effects-on-a-remote-gpu", "After Effects on a remote GPU"),
          { href: "/how-to-use", label: "How to use Coreframe" },
        ],
      },
      {
        h: "Long exports",
        body: () => [
          "Queue the export in Media Encoder, choose keep running when you launch, and close the laptop. The session continues until you end it or your credit runs out.",
          "The render time calculator estimates the time and the cost.",
        ],
        links: [
          { href: "/video-animation-rendering", label: "Video and animation rendering" },
          { href: "/tools/render-time", label: "Render time calculator" },
        ],
      },
    ],
    spokes: [
      {
        group: "Start here",
        links: [
          { href: "/pricing", label: "Pricing" },
          { href: "/guides/cloud-gpu-workstation", label: "What a cloud GPU workstation is" },
          { href: "/guides/3d-animation-vfx", label: "3D, animation and VFX" },
          { href: "/guides/laptop-too-slow-for-rendering", label: "Laptop too slow for rendering?" },
        ],
      },
    ],
    faqs: (c) => [
      {
        q: "Can I run After Effects and Premiere Pro on a cloud PC and pay by the hour?",
        a: `Yes. On Coreframe Cloud, Premiere Pro, After Effects and Media Encoder are installed on one-time sessions and on own disks of 350 GB or more. You sign in with your own Adobe account and are billed per minute. ${price(c)}`,
      },
      {
        q: "Do I need my own Adobe subscription?",
        a: "Yes. The apps are installed, and you sign in with your own Adobe account. Coreframe does not sell or include Adobe licences.",
      },
      {
        q: "How do I get footage onto the workstation?",
        a: "Upload it from the Files page in Coreframe Cloud Connect. It lands on your Coreframe drive, which appears as N: inside every workstation. There is no size limit per file, and uploads resume after a dropped connection.",
      },
      {
        q: "Can I leave an export running and close my laptop?",
        a: "Yes. Choose keep running when you launch. The session and the export continue until you end the session or your credit runs out, and billing is per minute while it runs.",
      },
      {
        q: "Does it work from a Mac?",
        a: "Yes. Coreframe Cloud Connect runs on macOS, Apple silicon or Intel, and the Adobe apps run on the Windows workstation it opens.",
      },
    ],
  },
  {
    slug: "cad-product-design",
    name: "CAD and product design",
    eyebrow: "Guide · CAD and product design",
    h1: "Cloud workstations for CAD and product design",
    metaTitle: "Cloud Workstation for AutoCAD, Rhino and KeyShot",
    description:
      "AutoCAD, Rhino and KeyShot on a cloud Windows workstation with a dedicated RTX GPU, on your own licence, plus a free DWG dimension check. What runs and what it costs.",
    terms: [
      "AutoCAD cloud workstation",
      "Rhino cloud workstation",
      "KeyShot cloud rendering",
      "cloud workstation for CAD",
      "cloud PC for product design",
      "check DWG dimensions online free",
      "open DWG without AutoCAD",
      "cloud PC for architecture firm",
    ],
    answer: (c) =>
      `CAD and product design software runs on a Coreframe workstation as it does on a PC: it is ${WHAT}. AutoCAD, Rhino and KeyShot install on it and run on your own licence. ${price(c)}`,
    points: (c) => [
      "AutoCAD, Rhino, Revit, Archicad and KeyShot run on your own licence.",
      "FreeCAD, ParaView and Autodesk DWG TrueView are free to install.",
      "A free DWG dimension checker on this site reads a DWG or DXF with no AutoCAD and no account.",
      c.from ? `From ${c.from}, ${c.tax}, billed per minute.` : "Billed per minute.",
    ],
    sections: [
      {
        h: "CAD on a cloud workstation",
        body: () => [
          "The workstation is a full Windows desktop, so the Windows version of AutoCAD, Rhino or Archicad installs and runs as it does on a local PC.",
          "Your laptop only shows the stream, so a modest laptop or a Mac with a steady connection is enough.",
          "With My disk, your own Windows disk keeps the installation and its settings between sessions.",
        ],
        links: [
          SW("autocad-cloud-workstation", "AutoCAD"),
          SW("rhino-cloud-workstation", "Rhino"),
          SW("revit-cloud-workstation", "Revit"),
          SW("archicad-cloud-workstation", "Archicad"),
          { href: "/help/software-licences", label: "How software licences work" },
        ],
      },
      {
        h: "Product rendering",
        body: () => [
          "KeyShot installs and runs in CPU or GPU mode, on your own licence.",
          "Blender is preinstalled for modelling and rendering.",
        ],
        links: [SW("keyshot-cloud-workstation", "KeyShot"), SW("blender-cloud-workstation", "Blender"), { href: "/tools/render-time", label: "Render time calculator" }],
      },
      {
        h: "Checking a DWG without AutoCAD",
        body: () => [
          "Upload a DWG (AutoCAD 2000 to 2018) or a DXF to the free DWG dimension checker. It reports wall positions that no dimension measures, dimensions whose typed-over text disagrees with the geometry, dimensions printed at a length scale factor and exploded dimensions.",
          "It is read-only, needs no account and no install, and the file is deleted once read. It does not add the missing dimensions.",
        ],
        links: [
          { href: "/dwg-check", label: "Free DWG dimension check" },
          BLOG("check-dwg-dimensions-without-autocad", "Check DWG dimensions without AutoCAD"),
        ],
      },
    ],
    spokes: [
      {
        group: "Start here",
        links: [
          { href: "/pricing", label: "Pricing" },
          { href: "/guides/cloud-gpu-workstation", label: "What a cloud GPU workstation is" },
          { href: "/guides/architecture-interior-rendering", label: "Architecture and interior rendering" },
          { href: "/enterprise", label: "Team plans for firms" },
        ],
      },
    ],
    faqs: (c) => [
      {
        q: "Can I run AutoCAD on a cloud workstation?",
        a: `Yes. A Coreframe workstation is a full Windows desktop, so the Windows version of AutoCAD installs and runs as it does on a local PC, and ${OWN_LICENCE}. ${price(c)}`,
      },
      {
        q: "Can I run Rhino or KeyShot in the cloud?",
        a: `Yes. Both install on the Windows workstation and use its dedicated NVIDIA RTX GPU, and ${OWN_LICENCE}.`,
      },
      {
        q: "How do I check DWG dimensions online for free, without AutoCAD?",
        a: "Upload the DWG (AutoCAD 2000 to 2018) or DXF to Coreframe's free DWG dimension checker. It needs no AutoCAD, no account and no install, it is read-only, and the file is deleted once read.",
      },
      {
        q: "What is the best cloud PC for an architecture or design firm?",
        a: "One ready-to-work cloud workstation per person who models or renders, plus shared project storage, so nobody installs drivers. Coreframe's team plans give a firm a shared pool of GPU workstation hours, shared storage, a login per person and one invoice.",
      },
      {
        q: "Does software I install stay on the workstation?",
        a: "On a one-time session, no: the workstation is reset to a clean image when the session ends. With My disk, your own Windows disk keeps what you installed. Files on your N: drive stay either way.",
      },
    ],
  },
  {
    slug: "students-colleges",
    name: "Students and colleges",
    eyebrow: "Guide · Students and colleges",
    h1: "Cloud GPU workstations for students and colleges",
    metaTitle: "Cloud GPU Workstation for Students and Colleges in India",
    description:
      "How a design or architecture student can render on a cloud RTX workstation from their own laptop, and how a college gives every student a workstation without building a lab.",
    terms: [
      "cloud workstation for students",
      "cloud GPU for architecture students India",
      "GPU lab alternative for college",
      "virtual computer lab with GPU",
      "cloud workstations for design college",
      "student laptop too slow for rendering",
      "GPU workstation for final year project",
      "cloud PC for university 3D course",
    ],
    answer: (c) =>
      `A student can render on a cloud workstation from the laptop they already own, and pay only for the minutes they use. A Coreframe workstation is ${WHAT}, with D5 Render, Twinmotion, Blender and Unreal Engine installed.${warm(c)} Colleges can give every student a workstation without building a lab.`,
    points: (c) => [
      "For one student: sign up with an email address and a mobile number, add a small amount of credit, and work from your own laptop or a lab PC.",
      c.warmUp ? `New accounts can start with The Warm-up: ${c.warmUp}, once per account.` : "Billing is per minute, so a short session costs little.",
      "For a college: a full Windows RTX workstation per student, on the laptop or lab PC they already have, with one admin view, one bill and a limit per student.",
      "D5 Render, Twinmotion, Blender and Unreal Engine are installed.",
    ],
    sections: [
      {
        h: "For a student with a slow laptop",
        body: (c) => [
          "Studio submissions and final-year projects need a GPU for a few weeks, not for four years. Renting by the minute covers the weeks.",
          c.from ? `Pay as you go starts at ${c.from}, ${c.tax}.${warm(c)}` : "Live prices are on the pricing page.",
          "The software most courses teach is there: D5 Render, Twinmotion, Blender and Unreal Engine installed, and Revit, SketchUp Pro, 3ds Max, Lumion and Enscape on your own or your college's licence.",
          FILES,
        ],
        links: [
          { href: "/pricing", label: "Prices and ready-made plans" },
          { href: "/guides/laptop-too-slow-for-rendering", label: "Laptop too slow for rendering?" },
          BLOG("can-my-laptop-run-d5-render-or-lumion", "Can my laptop run D5 Render or Lumion?"),
          { href: "/how-to-use", label: "How to use Coreframe" },
        ],
      },
      {
        h: "For a college or university",
        body: () => [
          "Each student gets a full Windows RTX workstation, on the laptop or lab PC they already have.",
          "The college has one admin view and one bill, with a limit per student.",
          "The workstations are hosted in a Tier II data centre in India.",
          "A 15-minute call shows the student and admin views.",
        ],
        links: [
          { href: "/education", label: "GPU workstations for colleges and universities" },
          { href: "/enterprise", label: "Team plans" },
          { href: "/request-demo", label: "Book a demo" },
          { href: "/trust", label: "Security and data" },
        ],
      },
    ],
    spokes: [
      {
        group: "By course",
        links: [
          { href: "/guides/architecture-interior-rendering", label: "Architecture and interior rendering" },
          { href: "/guides/3d-animation-vfx", label: "3D, animation and VFX" },
          { href: "/guides/video-editing-motion-graphics", label: "Video editing and motion graphics" },
          { href: "/guides/cad-product-design", label: "CAD and product design" },
          { href: "/guides/cloud-gpu-workstation", label: "What a cloud GPU workstation is" },
        ],
      },
    ],
    faqs: (c) => [
      {
        q: "What is the best cloud workstation for architecture students in India?",
        a: `One that is ready to work and billed by the minute. On Coreframe Cloud a student gets a Windows desktop with a dedicated NVIDIA RTX GPU and D5 Render, Twinmotion, Blender and Unreal Engine installed, from their own laptop, in rupees with GST included.${warm(c)}`,
      },
      {
        q: "Can a college use cloud workstations instead of building a GPU lab?",
        a: "Yes. Coreframe gives each student a full Windows RTX workstation on the laptop or lab PC they already have, with one admin view, one bill and a limit per student. The workstations are hosted in a Tier II data centre in India.",
      },
      {
        q: "Is there a student discount or a free trial?",
        a: `There is no free trial.${c.warmUp ? ` New accounts can buy The Warm-up once: ${c.warmUp}.` : ""} Colleges can book a demo to see the student and admin views.`,
      },
      {
        q: "Do students need a powerful laptop?",
        a: "No. The work runs on the workstation and the laptop only shows the stream. A laptop that plays smooth video and a steady internet connection are enough, on Windows or Mac.",
      },
      {
        q: "Which software can students use?",
        a: "D5 Render, Twinmotion, Blender and Unreal Engine are installed. Licensed software such as Revit, AutoCAD, 3ds Max, SketchUp Pro, Lumion and Enscape runs on the student's or the college's own licence.",
      },
    ],
  },
  {
    slug: "laptop-too-slow-for-rendering",
    name: "Laptop too slow for rendering?",
    eyebrow: "Guide · System requirements",
    h1: "Laptop too slow for rendering? System requirements, and what to do about them",
    metaTitle: "Laptop Too Slow for D5, Lumion or Enscape? What to Do",
    description:
      "Where to find the system requirements for D5 Render, Lumion and Enscape, how to tell whether your laptop meets them, and the three ways out: lighter settings, a new machine, or a cloud workstation.",
    terms: [
      "Lumion system requirements",
      "D5 Render system requirements",
      "Enscape system requirements",
      "can my laptop run D5 Render",
      "can my laptop run Lumion",
      "D5 Render without a GPU",
      "is 8 GB VRAM enough for rendering",
      "best laptop for Lumion",
      "render time calculator",
      "rent or buy a workstation",
      "laptop too slow for rendering",
    ],
    answer: (c) =>
      `Real-time renderers such as D5 Render, Lumion, Enscape and Twinmotion do their work on the graphics card, so a laptop without a strong dedicated GPU struggles with them however fast the rest of it is. You have three ways out: lighten the scene, buy a machine that meets the requirements, or run the software on a cloud workstation and keep your laptop. On Coreframe Cloud that is ${WHAT}. ${price(c)}`,
    points: () => [
      "Check the app's own requirements first: each guide below lists the vendor's minimum and recommended specs.",
      "The graphics card and its video memory (VRAM) matter most for real-time rendering.",
      "If the laptop falls short, a cloud workstation runs the same software and streams it to that laptop.",
      "Renting suits occasional heavy work; buying suits daily, all-day use. The cost pages below work it out both ways.",
    ],
    sections: [
      {
        h: "System requirements, app by app",
        body: () => [
          "Each guide lists what the vendor asks for and how to check your own laptop against it.",
        ],
        links: [
          BLOG("lumion-system-requirements", "Lumion system requirements"),
          BLOG("d5-render-system-requirements-laptop", "D5 Render system requirements for laptops"),
          BLOG("enscape-system-requirements", "Enscape system requirements"),
          BLOG("can-my-laptop-run-d5-render-or-lumion", "Can my laptop run D5 Render or Lumion?"),
          { href: "/vram-for-architectural-rendering", label: "Is 8 GB of VRAM enough?" },
          { href: "/guides/best-computer-for-rendering", label: "Best computer for rendering" },
        ],
      },
      {
        h: "If your laptop falls short: run it in the cloud",
        body: (c) => [
          `A Coreframe workstation is ${WHAT}.`,
          `${PREINSTALLED}. Lumion and Enscape run on your own licence.`,
          cards(c),
          "Your laptop only shows the stream, so its own graphics card no longer matters. A steady internet connection does.",
        ],
        links: [
          { href: "/d5-render-cloud-workstation", label: "D5 Render on a cloud workstation" },
          { href: "/lumion-cloud-gpu", label: "Lumion on a cloud GPU" },
          { href: "/enscape-cloud-gpu", label: "Enscape on a cloud GPU" },
          { href: "/pricing", label: "Pricing" },
        ],
      },
      {
        h: "Rent or buy?",
        body: () => [
          "Buying makes sense when the machine is busy most working days. Renting makes sense when the heavy work comes in bursts: a deadline, a walkthrough, a client change.",
          "The pages below put live rental prices next to the cost of owning, and the calculator estimates one job.",
        ],
        links: [
          { href: "/d5-render-vs-local-gpu", label: "Renting a workstation vs buying one" },
          { href: "/gpu-workstation-rental-cost", label: "What a GPU workstation costs to rent in 2026" },
          BLOG("is-cloud-rendering-cheaper-than-buying-a-workstation", "Is cloud rendering cheaper than buying a workstation?"),
          BLOG("cloud-workstation-vs-render-farm-vs-buying-cost-india", "Workstation, render farm or buying: the cost in India"),
          { href: "/tools/render-time", label: "Render time calculator" },
        ],
      },
    ],
    spokes: [
      {
        group: "Related guides",
        links: [
          { href: "/guides/architecture-interior-rendering", label: "Architecture and interior rendering" },
          { href: "/guides/cloud-gpu-workstation", label: "What a cloud GPU workstation is" },
          { href: "/guides/students-colleges", label: "Students and colleges" },
          { href: "/guides/3d-animation-vfx", label: "3D, animation and VFX" },
        ],
      },
    ],
    faqs: (c) => [
      {
        q: "My laptop does not meet the Lumion system requirements. What can I do?",
        a: `Three things: lighten the scene and the settings, buy a machine that meets the requirements, or run Lumion on a cloud workstation and stream it to the laptop you have. On Coreframe Cloud you install Lumion on a Windows workstation with a dedicated NVIDIA RTX GPU and use your own licence. ${price(c)}`,
      },
      {
        q: "Can I use D5 Render without a dedicated GPU?",
        a: `Not comfortably on the laptop itself, because D5 Render does its work on the graphics card. You can run it on a cloud workstation instead: D5 Render is preinstalled on Coreframe workstations, and your laptop only shows the stream. ${price(c)}`,
      },
      {
        q: "Can my laptop run Enscape?",
        a: "Check it against Enscape's own requirements, which the Enscape guide on this site lists. If it falls short, Enscape runs with Revit, SketchUp or Rhino on a cloud workstation, on your own licences.",
      },
      {
        q: "Is it cheaper to rent a cloud workstation or buy a new laptop?",
        a: "It depends on how many hours you render. Renting is billed per minute with nothing to buy, so it suits bursts of heavy work; a machine you own suits daily use. The rent-or-buy pages on this site work out the break-even with live prices.",
      },
      {
        q: "How long will my render take?",
        a: "The render time calculator on this site estimates the time for a job and what it costs on a cloud workstation.",
      },
      {
        q: "Do I need fast internet to work on a cloud workstation?",
        a: "You need a steady connection, because the desktop is streamed to you like video. The files and the rendering stay on the workstation.",
      },
    ],
  },
  {
    // Owner, 25 Dec 2026: topic map, one page per search intent. This is the "compare" page.
    slug: "cloud-vs-render-farm-vs-buying",
    name: "Cloud, render farm or buying: compared",
    eyebrow: "Guide · Compare",
    h1: "Cloud workstation vs render farm vs buying a PC: which one fits how you work",
    metaTitle: "Cloud Workstation vs Render Farm vs Buying a PC (2026)",
    description:
      "Cloud workstation, render farm, GPU server or a PC of your own: what each is for, how each is billed, and when renting beats buying, with live prices.",
    terms: [
      "cloud vs workstation rendering",
      "cloud vs local rendering",
      "cloud workstation vs render farm",
      "render farm vs buying a PC",
      "rent or buy a workstation",
      "virtual workstation vs GPU server",
      "cloud rendering cost vs owning",
      "iRender alternative",
      "Vast.ai alternative for Windows",
      "RTX A4000 vs RTX A5000",
    ],
    answer: (c) =>
      `A cloud workstation, a render farm and a PC of your own solve different problems. A cloud workstation is a whole Windows desktop you work on, billed for the time you use it. A render farm takes a finished scene and renders the frames for you, billed by the compute the job uses. A PC you buy costs the most up front and the least per hour once it is busy most days. On Coreframe Cloud the workstation is ${WHAT}. ${price(c)}`,
    points: () => [
      "Still building the scene, changing materials, moving the camera? You need a workstation, at your desk or in the cloud. A render farm only helps once the scene is finished.",
      "Heavy work comes in bursts around deadlines? Renting by the minute usually costs less than a machine that sits idle between them.",
      "Rendering most of the day, most days? Owning usually wins over time. The cost pages below show where the line falls.",
      "A bare GPU server is a Linux machine you set up yourself. A ready workstation is a Windows desktop with the software already on it.",
    ],
    sections: [
      {
        h: "Cloud workstation vs render farm",
        body: () => [
          "A render farm is a queue. You upload a finished file, the farm splits the frames across many machines, and you download the result. It suits a long animation that is already final.",
          "A cloud workstation is a desktop. You open your software, change the scene, preview it and render it yourself, the same way you would at your desk. It suits the work before the final render, plus stills and short walkthroughs.",
          "Plenty of studios use both: a workstation while they design, and a farm for a very long final animation.",
        ],
        links: [
          { href: "/cloud-workstation-vs-render-farm", label: "Cloud workstation vs render farm" },
          BLOG("cloud-workstation-vs-render-farm-vs-buying-cost-india", "Workstation, render farm or a new PC: what each costs"),
        ],
      },
      {
        h: "Rent or buy?",
        body: (c) => [
          "Buying puts the whole cost up front, and the machine costs the same whether it is busy or idle. Renting costs nothing up front and charges only for the minutes you are connected.",
          price(c),
          "Where the two meet depends on your own hardware quote and your hours. The pages below work it out with live prices, and the calculator estimates a single job.",
        ],
        links: [
          BLOG("is-cloud-rendering-cheaper-than-buying-a-workstation", "Is cloud rendering cheaper than buying a workstation?"),
          { href: "/d5-render-vs-local-gpu", label: "Renting a workstation vs buying one" },
          { href: "/gpu-workstation-rental-cost", label: "What a GPU workstation costs to rent in 2026" },
          { href: "/tools/render-time", label: "Render time calculator" },
        ],
      },
      {
        h: "Workstation vs GPU server, and other GPU rentals",
        body: () => [
          "Some GPU rentals give you a bare Linux server by the hour. That suits training models or running scripts, and you install and set up everything yourself.",
          `Design software such as D5 Render, Lumion, Enscape and 3ds Max needs Windows and a desktop you can see and click. A cloud workstation gives you that: ${PREINSTALLED}.`,
        ],
        links: [
          { href: "/virtual-workstation-vs-gpu-server", label: "Cloud workstation vs GPU server" },
          { href: "/vast-ai-alternative-windows-workstation", label: "A Vast.ai alternative for Windows design work" },
          { href: "/coreframe-vs-irender", label: "iRender alternative: prices side by side" },
        ],
      },
      {
        h: "Comparing graphics cards",
        body: (c) => [
          "For real-time rendering, the graphics card and its video memory (VRAM) decide most of what you feel. More VRAM lets bigger scenes and sharper textures load without stalling.",
          cards(c),
        ],
        links: [
          { href: "/rtx-a4000-vs-rtx-a5000", label: "RTX A4000 vs RTX A5000" },
          { href: "/vram-for-architectural-rendering", label: "Is 8 GB of VRAM enough?" },
          { href: "/guides/best-computer-for-rendering", label: "Best computer for rendering" },
        ],
      },
    ],
    spokes: [
      {
        group: "Related guides",
        links: [
          { href: "/guides/cloud-gpu-workstation", label: "What a cloud GPU workstation is" },
          { href: "/guides/laptop-too-slow-for-rendering", label: "Laptop too slow for rendering?" },
          { href: "/guides/architecture-interior-rendering", label: "Architecture and interior rendering" },
          { href: "/guides/3d-animation-vfx", label: "3D, animation and VFX" },
        ],
      },
    ],
    faqs: (c) => [
      {
        q: "Is a cloud workstation the same as a render farm?",
        a: "No. A render farm renders a finished scene for you and usually bills by the compute the job uses. A cloud workstation is a Windows desktop you work on yourself, billed per minute while you are connected. You can design, preview and render on it.",
      },
      {
        q: "Is cloud rendering cheaper than buying a workstation?",
        a: `It depends on your hours. Renting has no up-front cost and is billed per minute, so it is cheaper when heavy work comes in bursts. A machine you own is cheaper per hour once it is busy most working days. ${price(c)}`,
      },
      {
        q: "When should I use a render farm instead?",
        a: "When the scene is final and the job is long, such as an animation with thousands of frames. A farm spreads the frames over many machines at once. While you are still changing the scene, a workstation is the right tool.",
      },
      {
        q: "What is the difference between a cloud workstation and a GPU server?",
        a: "A GPU server is usually a Linux machine you reach from a terminal and set up yourself. A cloud workstation is a full Windows desktop with a dedicated GPU, streamed to your laptop, with design software ready to use.",
      },
      {
        q: "Do my files stay between sessions?",
        a: FILES,
      },
      {
        q: "Where are the workstations?",
        a: HOSTED,
      },
    ],
  },
  {
    // Owner, 25 Dec 2026: topic map, one page per search intent. This is the "best" page.
    slug: "best-computer-for-rendering",
    name: "Best computer for rendering",
    eyebrow: "Guide · Best for rendering",
    h1: "Best computer for Lumion, D5 Render, Enscape and Twinmotion in 2026",
    metaTitle: "Best PC or Laptop for Lumion, D5 Render and Enscape (2026)",
    description:
      "What to look for in a PC, laptop or cloud workstation for real-time rendering: the graphics card, its VRAM, cooling, and how to choose for D5 Render, Lumion, Enscape and Twinmotion.",
    terms: [
      "best laptop for Lumion",
      "best laptop for D5 Render",
      "best PC for Enscape",
      "best desktop for Lumion",
      "best computer for architectural rendering",
      "best workstation for architects",
      "how much VRAM for Enscape",
      "laptop or desktop for rendering",
      "best cloud workstation for architects",
      "best computer for Twinmotion",
    ],
    answer: (c) =>
      `The best computer for real-time rendering is the one with a strong dedicated graphics card and enough video memory (VRAM) for your scenes. D5 Render, Lumion, Enscape and Twinmotion do nearly all their work on the GPU, so a faster processor or a bigger drive helps far less than a better card. If you would rather not buy one, a cloud workstation gives you ${WHAT}, billed by the minute. ${price(c)}`,
    points: () => [
      "Start with the graphics card: a dedicated NVIDIA RTX card, not integrated graphics.",
      "Then the VRAM. Enscape recommends 8 GB, Chaos asks for 12 GB for Enscape VR, and big site models with dense trees want more.",
      "A desktop usually beats a laptop with the same card name, because a laptop gives the GPU less power and less cooling.",
      "Measure your own scene: in Task Manager, read Dedicated GPU memory while you render, then add about 2 GB.",
    ],
    sections: [
      {
        h: "What matters, in order",
        body: () => [
          "The graphics card. Real-time renderers draw every frame on the GPU, so the card decides how smooth the viewport feels and how fast a frame comes out.",
          "Video memory (VRAM). The scene, its textures and its lighting all have to fit. When they don't, the app stalls or refuses to load the scene, so leave headroom.",
          "Memory and processor. You need enough system memory to open the model and the apps beside it, and a processor that keeps up with the card. Both matter less than the card itself.",
          "Cooling. A machine that runs hot slows itself down a few minutes into a long render. Thin laptops feel this most.",
        ],
        links: [
          { href: "/vram-for-architectural-rendering", label: "Is 8 GB of VRAM enough?" },
          { href: "/rtx-a4000-vs-rtx-a5000", label: "RTX A4000 vs RTX A5000" },
        ],
      },
      {
        h: "App by app",
        body: () => [
          "Each vendor publishes its own requirements, and they change with new versions. These guides list them and show you how to check your own machine.",
        ],
        links: [
          BLOG("lumion-system-requirements", "Lumion system requirements"),
          BLOG("d5-render-system-requirements-laptop", "D5 Render system requirements for laptops"),
          BLOG("enscape-system-requirements", "Enscape system requirements"),
          SW("twinmotion-cloud-workstation", "Twinmotion on a cloud workstation"),
          BLOG("can-my-laptop-run-d5-render-or-lumion", "Can my laptop run D5 Render or Lumion?"),
        ],
      },
      {
        h: "Laptop, desktop or cloud",
        body: (c) => [
          "A laptop suits you if you present at client sites and render lighter scenes. A desktop gives you more graphics power for the money and stays cooler through long renders.",
          "A cloud workstation suits bursts of heavy work, or a laptop that already does everything else well. Your laptop only shows the stream, so its own card stops mattering. A steady internet connection does matter.",
          cards(c),
        ],
        links: [
          { href: "/best-cloud-workstations-for-architects", label: "Cloud workstations for architects: 5 options compared" },
          { href: "/guides/cloud-vs-render-farm-vs-buying", label: "Cloud, render farm or buying: compared" },
          { href: "/gpu-workstation-rental-cost", label: "What a GPU workstation costs to rent in 2026" },
          { href: "/pricing", label: "Pricing" },
        ],
      },
    ],
    spokes: [
      {
        group: "Related guides",
        links: [
          { href: "/guides/laptop-too-slow-for-rendering", label: "Laptop too slow for rendering?" },
          { href: "/guides/architecture-interior-rendering", label: "Architecture and interior rendering" },
          { href: "/guides/students-colleges", label: "Students and colleges" },
          { href: "/guides/cloud-gpu-workstation", label: "What a cloud GPU workstation is" },
        ],
      },
    ],
    faqs: (c) => [
      {
        q: "What is the best laptop for Lumion?",
        a: "One with a dedicated NVIDIA RTX graphics card and as much VRAM as you can afford, because Lumion renders on the GPU. Check Lumion's own requirements for the version you use; the Lumion guide on this site lists them. If your laptop falls short, Lumion runs on a cloud workstation with your own licence.",
      },
      {
        q: "What is the best graphics card for D5 Render?",
        a: "D5 Render does its work on the graphics card and publishes no VRAM figure, so your scene decides. Open it, render, and read Dedicated GPU memory in Task Manager, then add about 2 GB of headroom. D5 Render comes installed on Coreframe workstations.",
      },
      {
        q: "How much VRAM do I need for Enscape?",
        a: "Enscape recommends 8 GB, and Chaos asks for 12 GB for Enscape VR. Large site models with dense vegetation need more headroom than that.",
      },
      {
        q: "Is a laptop or a desktop better for rendering?",
        a: "A desktop, for the same money: it gives the graphics card more power and better cooling, so long renders stay fast. A laptop makes sense when you need to carry your work to clients.",
      },
      {
        q: "Should I buy a rendering PC or rent a cloud workstation?",
        a: `Buy if you render most of the day, most days. Rent if the heavy work comes in bursts, because you pay only for the minutes you use. ${price(c)}`,
      },
      {
        q: "What makes a good cloud workstation for architects?",
        a: `A full Windows desktop, a dedicated GPU for each user, your design software ready to use, files that stay between sessions, and billing by the minute. A Coreframe workstation is ${WHAT}. ${price(c)}`,
      },
    ],
  },
  {
    // Owner, 23 Dec 2026: approved a guide for engineers running their own CFD solver.
    // Not the retired managed CFD service: no results, validation or run times are offered here.
    slug: "cfd-simulation",
    name: "CFD and simulation",
    eyebrow: "Guide · CFD and simulation",
    h1: "Run your own CFD solver on a cloud workstation",
    metaTitle: "Cloud Workstation for CFD: Fluent, STAR-CCM+, OpenFOAM",
    description:
      "Run Ansys Fluent, STAR-CCM+ or OpenFOAM on a cloud Windows workstation with a dedicated RTX GPU, on your own licence, and post-process in ParaView. What runs and what it costs.",
    terms: [
      "cloud workstation for CFD",
      "run Ansys Fluent in the cloud",
      "STAR-CCM+ cloud workstation",
      "OpenFOAM on a cloud PC",
      "rent a workstation for simulation",
      "GPU for CFD on rent India",
      "ParaView cloud workstation",
      "CFD without a powerful laptop",
    ],
    answer: (c) =>
      `You can run your own CFD solver on a Coreframe workstation: it is ${WHAT}. Windows versions of Ansys Fluent, Simcenter STAR-CCM+ and OpenFOAM install as they do on a local PC, ${OWN_LICENCE}, and ParaView is free for post-processing. ${price(c)}`,
    points: (c) => [
      "A full Windows desktop with a dedicated NVIDIA RTX GPU, on one machine per session.",
      "You install the solver and run it on your own licence; we do not run or check simulations for you.",
      "Meshes, cases and results stay on your N: drive between sessions.",
      c.from ? `From ${c.from}, ${c.tax}, billed per minute, so a long solve costs only the minutes it runs.` : "Billed per minute.",
    ],
    sections: [
      {
        h: "What runs",
        body: (c) => [
          "Any CFD or simulation package with a Windows version installs and runs as it does on a local PC. Solvers that support GPU acceleration can use the workstation's RTX GPU; how large a model fits on the GPU depends on its memory.",
          cards(c),
          "The workstation is one machine. Jobs that need a cluster of machines working together are not what it is for.",
        ],
        links: [{ href: "/compute-nodes", label: "What is in a workstation" }, { href: "/help/software-licences", label: "How software licences work" }],
      },
      {
        h: "Licences",
        body: () => [
          "Bring your own licence. A node-locked licence or a network licence your vendor allows on a cloud machine both work the same way they do on any PC; check your licence terms before you move a seat.",
          "We do not sell or include solver licences.",
        ],
      },
      {
        h: "Keeping your setup",
        body: () => [
          "On a one-time session the workstation is reset to a clean image when the session ends, so an installed solver does not stay.",
          `With My disk, your own Windows disk keeps the solver, its settings and its licence between sessions. ${FILES}`,
          HOSTED,
        ],
        links: [{ href: "/pricing", label: "My disk and pricing" }],
      },
    ],
    spokes: [
      {
        group: "Start here",
        links: [
          { href: "/pricing", label: "Pricing" },
          { href: "/guides/cloud-gpu-workstation", label: "What a cloud GPU workstation is" },
          { href: "/guides/cad-product-design", label: "CAD and product design" },
          { href: "/compute-nodes", label: "Workstation specs" },
        ],
      },
    ],
    faqs: (c) => [
      {
        q: "Can I run Ansys Fluent on a cloud workstation?",
        a: `Yes. A Coreframe workstation is a full Windows desktop with a dedicated NVIDIA RTX GPU, so the Windows version of Fluent installs as it does on a local PC, and ${OWN_LICENCE}. ${price(c)}`,
      },
      {
        q: "Can I run OpenFOAM or STAR-CCM+ in the cloud?",
        a: `Yes, their Windows versions install on the workstation, and ${OWN_LICENCE} where one is needed. ParaView is free to install for post-processing.`,
      },
      {
        q: "Does Coreframe run or validate my simulation?",
        a: "No. You run your own solver on your own licence. The workstation is the machine; the case, the mesh and the results are yours.",
      },
      {
        q: "Will my solver stay installed between sessions?",
        a: "On a one-time session, no: the workstation is reset to a clean image when the session ends. With My disk, your own Windows disk keeps what you installed. Files on your N: drive stay either way.",
      },
      {
        q: "How long will my CFD case take to solve?",
        a: "That depends on the mesh, the physics and the solver, so we do not quote run times. Billing is per minute, so you can time a real case before committing to a pack or plan.",
      },
      {
        q: "Can I run a solve across several machines?",
        a: "No. Each session is one workstation. Cases that need a cluster of machines are outside what it is for.",
      },
    ],
  },
];

export function guideBySlug(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

/**
 * Spoke -> hub. A page's hub is the guide its visitors most likely came for.
 * Paths not listed have no hub (home, pricing, legal, account pages).
 */
const HUB_OF: Record<string, string> = {
  // Core
  "/virtual-workstation-vs-gpu-server": "cloud-vs-render-farm-vs-buying",
  "/gpu-workstation-rental-cost": "cloud-gpu-workstation",
  "/vast-ai-alternative-windows-workstation": "cloud-vs-render-farm-vs-buying",
  "/compute-nodes": "cloud-gpu-workstation",
  "/how-to-use": "cloud-gpu-workstation",
  "/apps": "cloud-gpu-workstation",
  "/solutions": "cloud-gpu-workstation",
  "/enterprise": "cloud-gpu-workstation",
  "/software/gpu-workstation-rental-india": "cloud-gpu-workstation",
  "/blog/what-to-look-for-in-a-cloud-workstation": "cloud-gpu-workstation",
  "/blog/cloud-workstation-vs-render-farm-vs-buying-cost-india": "cloud-vs-render-farm-vs-buying",
  // Architecture and interiors
  "/architectural-visualization": "architecture-interior-rendering",
  "/cloud-rendering-for-architects": "architecture-interior-rendering",
  "/best-cloud-workstations-for-architects": "best-computer-for-rendering",
  "/cloud-workstation-vs-render-farm": "cloud-vs-render-farm-vs-buying",
  "/coreframe-vs-irender": "cloud-vs-render-farm-vs-buying",
  "/d5-render-cloud-workstation": "architecture-interior-rendering",
  "/lumion-cloud-gpu": "architecture-interior-rendering",
  "/enscape-cloud-gpu": "architecture-interior-rendering",
  "/software/revit-cloud-workstation": "architecture-interior-rendering",
  "/software/3ds-max-cloud-workstation": "architecture-interior-rendering",
  "/software/sketchup-cloud-workstation": "architecture-interior-rendering",
  "/software/twinmotion-cloud-workstation": "architecture-interior-rendering",
  "/software/vray-cloud-rendering": "architecture-interior-rendering",
  "/software/archicad-cloud-workstation": "architecture-interior-rendering",
  "/software/chaos-vantage-cloud-workstation": "architecture-interior-rendering",
  "/blog/switching-to-d5-render-model-changes": "architecture-interior-rendering",
  "/blog/realistic-interior-renders-design-options": "architecture-interior-rendering",
  // 3D, animation and VFX
  "/software/blender-cloud-workstation": "3d-animation-vfx",
  "/software/unreal-engine-cloud-workstation": "3d-animation-vfx",
  "/software/metahuman-creator-cloud-workstation": "3d-animation-vfx",
  "/blog/metahuman-creator-core-data-missing": "3d-animation-vfx",
  "/software/cinema-4d-cloud-workstation": "3d-animation-vfx",
  "/software/houdini-cloud-workstation": "3d-animation-vfx",
  "/blog/blender-interior-render-on-cloud-rtx-5080": "3d-animation-vfx",
  "/blog/run-comfyui-flux-without-a-powerful-pc": "3d-animation-vfx",
  // Video
  "/video-animation-rendering": "video-editing-motion-graphics",
  "/software/after-effects-premiere-cloud-workstation": "video-editing-motion-graphics",
  "/blog/after-effects-on-a-remote-gpu": "video-editing-motion-graphics",
  // CAD and product design
  "/software/autocad-cloud-workstation": "cad-product-design",
  "/software/rhino-cloud-workstation": "cad-product-design",
  "/software/keyshot-cloud-workstation": "cad-product-design",
  "/dwg-check": "cad-product-design",
  "/blog/check-dwg-dimensions-without-autocad": "cad-product-design",
  // Students and colleges
  "/education": "students-colleges",
  // Requirements
  "/blog/lumion-system-requirements": "laptop-too-slow-for-rendering",
  "/blog/d5-render-system-requirements-laptop": "laptop-too-slow-for-rendering",
  "/blog/enscape-system-requirements": "laptop-too-slow-for-rendering",
  "/blog/can-my-laptop-run-d5-render-or-lumion": "laptop-too-slow-for-rendering",
  "/blog/is-cloud-rendering-cheaper-than-buying-a-workstation": "cloud-vs-render-farm-vs-buying",
  "/vram-for-architectural-rendering": "laptop-too-slow-for-rendering",
  "/rtx-a4000-vs-rtx-a5000": "cloud-vs-render-farm-vs-buying",
  "/d5-render-vs-local-gpu": "cloud-vs-render-farm-vs-buying",
  "/tools/render-time": "speed-up-render",
};

/** The hub a page belongs to, or null. */
export function hubForPath(path: string): Guide | null {
  const slug = HUB_OF[path];
  return slug ? guideBySlug(slug) ?? null : null;
}

/** Every spoke path of a hub (for the link map and tests). */
export function spokesOf(slug: string): string[] {
  return Object.entries(HUB_OF)
    .filter(([, hub]) => hub === slug)
    .map(([path]) => path);
}
