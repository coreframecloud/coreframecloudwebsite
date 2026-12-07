import { BANDWIDTH_SENTENCE } from "@/lib/streaming-terms";
import type { BlogContext, BlogPost, MaybeBlock } from "../types";

const SLUG = "davinci-resolve-system-requirements";

/**
 * Video segment batch (7 Dec 2026). DRAFT: the owner approves before it goes
 * live. Same format as d5-render-system-requirements-laptop.ts and
 * lumion-system-requirements.ts.
 *
 * Written for "davinci resolve system requirements", "davinci resolve
 * laptop requirements", "davinci resolve gpu requirements", "davinci resolve
 * ram" and "davinci resolve 21 system requirements".
 *
 * EVERY RESOLVE FIGURE IS QUOTED FROM BLACKMAGIC DESIGN'S OWN READMES, read
 * 7 Dec 2026 in a real browser. The latest release listed on
 * blackmagicdesign.com/support/family/davinci-resolve-and-fusion that day was
 * 21.2.1 (free and Studio). Readmes:
 *   Studio 21.2.1: blackmagicdesign.com/support/content/readme/26c0f3fee6c042a09b025c5d14accb01
 *   Free 21.2.1:   blackmagicdesign.com/support/content/readme/41b257c64a734eef8e37cddfcde55377
 *   Windows, both: Windows 10 Creators Update; 16 GB of system memory or 32 GB
 *     when using Fusion; integrated or discrete GPU with at least 4 GB of
 *     VRAM; GPU supporting OpenCL 1.2 or CUDA 12.8; AMD/Intel official
 *     drivers; NVIDIA Studio driver 581.57 or newer; Desktop Video 12.9 or
 *     later for monitoring.
 *   Windows, Studio readme only: at least 16 GB VRAM for advanced AI tools;
 *     at least 32 GB RAM and 12 GB VRAM for background rendering.
 *   macOS, both: macOS 15 Sequoia or later; 8 GB of system memory or 16 GB
 *     when using Fusion; Apple Silicon based computer. Studio readme only:
 *     at least 16 GB for advanced AI tools; at least 32 GB for background
 *     rendering and analysis.
 *   Windows for Arm and the third OS Blackmagic supports are left out on
 *   purpose (site rule).
 *
 * LEFT OUT, because the readmes don't give it: install size, a minimum CPU,
 * named graphics cards. No render or playback speeds: none measured.
 *
 * NOTE: the older draft davinci-resolve-premiere-laptop-cloud-gpu.ts (29 Nov)
 * also targets "davinci resolve system requirements" and cites a forum post
 * for Resolve 21.0. Flagged to the owner: retarget that post to "lagging on
 * laptop" queries before both go live, so the two don't compete.
 *
 * Coreframe facts (brief, 7 Dec 2026): Resolve is NOT preinstalled; the
 * customer installs it (free edition, or Studio with their own licence).
 * Files persist on the N: drive; billed per minute. Cards per line come from
 * the live rate card (ctx.gpuFor) and the sentence is dropped if none fits.
 */
const CHECKED = "7 December 2026";
const STUDIO_README = "https://www.blackmagicdesign.com/support/content/readme/26c0f3fee6c042a09b025c5d14accb01";
const FREE_README = "https://www.blackmagicdesign.com/support/content/readme/41b257c64a734eef8e37cddfcde55377";
const SUPPORT_URL = "https://www.blackmagicdesign.com/support/family/davinci-resolve-and-fusion";

/** The cheapest public card that meets each of Blackmagic's GPU lines. */
function cardLines(ctx: BlogContext): MaybeBlock[] {
  const lines = [
    { need: "4 GB VRAM, 16 GB RAM (minimum)", g: ctx.gpuFor(4, 16) },
    { need: "12 GB VRAM, 32 GB RAM (background rendering)", g: ctx.gpuFor(12, 32) },
    { need: "16 GB VRAM (advanced AI tools)", g: ctx.gpuFor(16) },
  ].filter((l) => l.g);
  if (!lines.length) return [];
  return [
    {
      type: "table",
      head: ["Blackmagic's line", "Coreframe card that meets it", `Price (${ctx.taxShort})`],
      rows: lines.map((l) => [l.need, `${l.g!.name} (${l.g!.vramGb} GB VRAM, ${l.g!.ramGb} GB RAM)`, l.g!.hourly]),
    },
  ];
}

