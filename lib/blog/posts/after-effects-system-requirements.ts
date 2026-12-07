import { NODE } from "@/lib/node-spec";
import { BANDWIDTH_SENTENCE } from "@/lib/streaming-terms";
import type { BlogContext, BlogPost } from "../types";

const SLUG = "after-effects-system-requirements";

/**
 * Video segment batch (7 Dec 2026). DRAFT: the owner approves before it goes
 * live. Same format as d5-render-system-requirements-laptop.ts and
 * lumion-system-requirements.ts.
 *
 * Written for "after effects system requirements", "after effects laptop
 * requirements", "after effects gpu requirements" and "after effects ram".
 *
 * EVERY AFTER EFFECTS FIGURE IS QUOTED FROM ADOBE'S OWN PAGE, read 7 Dec 2026
 * in a real browser (Adobe returns 403 to scripted fetchers):
 *   helpx.adobe.com/after-effects/desktop/get-started/technical-requirements/system-requirements.html
 *   (redirected from helpx.adobe.com/after-effects/system-requirements.html)
 *   "Last updated on Nov 10, 2026"; "Applicable for: After Effects version
 *   27.0 (November 2026)".
 *   Windows, minimum: Intel 6th Gen or newer, or AMD Ryzen 1000 Series or
 *     newer, AVX2 required; 16 GB RAM; Windows 11 v24H2; NVIDIA GPU Maxwell
 *     generation (2014) or newer with at least 4 GB of GPU memory, Intel or
 *     AMD GPU with at least 4 GB of GPU memory; 8 GB of available disk for
 *     installation plus more during install, not on removable flash storage,
 *     additional high-speed drive for media; 1440 x 900 display.
 *   Windows, recommended: Intel 11th Gen or newer with Quick Sync, or AMD
 *     Ryzen 3000 / Threadripper 3000 or newer; 16 GB RAM for HD media, 32 GB
 *     or more for 4K and higher; Windows 11 v25H2 or later; 8 GB of GPU
 *     memory; fast internal SSD for app and cache plus high-speed drive(s)
 *     for media; 1920 x 1080 or greater, DisplayHDR 1000 for HDR.
 *   macOS, minimum: Apple silicon M1; macOS 15 Sequoia; 16 GB unified
 *     memory. Recommended: M1 Max, M1 Ultra, M2 Pro or newer; macOS 26
 *     Tahoe and later; 16 GB unified memory; 1920 x 1080 or greater.
 *   Both: internet connection, Adobe ID and licence agreement needed to
 *     activate and use the product.
 *   Windows on Arm lines are left out (not our audience's question).
 *
 * LEFT OUT, because Adobe's page doesn't say it: a total install size beyond
 * "8 GB plus additional free space", a list of named graphics cards, any
 * render or preview speed.
 *
 * Coreframe facts (brief, 7 Dec 2026): on the RTX 5080 workstations After
 * Effects, Premiere Pro and Media Encoder are preinstalled and the customer
 * signs in with their own Adobe account (we never supply the licence). NOT
 * claimed for any other card. Files persist on the N: drive; billed per
 * minute. The 5080's price comes from the live rate card (ctx.gpus); the
 * sentence is dropped if the card is not on it.
 * Owner 7 Dec: preinstalled on the 250 GB RTX 5080 image (one-time sessions);
 * the 200 GB My disk image has no Adobe.
 */
const CHECKED = "7 December 2026";
const AE_URL =
  "https://helpx.adobe.com/after-effects/desktop/get-started/technical-requirements/system-requirements.html";

/** The RTX 5080 on the live rate card, or null. Adobe is only claimed for this card. */
function rtx5080(ctx: BlogContext) {
  return ctx.gpus.find((g) => /5080/.test(g.name)) ?? null;
}

