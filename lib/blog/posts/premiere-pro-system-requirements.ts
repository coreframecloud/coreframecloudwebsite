import { NODE } from "@/lib/node-spec";
import { BANDWIDTH_SENTENCE } from "@/lib/streaming-terms";
import type { BlogContext, BlogPost } from "../types";

const SLUG = "premiere-pro-system-requirements";

/**
 * Video segment batch (7 Dec 2026). DRAFT: the owner approves before it goes
 * live. Same format as d5-render-system-requirements-laptop.ts and
 * lumion-system-requirements.ts.
 *
 * Written for "premiere pro system requirements", "premiere pro laptop
 * requirements", "premiere pro 4k editing laptop" and "premiere pro ram".
 *
 * EVERY PREMIERE FIGURE IS QUOTED FROM ADOBE'S OWN PAGE, read 7 Dec 2026 in
 * a real browser (Adobe returns 403 to scripted fetchers):
 *   helpx.adobe.com/premiere/desktop/get-started/technical-requirements/adobe-premiere-pro-technical-requirements.html
 *   Page title "Adobe Premiere technical requirements" (Adobe now calls the
 *   app "Premiere"); "Last updated on Nov 10, 2026"; "Applicable for:
 *   Premiere version 27.0". "The minimum specifications are for editing HD
 *   video. The recommended specifications are for editing video in HD, 4K,
 *   or higher resolutions."
 *   Windows, minimum: Intel 6th Gen or newer, or AMD Ryzen 1000 Series or
 *     newer, AVX2 required; Windows 11 v24H2; 8 GB RAM; NVIDIA GPU Maxwell
 *     generation (2014) or newer with at least 4 GB of GPU memory, Intel or
 *     AMD GPU with at least 4 GB; 8 GB of available disk plus more during
 *     install, not on removable flash storage, additional high-speed drive
 *     for media; 1920 x 1080 display.
 *   Windows, recommended: Intel 11th Gen or newer with Quick Sync, or AMD
 *     Ryzen 3000 / Threadripper 3000 or newer; Windows 11 v25H2 or later;
 *     16 GB RAM for HD media, 32 GB or more for 4K and higher; 8 GB of GPU
 *     memory; fast internal SSD for app and cache plus high-speed drive for
 *     media; 1920 x 1080 or more, DisplayHDR 1000 for HDR; 10 Gigabit
 *     Ethernet for 4K shared network workflow.
 *   macOS, minimum: Apple silicon M1 (or A18 Pro, MacBook Neo); macOS 15
 *     Sequoia; 8 GB unified memory. Recommended: M1 Max, M1 Ultra, M2 Pro or
 *     newer; macOS 26 Tahoe and later; 16 GB unified memory.
 *   Internet connection, Adobe ID and licence agreement needed to activate
 *   and use the product.
 *   Windows on Arm lines are left out.
 *
 * NOTE: the older draft davinci-resolve-premiere-laptop-cloud-gpu.ts (29 Nov)
 * says "16 GB of RAM for HD media" as if a minimum; Adobe's minimum is 8 GB
 * and 16 GB is the HD recommendation. That post also says Premiere isn't
 * preinstalled; flagged to the owner.
 *
 * Coreframe facts as in after-effects-system-requirements.ts: Adobe apps are
 * claimed preinstalled on the RTX 5080 only, with the customer's own Adobe
 * account. No export-time claims: none measured.
 */
const CHECKED = "7 December 2026";
const PR_URL =
  "https://helpx.adobe.com/premiere/desktop/get-started/technical-requirements/adobe-premiere-pro-technical-requirements.html";

/** The RTX 5080 on the live rate card, or null. Adobe is only claimed for this card. */
function rtx5080(ctx: BlogContext) {
  return ctx.gpus.find((g) => /5080/.test(g.name)) ?? null;
}

