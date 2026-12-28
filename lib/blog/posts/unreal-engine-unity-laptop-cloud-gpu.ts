import { NODE } from "@/lib/node-spec";
import { BANDWIDTH_SENTENCE } from "@/lib/streaming-terms";
import type { BlogPost } from "../types";

const SLUG = "unreal-engine-unity-laptop-cloud-gpu";
const IMG = `/blog/${SLUG}`;

/**
 * Segment batch 1 (29 Nov 2026, plans/gpu-user-segments-20261129.md, segment
 * 6: game developers, indie studios). Published 28 Dec 2026 (owner approved).
 *
 * Written for "can my laptop run unreal engine 5", "unreal engine 5 system
 * requirements", "gpu lightmass requirements" and "unity system requirements".
 *
 * SOURCES, read 29 Nov 2026:
 *   dev.epicgames.com/documentation/en-us/unreal-engine/hardware-and-software-
 *     specifications-for-unreal-engine (UE 5.9 docs): recommended Windows 11,
 *     quad-core 2.5 GHz+, 32 GB RAM, DX12 GPU, 8 GB+ VRAM; "a machine with at
 *     least 12 to 16 cores is a practical local-compile baseline".
 *   dev.epicgames.com/.../gpu-lightmass-global-illumination-in-unreal-engine:
 *     DX12 + hardware ray tracing GPU; scene must fit in GPU memory at the
 *     highest LOD; lightmaps held in RAM until the bake ends; remedy for running
 *     out is less detail or a GPU with more memory.
 *   docs.unity.com/.../system-requirements (Unity 6.6): Windows 10 21H1+ x64;
 *     DX10/11/12 or Vulkan GPU; 8 GB RAM minimum recommended; no VRAM figure.
 *   docs.unity.com/.../6000.5/.../progressive-lightmapper: GPU lightmapper
 *     needs OpenCL 1.2, 2 GB dedicated VRAM, SSE4.1 CPU; bake times can
 *     significantly increase if the scene needs more VRAM than the card has.
 * Unreal Engine 5.8 + Quixel Bridge preinstalled (lib/software-pages.ts).
 * CPU: RTX 5070 workstation 12 vCPU, RTX 5080 14 vCPU (owner, live fleet):
 * stated honestly against Epic's 12 to 16 core compile baseline. No bake or
 * compile times: none measured. No controller / gamepad claims: not verified.
 * First-hand: install sizes read off base image v10 (26 Dec 2026), read-only:
 * Unreal Engine 5.8 37 GB, Twinmotion 2026.1 8.5 GB.
 */
const CHECKED = "29 November 2026";