export const afterEffectsSystemRequirements: BlogPost = {
  slug: SLUG,
  title: "After Effects system requirements 2026: laptop, GPU and RAM",
  metaTitle: "After Effects System Requirements 2026: GPU & RAM",
  description:
    "Adobe's own After Effects requirements for Windows and Mac, minimum and recommended, how to check your laptop in a minute, and what to do if it falls short.",
  targetQueries: [
    "after effects system requirements",
    "after effects laptop requirements",
    "after effects gpu requirements",
    "after effects ram",
    "after effects minimum requirements",
    "after effects 2026 system requirements",
  ],
  datePublished: "2026-12-07",
  draft: true,
  eyebrow: "Guide · Hardware",
  hero: {
    src: "/home/connect-1312-05-files.webp",
    alt: "The Files page in Coreframe Connect: personal files available on the workstation as the project drive, with upload and download buttons for project files and renders.",
    width: 2048,
    height: 1152,
    caption: "The project drive in the Connect app. Footage and project files go up here before a session; finished renders come back down the same way.",
  },
  answer: () =>
    `Adobe's minimum for After Effects on Windows is Windows 11 (version 24H2), an Intel 6th Gen or AMD Ryzen 1000 series processor or newer with AVX2, 16 GB of RAM and a graphics card with at least 4 GB of GPU memory. Adobe recommends 32 GB of RAM or more for 4K work, 8 GB of GPU memory and a fast internal SSD. On a Mac it needs Apple silicon (M1 or newer), macOS 15 Sequoia and 16 GB of unified memory. A laptop can run After Effects if it meets these lines; if it doesn't, you can run After Effects on a remote workstation and stream it to the laptop instead.`,
  body: (ctx) => {
    const g = rtx5080(ctx);
    return [
      { type: "h2", text: "After Effects system requirements (Windows)" },
      {
        type: "p",
        text: `These are Adobe's own figures for After Effects 27.0 (November 2026), from [Adobe's After Effects system requirements page](${AE_URL}), as we read them on ${CHECKED}. Adobe updates the page with each major version, so check it before you buy hardware.`,
      },
      {
        type: "table",
        head: ["Windows", "Minimum", "Recommended"],
        rows: [
          ["Processor", "Intel 6th Gen or newer, or AMD Ryzen 1000 series or newer; AVX2 support required", "Intel 11th Gen or newer with Quick Sync, or AMD Ryzen 3000 / Threadripper 3000 series or newer"],
          ["Operating system", "Windows 11 version 24H2", "Windows 11 version 25H2 or later"],
          ["Memory (RAM)", "16 GB", "16 GB for HD media; 32 GB or more for 4K and higher"],
          ["GPU", "NVIDIA: Maxwell generation (2014) or newer with at least 4 GB of GPU memory. Intel or AMD: at least 4 GB of GPU memory", "8 GB of GPU memory"],
          ["Storage", "8 GB free for installation, plus more during installation; not on removable flash storage; a separate fast drive for media", "Fast internal SSD for the app and cache, plus fast drive(s) for media"],
          ["Display", "1440 x 900", "1920 x 1080 or greater; DisplayHDR 1000 for HDR work"],
        ],
      },
      {
        type: "note",
        text: "Adobe also says an internet connection, an Adobe ID and acceptance of the licence agreement are needed to activate and use After Effects. Adobe publishes a separate GPU and GPU driver requirements page in its After Effects help, which is worth reading if you use the Advanced 3D renderer.",
      },

      { type: "h2", text: "After Effects system requirements (Mac)" },
      {
        type: "spec",
        label: `After Effects 27.0 on macOS, as published by Adobe (checked ${CHECKED})`,
        rows: [
          ["Processor (minimum)", "Apple silicon M1"],
          ["Processor (recommended)", "Apple silicon M1 Max, M1 Ultra, M2 Pro or newer"],
          ["Operating system", "macOS 15 Sequoia minimum; macOS 26 Tahoe and later recommended"],
          ["Memory", "16 GB of unified memory"],
          ["Storage", "8 GB free for installation, plus more during installation; fast internal SSD recommended"],
          ["Display", "1440 x 900 minimum; 1920 x 1080 or greater recommended"],
        ],
      },
      {
        type: "p",
        text: "On a Mac the processor and the graphics share one pool of unified memory, so the 16 GB line covers both. Intel-based Macs are not in Adobe's current table.",
      },

      { type: "h2", text: "How much RAM does After Effects need?" },
      {
        type: "p",
        text: "Adobe's minimum is 16 GB. For 4K and higher, Adobe recommends 32 GB or more. RAM matters more in After Effects than in most programs because previews are held in memory: the more RAM, the longer the stretch of a composition you can play back in real time before After Effects has to render it again.",
      },

      { type: "h2", text: "What GPU does After Effects need?" },
      {
        type: "p",
        text: "At least 4 GB of GPU memory, and 8 GB is Adobe's recommendation. On Windows with NVIDIA, the card must be from the Maxwell generation (2014) or newer; Intel and AMD graphics need at least 4 GB of GPU memory. Adobe doesn't publish a list of named cards on its requirements page, so check your card's memory rather than its model name.",
      },

      { type: "h2", text: "How to check your own laptop" },
      {
        type: "p",
        text: "On Windows, this takes about a minute:",
      },
      {
        type: "ol",
        items: [
          "Press Ctrl+Shift+Esc to open Task Manager and go to Performance.",
          "Click Memory: the total at the top right is your RAM. Compare it with 16 GB (minimum) and 32 GB (for 4K).",
          "Click each GPU entry. Dedicated GPU memory is the figure to compare with Adobe's 4 GB minimum and 8 GB recommendation. Many laptops show two GPUs: an integrated chip and a dedicated card.",
          "Click CPU: the processor name is at the top. Compare its generation with Adobe's Intel 6th Gen or AMD Ryzen 1000 minimum.",
          "Press Windows+R, type winver and press Enter to see your Windows version. Adobe's minimum is Windows 11 24H2.",
        ],
      },
      {
        type: "p",
        text: "On a Mac, open the Apple menu and choose About This Mac. It shows the chip (M1 or later is needed), the memory and the macOS version.",
      },

      { type: "h2", text: "When a laptop falls short" },
      {
        type: "p",
        text: "The usual gaps on a laptop are RAM and GPU memory. A thin laptop with 8 GB of RAM is below Adobe's 16 GB minimum, and one with 16 GB meets the minimum but not the 32 GB Adobe recommends for 4K. Laptops with only integrated graphics often have little or no dedicated GPU memory, which leaves the Advanced 3D renderer and GPU-accelerated effects with little to work with.",
      },
      {
        type: "p",
        text: "If you're only slightly short, lower the preview resolution, use proxies for heavy footage, and close other programs while you preview. If the laptop is below the minimum, or you work in 4K, settings won't close the gap: the choice is new hardware or a remote workstation.",
      },

      { type: "h2", text: "Running After Effects on a Coreframe cloud workstation" },
      {
        type: "p",
        text: `A Coreframe workstation is a Windows desktop with a dedicated NVIDIA RTX GPU, streamed to your laptop through the Coreframe Connect app, which runs on Windows and Mac. After Effects runs on the remote machine; your laptop only shows the stream. On the ${NODE.gpu} workstations, After Effects, Premiere Pro and Media Encoder are preinstalled. You sign in with your own Adobe account; we don't supply Adobe licences.`,
      },
      {
        type: "p",
        text: `The ${NODE.gpu} has ${NODE.vram} of GPU memory and the workstation has ${NODE.ram} of RAM, both above the 8 GB of GPU memory and 32 GB of RAM Adobe recommends for 4K work. Your project files and footage live on the N: drive, which persists between sessions, so they're there when you come back. ${BANDWIDTH_SENTENCE}`,
      },
      g
        ? {
            type: "p",
            text: `The ${g.name} costs ${g.hourly} ${ctx.taxIncl}. ${ctx.billing} The setup is described on [After Effects and Premiere Pro on a cloud workstation](/software/after-effects-premiere-cloud-workstation).`,
          }
        : {
            type: "p",
            text: `${ctx.billing} The setup is described on [After Effects and Premiere Pro on a cloud workstation](/software/after-effects-premiere-cloud-workstation), and current rates are on the [pricing page](/pricing).`,
          },
      {
        type: "p",
        text: "What works well, and what needs planning (uploading footage, judging final colour), is covered in [After Effects on a remote GPU](/blog/after-effects-on-a-remote-gpu).",
      },
    ];
  },
  faqs: (ctx) => {
    const g = rtx5080(ctx);
    return [
      {
        q: "What are the minimum system requirements for After Effects?",
        a: `Per Adobe (read ${CHECKED}, After Effects 27.0): on Windows, Windows 11 24H2, an Intel 6th Gen or AMD Ryzen 1000 series processor or newer with AVX2, 16 GB of RAM, a GPU with at least 4 GB of GPU memory, 8 GB of free disk for installation and a 1440 x 900 display. On a Mac, Apple silicon M1, macOS 15 Sequoia and 16 GB of unified memory.`,
      },
      {
        q: "How much RAM do I need for After Effects?",
        a: "Adobe's minimum is 16 GB. It recommends 32 GB or more for 4K and higher resolutions.",
      },
      {
        q: "What graphics card do I need for After Effects?",
        a: "One with at least 4 GB of GPU memory; Adobe recommends 8 GB. On Windows with NVIDIA, Adobe asks for the Maxwell generation (2014) or newer. Intel and AMD graphics need at least 4 GB of GPU memory.",
      },
      {
        q: "Can I run After Effects on a laptop?",
        a: "Yes, if the laptop meets Adobe's lines: 16 GB of RAM, a GPU with at least 4 GB of GPU memory and Windows 11 24H2, or an Apple silicon Mac with 16 GB of unified memory. For 4K work Adobe recommends 32 GB of RAM and 8 GB of GPU memory, which many laptops don't have.",
      },
      {
        q: "Does After Effects run on an Intel Mac?",
        a: "Adobe's current requirements for After Effects 27.0 list Apple silicon (M1 or newer) only. Coreframe's Connect app runs on Mac, so you can run After Effects on a Windows cloud workstation from any Mac the app supports.",
      },
      g
        ? {
            q: "Can I use After Effects on a cloud workstation?",
            a: `Yes. On Coreframe's ${NODE.gpu} workstations, After Effects, Premiere Pro and Media Encoder come preinstalled in a one-time session, and you sign in with your own Adobe account. On a 200 GB My disk you install them once and they stay. It costs ${g.hourly} ${ctx.taxIncl}, billed per minute, and your files stay on the N: drive between sessions.`,
          }
        : null,
    ];
  },
  related: [
    { href: "/software/after-effects-premiere-cloud-workstation", label: "After Effects and Premiere Pro on a cloud workstation" },
    { href: "/blog/after-effects-on-a-remote-gpu", label: "After Effects on a remote GPU" },
    { href: "/blog/premiere-pro-system-requirements", label: "Premiere Pro system requirements" },
    { href: "/blog/davinci-resolve-system-requirements", label: "DaVinci Resolve system requirements" },
    { href: "/help/software-licences", label: "Sign out of licensed apps" },
    { href: "/pricing", label: "GPUs and pricing" },
  ],
};
