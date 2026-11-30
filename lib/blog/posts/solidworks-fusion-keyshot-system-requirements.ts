import { NODE } from "@/lib/node-spec";
import { BANDWIDTH_SENTENCE } from "@/lib/streaming-terms";
import type { BlogPost } from "../types";

const SLUG = "solidworks-fusion-keyshot-system-requirements";
const IMG = `/blog/${SLUG}`;

/**
 * Segment batch 1 (29 Nov 2026, plans/gpu-user-segments-20261129.md, segment
 * 7: product / mechanical design, plus engineering and design students).
 * DRAFT: the owner approves before it goes live.
 *
 * Written for "solidworks system requirements", "solidworks laptop
 * requirements for students", "fusion 360 system requirements" and "keyshot
 * gpu requirements".
 *
 * SOURCES, read 29 Nov 2026:
 *   solidworks.com/support/system-requirements: client products on Windows 11
 *     or Windows 10, 64-bit (Windows Server only for server products such as
 *     PDM and SNL Manager); x86_64 CPU; 16 GB RAM (32 GB recommended);
 *     "Certified cards and drivers"; SSD recommended; "SOLIDWORKS and
 *     eDrawings require a GPU for optimal performance in a virtualized
 *     environment".
 *   help.autodesk.com Fusion system requirements: Windows 11 23H2 (to 10 Nov
 *     2026) / 24H2 recommended; 8 GB RAM min, 32 GB+ rec; DX12 GPU, 8 GB+
 *     dedicated recommended for discrete GPUs; 8.5 GB install, 15 GB+ rec;
 *     internet 5/1 Mbps min, 25/5 rec.
 *   manuals.keyshot.com/kss2026/en-us/manual/Nvidia-Requirements.htm: NVIDIA
 *     RTX with at least 8 GB memory; driver 576.52 or newer.
 * OS on our side: NODE.os (Windows 11 or Windows Server by card). The RTX
 * 5080 runs Windows 11 (control plane availability.py OS_WINDOWS_11 for own
 * workstations, 29 Nov 2026) and is the card with the persistent disk.
 * SOLIDWORKS certification of our cards is NOT claimed: not checked card by
 * card. No licence-term claims beyond "your own licence".
 */
const CHECKED = "29 November 2026";