export const premiereProSystemRequirements: BlogPost = {
  slug: SLUG,
  title: "Premiere Pro system requirements 2026: laptop and 4K editing",
  metaTitle: "Premiere Pro System Requirements 2026: Laptop & 4K",
  description:
    "Adobe's own Premiere Pro requirements for HD and 4K editing on Windows and Mac, how to check your laptop in a minute, and what to do if it falls short.",
  targetQueries: [
    "premiere pro system requirements",
    "premiere pro laptop requirements",
    "premiere pro 4k editing laptop",
    "premiere pro ram requirements",
    "premiere pro minimum requirements",
    "premiere pro 2026 system requirements",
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
    `Adobe's minimum for Premiere Pro on Windows is Windows 11 (version 24H2), an Intel 6th Gen or AMD Ryzen 1000 series processor or newer with AVX2, 8 GB of RAM and a graphics card with at least 4 GB of GPU memory, and Adobe says the minimum is for editing HD video. For 4K, Adobe recommends 32 GB of RAM or more, 8 GB of GPU memory, a newer processor (Intel 11th Gen with Quick Sync or AMD Ryzen 3000) and a fast internal SSD. On a Mac, Premiere needs Apple silicon and macOS 15 Sequoia, with 16 GB of unified memory recommended. If your laptop falls short, you can edit on a remote workstation and stream it to the laptop.`,
  body: (ctx) => {
    const g = rtx5080(ctx);
    return [
      { type: "h2", text: "Premiere Pro system requirements (Windows)" },
      {
        type: "p",
        text: `These are Adobe's own figures for Premiere 27.0, from [Adobe's Premiere technical requirements page](${PR_URL}), as we read them on ${CHECKED}. Adobe now calls the app Premiere; it's the same program. Adobe says the minimum column is for editing HD video, and the recommended column is for HD, 4K or higher.`,
      },
      {
        type: "table",
        head: ["Windows", "Minimum (HD editing)", "Recommended (HD, 4K and higher)"],
        rows: [
          ["Processor", "Intel 6th Gen or newer, or AMD Ryzen 1000 series or newer; AVX2 support required", "Intel 11th Gen or newer with Quick Sync, or AMD Ryzen 3000 / Threadripper 3000 series or newer"],
          ["Operating system", "Windows 11 version 24H2", "Windows 11 version 25H2 or later"],
          ["Memory (RAM)", "8 GB", "16 GB for HD media; 32 GB or more for 4K and higher"],
          ["GPU", "NVIDIA: Maxwell generation (2014) or newer with at least 4 GB of GPU memory. Intel or AMD: at least 4 GB of GPU memory", "8 GB of GPU memory"],
          ["Storage", "8 GB free for installation, plus more during installation; not on removable flash storage; a separate fast drive for media", "Fast internal SSD for the app and cache, plus a fast drive for media"],
          ["Display", "1920 x 1080", "1920 x 1080 or more; DisplayHDR 1000 for HDR work"],
          ["Network storage", "1 Gigabit Ethernet (HD only)", "10 Gigabit Ethernet for shared 4K work"],
        ],
      },
      {
        type: "note",
        text: "Adobe also says an internet connection, an Adobe ID and acceptance of the licence agreement are needed to activate and use Premiere.",
      },

      { type: "h2", text: "Premiere Pro system requirements (Mac)" },
      {
        type: "spec",
        label: `Premiere 27.0 on macOS, as published by Adobe (checked ${CHECKED})`,
        rows: [
          ["Processor (minimum)", "Apple silicon M1, or A18 Pro (MacBook Neo)"],
          ["Processor (recommended)", "Apple silicon M1 Max, M1 Ultra, M2 Pro or newer"],
          ["Operating system", "macOS 15 Sequoia minimum; macOS 26 Tahoe and later recommended"],
          ["Memory", "8 GB of unified memory minimum; 16 GB recommended"],
          ["Storage", "8 GB free for installation, plus more during installation; fast internal SSD recommended"],
          ["Display", "1920 x 1080 minimum; 1920 x 1080 or greater recommended"],
        ],
      },

      { type: "h2", text: "What a laptop needs for 4K editing in Premiere Pro" },
      {
        type: "p",
        text: "Adobe's minimum column is for HD only, so for 4K use the recommended column. Against Adobe's own figures, a 4K editing laptop needs:",
      },
      {
        type: "ul",
        items: [
          "32 GB of RAM or more.",
          "A graphics card with 8 GB of GPU memory.",
          "An Intel 11th Gen or newer processor with Quick Sync, or an AMD Ryzen 3000 series or newer.",
          "A fast internal SSD for Premiere and its cache, and a fast drive for the media.",
          "Windows 11 version 25H2 or later.",
          "On a Mac: an M1 Max, M1 Ultra, M2 Pro or newer, with 16 GB of unified memory.",
        ],
      },
      {
        type: "p",
        text: "Take a laptop with 16 GB of RAM and integrated graphics only. It meets Adobe's RAM recommendation for HD media, but it's short of the 4K line on RAM, and integrated graphics usually have little dedicated GPU memory to set against Adobe's 8 GB.",
      },

      { type: "h2", text: "How to check your own laptop" },
      {
        type: "ol",
        items: [
          "Press Ctrl+Shift+Esc to open Task Manager and go to Performance.",
          "Click Memory: the total at the top right is your RAM. Compare it with 16 GB (HD) and 32 GB (4K).",
          "Click each GPU entry and read Dedicated GPU memory. Compare it with Adobe's 4 GB minimum and 8 GB recommendation. Many laptops show two GPUs: an integrated chip and a dedicated card.",
          "Click CPU: the processor name is at the top. For 4K, Adobe recommends Intel 11th Gen or newer, or AMD Ryzen 3000 or newer.",
          "Press Windows+R, type winver and press Enter to see your Windows version. Adobe's minimum is Windows 11 24H2.",
        ],
      },
      {
        type: "p",
        text: "On a Mac, open the Apple menu and choose About This Mac to see the chip, memory and macOS version.",
      },

      { type: "h2", text: "When a laptop falls short" },
      {
        type: "p",
        text: "Before buying anything, try the settings that reduce the load on the laptop:",
      },
      {
        type: "ul",
        items: [
          "Edit with proxies, and switch back to the original media for the export.",
          "Lower the playback resolution in the Program monitor while you cut.",
          "Keep the media and the cache on a fast internal SSD, not an external hard drive.",
          "If the laptop has two GPUs, make sure Premiere uses the dedicated card in Windows' graphics settings.",
        ],
      },
      {
        type: "p",
        text: "If the laptop is below Adobe's minimum, or you edit 4K with effects and colour work, those settings won't close the gap. The choices are new hardware or a remote workstation.",
      },

      { type: "h2", text: "Editing in Premiere Pro on a Coreframe cloud workstation" },
      {
        type: "p",
        text: `A Coreframe workstation is a Windows desktop with a dedicated NVIDIA RTX GPU, streamed to your laptop through the Coreframe Connect app, which runs on Windows and Mac. Premiere runs on the remote machine; your laptop only shows the stream, so it stays usable while an export runs. On the ${NODE.gpu} workstations, Premiere Pro, After Effects and Media Encoder are preinstalled. You sign in with your own Adobe account; we don't supply Adobe licences.`,
      },
      {
        type: "p",
        text: `The ${NODE.gpu} has ${NODE.vram} of GPU memory and the workstation has ${NODE.ram} of RAM, both above Adobe's 4K recommendation of 8 GB of GPU memory and 32 GB of RAM. Footage and projects live on the N: drive, which persists between sessions. Footage travels over your own internet connection, so your upload speed decides how long it takes to get a shoot onto the drive. ${BANDWIDTH_SENTENCE}`,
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
        text: "The stream is compressed video of the remote desktop. It's fine for cutting and timing; download the export and make final colour calls on your own display.",
      },
    ];
  },
  faqs: (ctx) => {
    const g = rtx5080(ctx);
    return [
      {
        q: "What are the minimum system requirements for Premiere Pro?",
        a: `Per Adobe (read ${CHECKED}, Premiere 27.0): on Windows, Windows 11 24H2, an Intel 6th Gen or AMD Ryzen 1000 series processor or newer with AVX2, 8 GB of RAM, a GPU with at least 4 GB of GPU memory, 8 GB of free disk and a 1920 x 1080 display. Adobe says the minimum is for HD editing.`,
      },
      {
        q: "How much RAM does Premiere Pro need for 4K?",
        a: "Adobe recommends 32 GB or more for 4K and higher, and 16 GB for HD media. The minimum is 8 GB.",
      },
      {
        q: "What laptop do I need for 4K editing in Premiere Pro?",
        a: "Against Adobe's recommended specs: 32 GB of RAM or more, a GPU with 8 GB of GPU memory, an Intel 11th Gen (with Quick Sync) or AMD Ryzen 3000 series processor or newer, a fast internal SSD and Windows 11 25H2 or later. On a Mac, an M1 Max, M1 Ultra, M2 Pro or newer.",
      },
      {
        q: "What graphics card does Premiere Pro need?",
        a: "At least 4 GB of GPU memory, with 8 GB recommended. On Windows with NVIDIA, Adobe asks for the Maxwell generation (2014) or newer; Intel and AMD graphics need at least 4 GB of GPU memory.",
      },
      {
        q: "Is Premiere Pro the same as Premiere?",
        a: "Yes. Adobe's current help pages call the app Premiere; the requirements on this page are from Adobe's page for Premiere version 27.0.",
      },
      g
        ? {
            q: "Can I edit in Premiere Pro on a cloud workstation?",
            a: `Yes. On Coreframe's ${NODE.gpu} workstations, Premiere Pro, After Effects and Media Encoder come preinstalled in a one-time session, and you sign in with your own Adobe account. On a 200 GB My disk you install them once and they stay. It costs ${g.hourly} ${ctx.taxIncl}, billed per minute, and your footage stays on the N: drive between sessions.`,
          }
        : null,
    ];
  },
  related: [
    { href: "/software/after-effects-premiere-cloud-workstation", label: "After Effects and Premiere Pro on a cloud workstation" },
    { href: "/blog/after-effects-system-requirements", label: "After Effects system requirements" },
    { href: "/blog/after-effects-on-a-remote-gpu", label: "After Effects on a remote GPU" },
    { href: "/blog/davinci-resolve-system-requirements", label: "DaVinci Resolve system requirements" },
    { href: "/help/software-licences", label: "Sign out of licensed apps" },
    { href: "/pricing", label: "GPUs and pricing" },
  ],
};