export const unrealEngineUnityLaptopCloudGpu: BlogPost = {
  slug: SLUG,
  title: "Can my laptop run Unreal Engine 5? Requirements, and a cloud GPU for bakes and builds",
  metaTitle: "Can My Laptop Run Unreal Engine 5? (and Unity)",
  description:
    "Epic recommends 32 GB of RAM and 8 GB of VRAM for Unreal Engine 5. What Unreal and Unity need, what light bakes and builds load, and when a cloud GPU helps.",
  targetQueries: [
    "can my laptop run unreal engine 5",
    "unreal engine 5 system requirements",
    "unreal engine laptop requirements",
    "gpu lightmass requirements",
    "unity system requirements",
    "unreal engine cloud gpu",
  ],
  datePublished: "2026-12-28",
  dateModified: "2026-12-28",
  draft: false,
  eyebrow: "Guide · Game development",
  hero: {
    src: `${IMG}/file-on-workstation.webp`,
    alt: "A remote Windows desktop with application icons including Twinmotion, and File Explorer open on the Coreframe Datalake (N:) drive.",
    width: 1546,
    height: 782,
    caption:
      "The desktop of a Coreframe workstation, streamed to a laptop. Unreal Engine is preinstalled; project files sit on the N: drive, which persists between sessions.",
  },
  answer: () =>
    `A laptop can run Unreal Engine 5 if it is close to Epic's recommended spec: Windows 11, a quad-core CPU at 2.5 GHz or faster, 32 GB of RAM and a DirectX 12 graphics card with 8 GB or more of VRAM. Below that, the editor may open, but Nanite, Lumen and big levels struggle, and GPU light bakes fail when the scene doesn't fit in VRAM. Unity asks for much less to open, but its GPU lightmapper slows sharply when a scene needs more VRAM than the card has. If your laptop falls short, you can run the editor on a cloud GPU workstation and stream it.`,
  body: (ctx) => {
    const base = ctx.gpuFor(8);
    const big = ctx.gpus.length > 1 ? ctx.gpus[ctx.gpus.length - 1] : null;
    return [
      { type: "h2", text: "Your laptop can't run it: which GPU to use instead" },
      {
        type: "p",
        text: `If your laptop has less than 8 GB of VRAM or less than 32 GB of RAM, it is below what Epic recommends. Every Coreframe card is above Epic's 8 GB line${base ? `, starting with the ${base.name} (${base.vramGb} GB VRAM, ${base.ramGb} GB RAM)` : ""}. ${big && base && big.vramGb > base.vramGb ? `For large open worlds, GPU Lightmass bakes of big levels, or heavy virtual production scenes, the ${big.name} (${big.vramGb} GB VRAM) lets more of the scene fit on the GPU.` : ""}`,
      },
      {
        type: "p",
        text: "Unreal Engine 5.8 with Quixel Bridge and MetaHuman Creator (its Core Data included) is already installed, so there's no engine download before you start. How it's set up is on [Unreal Engine on a cloud workstation](/software/unreal-engine-cloud-workstation); each card's VRAM, RAM and price is on the [GPU pricing page](/pricing).",
      },

      { type: "h2", text: "What we measured on our own workstation image" },
      {
        type: "p",
        text: "On 26 December 2026 we read the install sizes off our own workstation image (base image v10), without changing anything on it. Unreal Engine 5.8 takes 37 GB on disk, and it is preinstalled, so that download is already done when your session starts. Twinmotion 2026.1, also preinstalled, takes 8.5 GB.",
      },
      {
        type: "p",
        text: "That 37 GB is the engine alone, before your project, its derived data cache or any Marketplace and Fab content. If your laptop's SSD is already tight, the engine install is often the first thing that doesn't fit.",
      },

      { type: "h2", text: "Unreal Engine 5 system requirements" },
      {
        type: "p",
        text: `These are Epic's recommended figures for Windows, from its [hardware and software specifications page](https://dev.epicgames.com/documentation/en-us/unreal-engine/hardware-and-software-specifications-for-unreal-engine) (UE 5.9 documentation, read ${CHECKED}).`,
      },
      {
        type: "spec",
        label: `Unreal Engine, recommended hardware for Windows, per Epic (checked ${CHECKED})`,
        rows: [
          ["Operating system", "Windows 11"],
          ["Processor", "Quad-core Intel or AMD, 2.5 GHz or faster"],
          ["Memory", "32 GB RAM"],
          ["Graphics card", "DirectX 12 compatible, with current drivers"],
          ["Video memory", "8 GB or more"],
          ["Compiling code locally", "12 to 16 cores is a practical baseline, in Epic's words"],
        ],
      },
      {
        type: "p",
        text: "Treat these as the line for comfortable work, not the line for opening the editor. A gaming laptop with 8 GB of VRAM and 16 GB of RAM will open a sample project; a large level with Nanite geometry, Lumen and high-resolution textures will run short of memory long before it runs short of CPU.",
      },

      { type: "h2", text: "Unity system requirements" },
      {
        type: "p",
        text: `Unity's [system requirements page](https://docs.unity.com/en-us/engine/current/manual/get-started/install-and-upgrade/getting-started-installing-unity/system-requirements) (Unity 6.6, read ${CHECKED}) asks for much less to run the editor: Windows 10 version 21H1 or newer (64-bit), a CPU with SSE2, a GPU that supports DirectX 10, 11 or 12 or Vulkan, and 8 GB of RAM as a recommended minimum. Unity adds that larger or more complex projects need more RAM. It gives no VRAM figure.`,
      },
      {
        type: "p",
        text: "That's why many Unity projects run on a modest laptop until it's time to bake lighting.",
      },

      { type: "h2", text: "The jobs that need the big GPU" },
      { type: "h3", text: "Light bakes" },
      {
        type: "p",
        text: "In Unreal, [GPU Lightmass](https://dev.epicgames.com/documentation/en-us/unreal-engine/gpu-lightmass-global-illumination-in-unreal-engine) needs DirectX 12 and a card with hardware ray tracing. Epic's page says the scene must fit in GPU memory at its highest-quality level of detail, and that the generated lightmaps are held in system RAM until the bake finishes. When you run out, Epic's answer is to cut geometry or texture detail, or use a GPU with more memory.",
      },
      {
        type: "p",
        text: "Unity's [Progressive GPU Lightmapper](https://docs.unity.com/en-us/engine/6000.5/manual/lighting-overview/direct-and-indirect-lighting/lightmapping/baking-before-runtime/configure/progressive-lightmapper) needs OpenCL 1.2 and at least 2 GB of dedicated VRAM, and Unity warns that if the scene needs more VRAM than the card has, bake times can increase significantly. On a laptop, that's the bake that runs all night.",
      },
      { type: "h3", text: "Shader compiles" },
      {
        type: "p",
        text: "Shader compiling runs on the CPU, not the GPU. More cores help, and Epic's documentation suggests 12 to 16 cores for local compiles. A cloud workstation helps here mainly because the compile runs on the remote machine while your laptop stays usable. The RTX 5070 workstation has 12 vCPU and the RTX 5080 workstation has 14 vCPU, both with 48 GB of RAM, so the 5080 is the better pick when compiles are the bottleneck.",
      },
      { type: "h3", text: "Packaging builds" },
      {
        type: "p",
        text: "Cooking and packaging a build loads CPU, RAM and disk for a long stretch. Running it on a workstation means your own machine is free for other work, and the packaged build can go straight to your project drive (N:) for you to download.",
      },

      { type: "h2", text: "Working on a cloud GPU workstation" },
      {
        type: "p",
        text: `A Coreframe workstation is a Windows desktop with an NVIDIA RTX card, hosted in ${NODE.location} and streamed to your laptop at up to ${NODE.stream}. You sign in to the Epic Games Launcher with your own account; Epic's licence terms apply to your project exactly as on your own PC. Unity isn't preinstalled: install Unity Hub and the editor version your project uses, and sign in with your own Unity account.`,
      },
      { type: "h3", text: "Where to keep the project" },
      {
        type: "ul",
        items: [
          "Use version control (Git, Perforce or Unity Version Control) as you would on any second machine. Pulling the project onto the workstation at the start of a session runs on the data centre's connection, not your home internet.",
          "Each session starts from a clean machine, so anything on C:, including Unity's Library folder and Unreal's derived data cache, is rebuilt next time. Keep source assets and finished builds on N:, which persists.",
          "A persistent disk, on either card, keeps your own Windows disk between sessions, with Unity, your editor versions, caches and projects still in place. Set it up in the Connect app under Disk.",
        ],
      },
      {
        type: "p",
        text: "For a large project, work from a copy on the local disk during the session rather than opening it straight off the network drive; local disk access is faster for the thousands of small files an engine project holds.",
      },
      { type: "h3", text: "What the stream means for playtesting" },
      {
        type: "p",
        text: `You see the editor as a compressed video stream. It's fine for building levels, lighting and testing logic. For judging how a game feels at its target frame rate, playtest the packaged build on your own target hardware. ${BANDWIDTH_SENTENCE}`,
      },

      { type: "h2", text: "Who this suits" },
      {
        type: "p",
        text: "Indie developers and small studios who have one strong machine, or none, and need more GPU for a few days: the week of the lighting pass, a big bake before a milestone, a student project that has outgrown a laptop, or a second machine for a contractor without buying one. You pay for the minutes the workstation runs, so it fits best when the heavy days come and go. To weigh it against buying, see [renting a workstation vs buying one](/d5-render-vs-local-gpu).",
      },
      {
        type: "p",
        text: "If that's you, you can [sign up and start a workstation](/signup) on coreframecloud.com.",
      },
    ];
  },
  faqs: (ctx) => {
    const base = ctx.gpuFor(8);
    return [
      {
        q: "Can my laptop run Unreal Engine 5?",
        a: "Check it against Epic's recommended spec: Windows 11, a quad-core CPU at 2.5 GHz or faster, 32 GB of RAM and a DirectX 12 GPU with 8 GB or more of VRAM. Below that, small projects may open, but Nanite, Lumen and GPU light bakes on real levels will struggle.",
      },
      {
        q: "How much VRAM does Unreal Engine 5 need?",
        a: "Epic recommends 8 GB or more. For GPU Lightmass, the whole scene must fit in GPU memory at its highest level of detail, so large levels need considerably more.",
      },
      {
        q: "What are Unity's minimum system requirements?",
        a: "Per Unity's docs for Unity 6.6: Windows 10 21H1 or newer (64-bit), a DirectX 10, 11, 12 or Vulkan GPU, and 8 GB of RAM recommended as a minimum. The GPU lightmapper also needs OpenCL 1.2 and at least 2 GB of dedicated VRAM.",
      },
      {
        q: "Is Unreal Engine preinstalled on Coreframe?",
        a: "Yes. Unreal Engine 5.8 with Quixel Bridge is part of the standard image; on our own image it takes 37 GB on disk. Twinmotion 2026.1 is preinstalled too. You sign in with your own Epic account. Unity you install yourself.",
      },
      base
        ? {
            q: "Which Coreframe GPU should I use for Unreal Engine?",
            a: `Every card is above Epic's 8 GB VRAM recommendation, from the ${base.name} (${base.vramGb} GB) up. Pick the larger card when big levels or GPU Lightmass bakes don't fit in VRAM, or when shader compiles need more CPU.`,
          }
        : null,
      {
        q: "Can I use it from a Mac?",
        a: "Yes. The Coreframe Cloud Connect app runs on Windows and Mac, and Unreal or Unity runs on the Windows workstation it opens.",
      },
    ];
  },
  related: [
    { href: "/software/unreal-engine-cloud-workstation", label: "Unreal Engine on a cloud workstation" },
    { href: "/software/metahuman-creator-cloud-workstation", label: "MetaHuman Creator on a cloud workstation" },
    { href: "/software/twinmotion-cloud-workstation", label: "Twinmotion on a cloud workstation" },
    { href: "/software/blender-cloud-workstation", label: "Blender on a cloud workstation" },
    { href: "/how-to-use", label: "How a session works" },
    { href: "/pricing", label: "GPUs and pricing" },
  ],
};