export const solidworksFusionKeyshotSystemRequirements: BlogPost = {
  slug: SLUG,
  title: "SolidWorks, Fusion and KeyShot system requirements, and when a cloud GPU workstation makes sense",
  metaTitle: "SolidWorks, Fusion & KeyShot System Requirements",
  description:
    "What SOLIDWORKS, Autodesk Fusion and KeyShot ask for in RAM, GPU and Windows, why a thin laptop falls short, and when students and small firms should rent instead.",
  targetQueries: [
    "solidworks system requirements",
    "solidworks laptop requirements for students",
    "fusion 360 system requirements",
    "keyshot gpu requirements",
    "can my laptop run solidworks",
    "solidworks cloud workstation",
  ],
  datePublished: "2026-12-07",
  draft: true,
  eyebrow: "Guide · Product design",
  hero: {
    src: `${IMG}/connect-pick-workstation.webp`,
    alt: "The Coreframe Connect app showing the wallet balance and an available RTX 5080 workstation with 16 GB VRAM, region India, and a Launch button.",
    width: 923,
    height: 597,
    caption:
      "Picking a workstation in the Connect app (recorded 30 Sep 2026; account name, balance and price blurred, current prices are on the pricing page). Your CAD software then runs on that machine, with your own licence.",
  },
  answer: () =>
    `SOLIDWORKS needs 64-bit Windows 10 or 11, 16 GB of RAM (32 GB recommended) and a graphics card and driver that SOLIDWORKS has certified. Autodesk Fusion needs Windows 11 and 8 GB of RAM, and recommends 32 GB and a GPU with 8 GB or more of dedicated memory. KeyShot's GPU mode needs an NVIDIA RTX card with at least 8 GB. So a thin laptop with integrated graphics is below what all three ask for, and a Mac can't run SOLIDWORKS directly. If yours falls short, you can run them on a cloud Windows workstation with your own licence and stream it to the laptop.`,
  body: (ctx) => {
    const base = ctx.gpuFor(16);
    const big = ctx.gpuFor(48);
    return [
      { type: "h2", text: "Your laptop can't run it: which GPU to use instead" },
      {
        type: "p",
        text: `If your laptop has integrated graphics, less than 16 GB of RAM, or is a Mac, it is below what SOLIDWORKS asks for. Every Coreframe card has at least the 8 GB of VRAM that Fusion recommends and KeyShot's GPU mode requires${base ? `, starting with the ${base.name} (${base.vramGb} GB VRAM, ${base.ramGb} GB RAM)` : ""}. ${big ? `For big assemblies in KeyShot GPU mode, where the whole scene has to fit in VRAM, a ${big.vramGb} GB card such as the ${big.name} has more room.` : ""}`,
      },
      {
        type: "p",
        text: "You bring your own licence and run the software on a rented Windows desktop, billed by the minute. The KeyShot setup is on [KeyShot on a cloud workstation](/software/keyshot-cloud-workstation), and each card's VRAM, RAM and price is on the [GPU pricing page](/pricing).",
      },

      { type: "h2", text: "SOLIDWORKS system requirements" },
      {
        type: "p",
        text: `From the [SOLIDWORKS system requirements page](https://www.solidworks.com/support/system-requirements), read ${CHECKED}. The figures are the same for SOLIDWORKS 2025, 2026 and 2027 on that page.`,
      },
      {
        type: "spec",
        label: `SOLIDWORKS, as published by Dassault Systèmes (checked ${CHECKED})`,
        rows: [
          ["Operating system", "Windows 11 or Windows 10, 64-bit (Windows Server is listed only for server products such as PDM)"],
          ["Processor", "x86_64 (Intel 64 or AMD64)"],
          ["Memory", "16 GB; 32 GB recommended"],
          ["Graphics", "Certified cards and drivers"],
          ["Drives", "SSD recommended"],
          ["Virtual machines", "\"SOLIDWORKS and eDrawings require a GPU for optimal performance in a virtualized environment\""],
        ],
      },
      {
        type: "p",
        text: "\"Certified cards and drivers\" means SOLIDWORKS tests specific graphics card and driver pairs and lists them on its [hardware certification page](https://www.solidworks.com/support/hardware-certification). Search your exact card there before you buy a laptop for SOLIDWORKS, or before you pick a cloud card for it.",
      },
      {
        type: "p",
        text: "On Macs: the client runs on Windows only. SOLIDWORKS lists Parallels Desktop among its supported virtual environments, but a cloud Windows workstation is another way round it, and it doesn't take memory from the Mac.",
      },

      { type: "h2", text: "Autodesk Fusion system requirements" },
      {
        type: "spec",
        label: `Autodesk Fusion on Windows, per Autodesk (checked ${CHECKED})`,
        rows: [
          ["Operating system", "Windows 11; 24H2 (build 26100 or newer) recommended"],
          ["Processor", "64-bit x86, Intel 8th-gen Core i3 or AMD Ryzen 3000 or newer; Core i7 / Ryzen 7 class recommended"],
          ["Memory", "8 GB minimum; 32 GB or more recommended"],
          ["Graphics", "DirectX 12 GPU; 8 GB or more of dedicated memory recommended for discrete GPUs"],
          ["Disk", "8.5 GB to install; 15 GB or more recommended with cached data"],
          ["Internet", "5 Mbps down / 1 Mbps up minimum; 25 down / 5 up recommended"],
        ],
      },
      {
        type: "p",
        text: "Source: [Autodesk's Fusion system requirements](https://help.autodesk.com/view/fusion360/ENU/?caas=caas%2Fsfdcarticles%2Fsfdcarticles%2FSystem-requirements-for-Autodesk-Fusion-360.html). Fusion's minimum is gentle, which is why it runs on many student laptops. The recommended column is where large assemblies, simulation set-up and rendering in Fusion sit.",
      },

      { type: "h2", text: "KeyShot GPU requirements" },
      {
        type: "p",
        text: `KeyShot renders on the CPU, or in GPU mode on NVIDIA RTX. Its [NVIDIA requirements page](https://manuals.keyshot.com/kss2026/en-us/manual/Nvidia-Requirements.htm) (read ${CHECKED}) asks for a card on the NVIDIA RTX platform with at least 8 GB of memory and driver 576.52 or newer; with an older driver, the GPU button is greyed out. In GPU mode the scene has to fit in the card's VRAM, so detailed assemblies and high-resolution textures are what push you to a bigger card.`,
      },

      { type: "h2", text: "When a cloud workstation makes sense" },
      { type: "h3", text: "Students" },
      {
        type: "p",
        text: "Engineering and design students often have a laptop chosen for everything else, and then a final-year project, a Formula Student or SAE car, or a product-design portfolio that needs SOLIDWORKS and KeyShot for a few weeks. Renting the hours for those weeks avoids buying a workstation laptop for one semester. Use the education licence your college provides, under its terms.",
      },
      { type: "h3", text: "Small firms and freelancers" },
      {
        type: "p",
        text: "A small design firm may have one strong desktop and a few laptops. A cloud workstation covers a new hire's first weeks, a launch with a stack of KeyShot shots, or a designer who needs to work from a client's office without carrying a heavy laptop.",
      },
      { type: "h3", text: "When it's the wrong answer" },
      {
        type: "p",
        text: "If you model in CAD for eight hours every day, a certified desktop of your own is usually the right tool. A cloud workstation is strongest for the peaks: rendering, big assemblies, deadlines and short projects.",
      },

      { type: "h2", text: "How it works with your own licence" },
      {
        type: "p",
        text: `A Coreframe workstation is a Windows desktop (${NODE.os}, depending on the card) with an NVIDIA RTX card, hosted in ${NODE.location} and streamed at up to ${NODE.stream}. SOLIDWORKS lists only desktop Windows for its client and Fusion lists Windows 11, so pick a card that runs Windows 11: at the time of writing, the RTX 5080 does. Ask us about the others before you install.`,
      },
      {
        type: "ul",
        items: [
          "Install the software from your own vendor account, as on a new PC, and activate your own licence. Coreframe doesn't supply CAD licences.",
          "Each session starts from a clean machine, so software you install is removed when it ends. On the RTX 5080, a persistent disk keeps your own Windows disk, with your CAD software installed, between sessions. Set it up in the Connect app under Disk.",
          "Keep part files, assemblies and drawings on your project drive (N:), which persists between sessions and which you can upload to and download from in the Files tab of the Connect app.",
          "Before you end a session, sign out of or release your licence so it is free for your own computer. Our [sign-out guide](/help/software-licences) covers the common apps; for SOLIDWORKS and KeyShot, follow the vendor's own steps for moving a licence.",
        ],
      },
      {
        type: "p",
        text: `${BANDWIDTH_SENTENCE} The stream is compressed video, which is fine for modelling and reviewing; download final renders and check them on your own screen.`,
      },
      {
        type: "p",
        text: "If that fits your work, you can [sign up and start a workstation](/signup) on coreframecloud.com.",
      },
    ];
  },
  faqs: (ctx) => {
    const base = ctx.gpuFor(16);
    return [
      {
        q: "What are the system requirements for SOLIDWORKS?",
        a: `Per SOLIDWORKS (read ${CHECKED}): 64-bit Windows 11 or 10, an x86_64 processor, 16 GB of RAM (32 GB recommended), a certified graphics card and driver, and an SSD recommended.`,
      },
      {
        q: "What laptop do I need for SOLIDWORKS as a student?",
        a: "A 64-bit Windows laptop with at least 16 GB of RAM (32 GB recommended) and a dedicated graphics card on SOLIDWORKS' certified list. Integrated graphics and Macs fall short. If your laptop doesn't meet that, a cloud Windows workstation with your college licence is an alternative.",
      },
      {
        q: "What are the Fusion 360 system requirements?",
        a: "Per Autodesk: Windows 11, a 64-bit x86 CPU, 8 GB of RAM (32 GB or more recommended), a DirectX 12 GPU (8 GB or more of dedicated memory recommended for discrete cards) and at least 8.5 GB of disk.",
      },
      {
        q: "What GPU does KeyShot need?",
        a: "For GPU mode, KeyShot asks for an NVIDIA RTX card with at least 8 GB of memory and driver 576.52 or newer. Without one, KeyShot renders on the CPU.",
      },
      {
        q: "Can I run SOLIDWORKS on a cloud workstation?",
        a: `Yes, on a Windows 11 card with your own licence. At the time of writing the RTX 5080 runs Windows 11${base ? `; every card has at least ${base.vramGb} GB of VRAM` : ""}. Check your card on SOLIDWORKS' hardware certification list, since its support is tied to certified cards and drivers.`,
      },
      {
        q: "Does Coreframe provide SOLIDWORKS or KeyShot licences?",
        a: "No. You bring your own licence or your college's education licence. Coreframe supplies the machine.",
      },
    ];
  },
  related: [
    { href: "/software/keyshot-cloud-workstation", label: "KeyShot on a cloud workstation" },
    { href: "/software/rhino-cloud-workstation", label: "Rhino on a cloud workstation" },
    { href: "/education", label: "Coreframe for education" },
    { href: "/help/software-licences", label: "Sign out of licensed apps" },
    { href: "/pricing", label: "GPUs and pricing" },
  ],
};