export const davinciResolveSystemRequirements: BlogPost = {
  slug: SLUG,
  title: "DaVinci Resolve system requirements 2026: laptop, GPU and RAM",
  metaTitle: "DaVinci Resolve System Requirements 2026: GPU & RAM",
  description:
    "Blackmagic's own DaVinci Resolve 21 requirements for Windows and Mac, the VRAM the AI tools need, how to check your laptop, and what to do if it falls short.",
  targetQueries: [
    "davinci resolve system requirements",
    "davinci resolve 21 system requirements",
    "davinci resolve laptop requirements",
    "davinci resolve gpu requirements",
    "davinci resolve ram requirements",
    "davinci resolve minimum requirements",
  ],
  datePublished: "2026-12-07",
  draft: true,
  eyebrow: "Guide · Hardware",
  hero: {
    src: "/home/connect-1312-05-files.webp",
    alt: "The Files page in Coreframe Connect: personal files available on the workstation as the project drive, with upload and download buttons for project files and renders.",
    width: 2048,
    height: 1152,
    caption: "The project drive in the Connect app. Footage goes up here before a session; finished exports come back down the same way.",
  },
  answer: () =>
    `Blackmagic's minimum for DaVinci Resolve 21 on Windows is Windows 10 (Creators Update), 16 GB of RAM (32 GB when using Fusion) and an integrated or discrete GPU with at least 4 GB of VRAM that supports OpenCL 1.2 or CUDA 12.8. For DaVinci Resolve Studio, Blackmagic asks for at least 16 GB of VRAM for the advanced AI tools, and 32 GB of RAM with 12 GB of VRAM for background rendering. On a Mac, Resolve needs Apple silicon, macOS 15 Sequoia and 8 GB of memory (16 GB with Fusion). If your laptop falls short, you can run Resolve on a remote workstation and stream it to the laptop.`,
  body: (ctx) => [
    { type: "h2", text: "DaVinci Resolve system requirements (Windows)" },
    {
      type: "p",
      text: `These are Blackmagic Design's own figures from the readme for [DaVinci Resolve Studio 21.2.1](${STUDIO_README}), the latest release on [Blackmagic's support page](${SUPPORT_URL}) when we read it on ${CHECKED}. The [readme for the free DaVinci Resolve 21.2.1](${FREE_README}) gives the same base lines, without the two Studio lines marked below.`,
    },
    {
      type: "spec",
      label: `DaVinci Resolve 21.2.1 on Windows, as published by Blackmagic (checked ${CHECKED})`,
      rows: [
        ["Operating system", "Windows 10 Creators Update"],
        ["System memory", "16 GB; 32 GB when using Fusion"],
        ["GPU", "Integrated or discrete GPU with at least 4 GB of VRAM"],
        ["GPU support", "OpenCL 1.2 or CUDA 12.8"],
        ["Drivers", "NVIDIA Studio driver 581.57 or newer; official AMD or Intel drivers from the GPU maker"],
        ["Advanced AI tools (Studio)", "At least 16 GB of VRAM"],
        ["Background rendering (Studio)", "At least 32 GB of RAM and 12 GB of VRAM"],
        ["Monitoring", "Blackmagic Desktop Video 12.9 or later, for Blackmagic video hardware"],
      ],
    },
    {
      type: "p",
      text: "The minimum gets Resolve open and editing. The two Studio lines are the ones that decide whether heavier work runs: the AI tools ask for four times the minimum VRAM, and background rendering asks for twice the minimum RAM.",
    },

    { type: "h2", text: "DaVinci Resolve system requirements (Mac)" },
    {
      type: "spec",
      label: `DaVinci Resolve 21.2.1 on macOS, as published by Blackmagic (checked ${CHECKED})`,
      rows: [
        ["Computer", "Apple silicon based Mac"],
        ["Operating system", "macOS 15 Sequoia or later"],
        ["Memory", "8 GB; 16 GB when using Fusion"],
        ["Advanced AI tools (Studio)", "At least 16 GB"],
        ["Background rendering and analysis (Studio)", "At least 32 GB"],
      ],
    },
    {
      type: "p",
      text: "On Apple silicon, memory is shared between the processor and the graphics, so the memory lines cover both. Intel-based Macs are not in the current readme.",
    },

    { type: "h2", text: "How much RAM and VRAM does DaVinci Resolve need?" },
    {
      type: "ul",
      items: [
        "RAM on Windows: 16 GB minimum, 32 GB if you use Fusion, and at least 32 GB for background rendering in Studio.",
        "VRAM on Windows: 4 GB minimum, at least 12 GB for background rendering and at least 16 GB for the advanced AI tools in Studio.",
        "Memory on a Mac: 8 GB minimum, 16 GB with Fusion or for the AI tools, and 32 GB for background rendering and analysis.",
      ],
    },
    {
      type: "p",
      text: "Blackmagic doesn't publish a list of named graphics cards, so compare your card's VRAM and driver support with the lines above rather than its model name.",
    },

    { type: "h2", text: "How to check your own laptop" },
    {
      type: "ol",
      items: [
        "Press Ctrl+Shift+Esc to open Task Manager and go to Performance.",
        "Click Memory: the total at the top right is your RAM. Compare it with 16 GB, or 32 GB if you use Fusion or background rendering.",
        "Click each GPU entry and read Dedicated GPU memory. Compare it with 4 GB (minimum), 12 GB (background rendering) and 16 GB (AI tools). Many laptops show two GPUs: an integrated chip and a dedicated card.",
        "Check the graphics driver. For an NVIDIA card, Blackmagic asks for a Studio driver, version 581.57 or newer; for AMD or Intel, the maker's official driver.",
        "Press Windows+R, type winver and press Enter to see your Windows version.",
      ],
    },
    {
      type: "p",
      text: "On a Mac, open the Apple menu and choose About This Mac to see the chip, memory and macOS version.",
    },
    {
      type: "p",
      text: "If the laptop has both an integrated chip and a dedicated card, set Resolve's GPU processing mode and GPU selection to the dedicated card in Resolve's preferences.",
    },

    { type: "h2", text: "When a laptop falls short" },
    {
      type: "p",
      text: "If you're a little short, a few settings help before you spend anything:",
    },
    {
      type: "ul",
      items: [
        "Edit with proxies or optimised media, and switch back to the camera originals for the export.",
        "Lower the timeline playback resolution while you cut.",
        "Update the graphics driver to the version Blackmagic names.",
        "Keep media and caches on a fast internal SSD.",
      ],
    },
    {
      type: "p",
      text: "If the laptop is below the 4 GB VRAM or 16 GB RAM minimum, or you need the Studio AI tools on long timelines, settings won't close the gap. The choices are new hardware or a remote workstation. More on why Resolve slows down on a laptop is in [DaVinci Resolve lagging on your laptop?](/blog/davinci-resolve-premiere-laptop-cloud-gpu).",
    },

    { type: "h2", text: "Running DaVinci Resolve on a Coreframe cloud workstation" },
    {
      type: "p",
      text: `A Coreframe workstation is a Windows desktop with a dedicated NVIDIA RTX GPU, streamed to your laptop through the Coreframe Connect app, which runs on Windows and Mac. Resolve runs on the remote machine; your laptop only shows the stream. DaVinci Resolve isn't preinstalled: you install it yourself, the free edition or Studio with your own licence. ${ctx.billing}`,
    },
    {
      type: "p",
      text: "The cheapest card that meets each of Blackmagic's lines, at today's prices:",
    },
    ...cardLines(ctx),
    {
      type: "p",
      text: `Footage and projects live on the N: drive, which persists between sessions. Resolve keeps projects in a local database by default, so export the project file (.drp) to the N: drive, or keep a project library there, before you finish. Footage travels over your own internet connection, so your upload speed decides how long a shoot takes to get onto the drive. ${BANDWIDTH_SENTENCE}`,
    },
    ctx.hourly
      ? {
          type: "p",
          text: `Cards start at ${ctx.hourly} ${ctx.taxIncl}. More on video work is on [video and animation on Coreframe](/video-animation-rendering).`,
        }
      : {
          type: "p",
          text: "More on video work is on [video and animation on Coreframe](/video-animation-rendering), and current rates are on the [pricing page](/pricing).",
        },
  ],
  faqs: (ctx) => {
    const ai = ctx.gpuFor(16);
    return [
      {
        q: "What are the minimum requirements for DaVinci Resolve?",
        a: `Per Blackmagic's readme for Resolve 21.2.1 (read ${CHECKED}): on Windows, Windows 10 Creators Update, 16 GB of RAM (32 GB with Fusion) and an integrated or discrete GPU with at least 4 GB of VRAM that supports OpenCL 1.2 or CUDA 12.8. On a Mac, Apple silicon, macOS 15 Sequoia and 8 GB of memory (16 GB with Fusion).`,
      },
      {
        q: "How much VRAM does DaVinci Resolve need?",
        a: "At least 4 GB. For DaVinci Resolve Studio, Blackmagic asks for at least 12 GB for background rendering and at least 16 GB for the advanced AI tools.",
      },
      {
        q: "How much RAM does DaVinci Resolve need?",
        a: "On Windows, 16 GB, or 32 GB when using Fusion; Studio's background rendering needs at least 32 GB. On a Mac, 8 GB, or 16 GB with Fusion.",
      },
      {
        q: "Can DaVinci Resolve run on a laptop with integrated graphics?",
        a: "Blackmagic's Windows minimum allows an integrated or discrete GPU, as long as it has at least 4 GB of VRAM and supports OpenCL 1.2 or CUDA 12.8. The AI tools and background rendering in Studio need far more VRAM than integrated graphics usually have.",
      },
      {
        q: "Does DaVinci Resolve run on an Intel Mac?",
        a: "The readme for Resolve 21.2.1 lists Apple silicon based Macs only. Coreframe's Connect app runs on Mac, so you can run Resolve on a Windows cloud workstation from any Mac the app supports.",
      },
      {
        q: "Can I run DaVinci Resolve on a cloud workstation?",
        a: `Yes. You install Resolve yourself on a Coreframe workstation, the free edition or Studio with your own licence, and keep footage and project files on the N: drive between sessions.${ai ? ` The ${ai.name} has ${ai.vramGb} GB of VRAM, which meets Blackmagic's line for the AI tools.` : ""} It's billed per minute.`,
      },
    ];
  },
  related: [
    { href: "/video-animation-rendering", label: "Video and animation on Coreframe" },
    { href: "/blog/davinci-resolve-premiere-laptop-cloud-gpu", label: "DaVinci Resolve lagging on your laptop?" },
    { href: "/blog/premiere-pro-system-requirements", label: "Premiere Pro system requirements" },
    { href: "/blog/after-effects-system-requirements", label: "After Effects system requirements" },
    { href: "/pricing", label: "GPUs and pricing" },
  ],
};
