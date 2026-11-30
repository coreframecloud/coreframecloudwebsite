import { NODE } from "@/lib/node-spec";
import { BANDWIDTH_SENTENCE } from "@/lib/streaming-terms";
import type { BlogPost } from "../types";

const SLUG = "run-comfyui-flux-without-a-powerful-pc";
const IMG = `/blog/${SLUG}`;

/**
 * Segment batch 1 (29 Nov 2026, plans/gpu-user-segments-20261129.md, segment
 * 10: generative AI creators). DRAFT: the owner approves before it goes live.
 *
 * Written for "run comfyui without gpu", "comfyui vram requirements", "how much
 * vram for flux" and "comfyui cloud gpu" (Google suggestions and the ComfyUI
 * cloud results read 29 Nov 2026).
 *
 * EVERY VRAM / REQUIREMENT FIGURE IS QUOTED FROM A NAMED SOURCE, read 29 Nov 2026:
 *   docs.comfy.org/installation/system_requirements ... Windows 10+; NVIDIA via
 *       PyTorch CUDA; Windows portable = NVIDIA or CPU only, embedded Python;
 *       "--cpu" is slower. The page states NO VRAM or disk figure.
 *   blog.comfy.org/p/flux2-state-of-the-art-visual-intelligence (25 Nov 2025)
 *       ... "24GB+ strongly recommended for high-res"; FP8 cuts VRAM by 40%.
 *   blogs.nvidia.com/blog/rtx-ai-garage-flux-2-comfyui (25 Nov 2025) ... FLUX.2
 *       is 32B parameters, 90 GB VRAM to load completely, 64 GB in lowVRAM mode;
 *       FP8 -40 %; weight streaming offloads to system RAM with a speed cost.
 *   docs.comfy.org/tutorials/video/wan/wan2_2 ... Wan2.2 5B "should fit well on
 *       8GB vram with the ComfyUI native offloading".
 * Community VRAM tables (dev.to, vendor blogs) are NOT used. No speed or
 * images-per-minute claims: none measured. Persistent disk = RTX 5080 only
 * (components/account/persistent-disk-tip.tsx). No Linux, SSH or container.
 * Don't call these images "renders".
 */
const CHECKED = "29 November 2026";

export const runComfyuiFluxWithoutAPowerfulPc: BlogPost = {
  slug: SLUG,
  title: "How to run ComfyUI and Flux without a powerful PC, and how much VRAM you need",
  metaTitle: "Run ComfyUI and Flux Without a Powerful PC",
  description:
    "ComfyUI wants an NVIDIA GPU and Flux wants a lot of VRAM. What the ComfyUI and Flux sources say you need, and how to run it on a cloud Windows GPU instead.",
  targetQueries: [
    "run comfyui without gpu",
    "comfyui vram requirements",
    "how much vram for flux",
    "comfyui cloud gpu",
    "flux 2 vram requirements",
    "comfyui on laptop without nvidia",
  ],
  datePublished: "2026-11-30",
  draft: false,
  eyebrow: "Guide · Generative AI",
  hero: {
    src: `${IMG}/connect-pick-workstation.webp`,
    alt: "The Coreframe Connect app showing the wallet balance and an available RTX 5080 workstation with 16 GB VRAM, region India, and a Launch button.",
    width: 923,
    height: 597,
    caption:
      "Picking a workstation in the Connect app (recorded 30 Sep 2026; account name, balance and price blurred, current prices are on the pricing page). ComfyUI then runs on that machine's GPU, not on your laptop.",
  },
  answer: () =>
    `ComfyUI runs best on an NVIDIA graphics card, and how much video memory (VRAM) you need depends on the model, not on ComfyUI itself. ComfyUI's own docs give no VRAM minimum. For models, the published figures range from about 8 GB for the Wan2.2 5B video model with offloading, to 24 GB or more for FLUX.2 at high resolution, to 90 GB to load FLUX.2 in full. If your PC has no NVIDIA card or too little VRAM, you can run ComfyUI on a cloud Windows workstation with a large GPU and use it from your laptop through a stream.`,
  body: (ctx) => {
    const roomy = ctx.gpuFor(24);
    const full = ctx.gpuFor(90);
    const small = ctx.gpuFor(16);
    return [
      { type: "h2", text: "Your PC can't run it: which GPU to use instead" },
      {
        type: "p",
        text: `If your laptop has no NVIDIA card, or one with 8 GB of VRAM or less, rent the GPU instead of buying one. Pick the card by the model you want to run:`,
      },
      {
        type: "ul",
        items: [
          `Lighter image models, FP8 versions and video models that offload: a 16 GB card${small ? `, such as the ${small.name}` : ""}.`,
          `FLUX.2 at high resolution: 24 GB or more${roomy ? `, which means the ${roomy.name} (${roomy.vramGb} GB)` : ""}.`,
          `FLUX.2 loaded in full, with no offloading: about 90 GB${full ? `, which only the ${full.name} (${full.vramGb} GB) has` : ""}.`,
        ],
      },
      {
        type: "p",
        text: "Every card is a Windows desktop you open from your laptop in about two minutes, billed by the minute. The cards and what each one costs in your currency are on the [GPU pricing page](/pricing); how renting works is on [GPU workstation rental](/software/gpu-workstation-rental-india). The rest of this guide explains where those VRAM figures come from and how to set ComfyUI up on a rented card.",
      },
      { type: "h2", text: "What ComfyUI needs to run" },
      {
        type: "p",
        text: `ComfyUI's [system requirements page](https://docs.comfy.org/installation/system_requirements) (read ${CHECKED}) lists Windows 10 or later, macOS on Apple silicon, and Linux. On Windows, the portable build supports NVIDIA GPUs or CPU-only, and comes with its own Python, so there's nothing else to set up. AMD and Intel cards are supported through other install routes.`,
      },
      {
        type: "p",
        text: "ComfyUI can also run on the CPU with the --cpu option, and its docs say plainly that this is slower. In practice CPU mode is for checking that a workflow loads, not for real work.",
      },
      {
        type: "p",
        text: "What the page doesn't give is a VRAM figure. That's because ComfyUI is the tool, and the VRAM is taken by whatever model you load into it.",
      },

      { type: "h2", text: "How much VRAM does each model need?" },
      {
        type: "p",
        text: "These are the figures published by the model makers, ComfyUI or NVIDIA. Community tables online give lots of other numbers; we've left those out because they weren't measured the same way.",
      },
      {
        type: "table",
        head: ["Model and setup", "VRAM, as published", "Source"],
        rows: [
          ["Wan2.2 5B (video), with ComfyUI's offloading", "Should fit well on 8 GB", "[ComfyUI Wan2.2 tutorial](https://docs.comfy.org/tutorials/video/wan/wan2_2)"],
          ["FLUX.2 [dev] at high resolution", "24 GB or more strongly recommended", "[ComfyUI blog, 25 Nov 2025](https://blog.comfy.org/p/flux2-state-of-the-art-visual-intelligence)"],
          ["FLUX.2 [dev], loaded completely", "90 GB", "[NVIDIA blog, 25 Nov 2025](https://blogs.nvidia.com/blog/rtx-ai-garage-flux-2-comfyui)"],
          ["FLUX.2 [dev] in lowVRAM mode", "64 GB", "NVIDIA blog, as above"],
          ["FLUX.2 [dev] FP8 version", "About 40% less than the full model", "NVIDIA blog and ComfyUI blog"],
        ],
      },
      {
        type: "p",
        text: "Two things push the real figure up. Your image size: higher resolutions need more memory. And everything else in the workflow: text encoders, the VAE, ControlNets and LoRAs all take a share.",
      },
      {
        type: "p",
        text: "Two things bring it down. Smaller versions of a model (FP8 and other quantised files) trade a little quality for a lot less memory. And offloading: ComfyUI can move parts of a model to system RAM when the card runs out, which NVIDIA describes as working \"albeit with some performance loss, as system memory is slower than GPU memory\". So a card with less VRAM can often still run a model, just more slowly.",
      },
      {
        type: "note",
        text: "Check the licence of every model you use. Some open-weight models, including the [dev] versions of Flux, come with licence terms of their own, separate from ComfyUI's.",
      },

      { type: "h2", text: "Can I run ComfyUI on a laptop without an NVIDIA GPU?" },
      {
        type: "p",
        text: "You can install it, but it won't be pleasant. On a laptop with integrated graphics only, the Windows portable build falls back to the CPU, and image generation slows to the point where trying a prompt becomes a wait. A laptop with a small dedicated card (4 to 8 GB) can run lighter models and some video models with offloading, but larger image models and higher resolutions will run short of memory.",
      },
      {
        type: "p",
        text: "To see what you have on Windows, open Task Manager (Ctrl+Shift+Esc), go to Performance, and find the GPU entry. The \"Dedicated GPU memory\" figure is your VRAM.",
      },

      { type: "h2", text: "Running ComfyUI on a cloud Windows GPU" },
      {
        type: "p",
        text: `The other route is to run ComfyUI on a GPU somewhere else and use it from the laptop you have. A Coreframe workstation is a full Windows desktop with an NVIDIA RTX card, hosted in ${NODE.location} and streamed to your laptop at up to ${NODE.stream}. You see the desktop, ComfyUI runs on the remote card, and your laptop just shows the picture.`,
      },
      ctx.gpus.length
        ? {
            type: "ul",
            items: ctx.gpus.map((g) => `${g.name}: ${g.vramGb} GB VRAM, ${g.ramGb} GB system RAM`),
          }
        : {
            type: "p",
            text: "The cards on offer, with their VRAM and system RAM, are listed on the [pricing page](/pricing).",
          },
      roomy || full
        ? {
            type: "p",
            text: `${roomy ? `For FLUX.2 at high resolution, the first card with the 24 GB or more ComfyUI recommends is the ${roomy.name} (${roomy.vramGb} GB).` : ""}${full ? ` The ${full.name} (${full.vramGb} GB) has room to load FLUX.2 completely, by NVIDIA's 90 GB figure.` : ""} The 16 GB cards suit lighter image models, FP8 versions and video models with offloading. The large system RAM on every card also gives offloading room to work.`,
          }
        : null,
      { type: "h3", text: "Installing ComfyUI on the workstation" },
      {
        type: "ol",
        items: [
          "Start a workstation from the Connect app and open a browser on the remote desktop.",
          "Download the Windows portable build from ComfyUI's official GitHub page or the [ComfyUI download page](https://www.comfy.org/download), and extract it.",
          "Run the NVIDIA launcher in the extracted folder. ComfyUI opens in the workstation's browser.",
          "Download your models into ComfyUI's models folders. The download runs on the workstation's connection in the data centre, not through your home internet.",
        ],
      },
      {
        type: "p",
        text: "ComfyUI isn't preinstalled, so you install it yourself, the same way as on a new PC. That also means you choose the version, the custom nodes and the models.",
      },
      { type: "h3", text: "Keeping your models for next time" },
      {
        type: "p",
        text: "This is the part to plan. Each session starts from a clean machine, so anything you install or download to C: is removed when the session ends. Models are large, and downloading them again every session wastes time. You have two places to keep them:",
      },
      {
        type: "ul",
        items: [
          "A persistent disk, on the RTX 5080. It keeps your own Windows disk between sessions, so ComfyUI, your custom nodes and your models are all there when you start again. Set it up in the Connect app: open Disk in the menu and pick a size.",
          `Your project drive (N:), which every account has and which persists between sessions (${ctx.storageGb} GB is included). It suits workflows, outputs and a few models. It's a network drive, so loading very large model files from it can be slower than from a local disk.`,
        ],
      },
      {
        type: "figure",
        src: `${IMG}/save-to-nas.webp`,
        alt: "A save dialog on the remote workstation with the Coreframe Datalake (N:) drive selected.",
        width: 1546,
        height: 782,
        caption: "Saving to the N: drive on the workstation (shown here from Blender). Files on N: stay between sessions.",
      },
      { type: "h3", text: "Getting your images and videos back" },
      {
        type: "p",
        text: "Point ComfyUI's output folder at N:, or copy finished files there. They then appear in the Files tab of the Connect app, where you can download them to your own computer, with or without a workstation running.",
      },

      { type: "h2", text: "What to expect from the stream" },
      {
        type: "p",
        text: `The stream is a compressed video of the remote desktop. It's fine for building workflows and judging results, but check fine detail in the downloaded file, not in the stream. ${BANDWIDTH_SENTENCE} If your connection drops, the workstation keeps running and Connect holds it for 15 minutes so you can reconnect.`,
      },
      {
        type: "p",
        text: "One thing it isn't: a Linux server or an API endpoint. You get a Windows desktop and use ComfyUI through its normal interface, the same as on your own PC.",
      },

      { type: "h2", text: "A sensible first session" },
      {
        type: "ol",
        items: [
          "Pick the model you actually want to run, and check its VRAM figure against the table above.",
          "Choose a card with that much VRAM, or more if you work at high resolution.",
          "Install ComfyUI portable, download one model, and run one of ComfyUI's built-in templates.",
          "Save the workflow and outputs to N:, download one result, and end the session so billing stops.",
          "If you'll be back often, set up a persistent disk on the RTX 5080 so your setup is kept.",
        ],
      },
      {
        type: "p",
        text: "If that sounds like what you need, you can [sign up and start a workstation](/signup) on coreframecloud.com.",
      },
    ];
  },
  faqs: (ctx) => {
    const roomy = ctx.gpuFor(24);
    return [
      {
        q: "How much VRAM do I need for ComfyUI?",
        a: "ComfyUI itself publishes no VRAM minimum; the model you load decides it. Published figures range from about 8 GB for the Wan2.2 5B video model with offloading (ComfyUI docs) to 24 GB or more for FLUX.2 at high resolution (ComfyUI blog) and 90 GB to load FLUX.2 completely (NVIDIA).",
      },
      {
        q: "Can I run ComfyUI without a GPU?",
        a: "Yes, with the --cpu option, but ComfyUI's docs say it is slower, and in practice it is only useful for testing that a workflow loads. For real work you need a GPU, either in your own PC or on a cloud workstation you stream.",
      },
      {
        q: "How much VRAM does FLUX.2 need?",
        a: "NVIDIA says FLUX.2 [dev] needs 90 GB of VRAM to load completely and 64 GB in lowVRAM mode. The FP8 version cuts that by about 40%, and ComfyUI strongly recommends 24 GB or more for high resolutions, with offloading to system RAM for the rest.",
      },
      {
        q: "Is ComfyUI preinstalled on Coreframe?",
        a: "No. You install the Windows portable build yourself, which takes a few minutes. On the RTX 5080 you can keep a persistent disk so ComfyUI and your models are still there next session.",
      },
      roomy
        ? {
            q: "Which Coreframe GPU should I pick for Flux?",
            a: `For FLUX.2 at high resolution, a card with 24 GB or more, such as the ${roomy.name} (${roomy.vramGb} GB). The 16 GB cards suit FP8 versions, lighter image models and video models that offload to system RAM.`,
          }
        : null,
      {
        q: "Can I use ComfyUI on a cloud GPU from a Mac?",
        a: "Yes. The Coreframe Connect app runs on Windows and Mac, and ComfyUI runs on the Windows workstation it opens, on the NVIDIA card.",
      },
    ];
  },
  related: [
    { href: "/software/gpu-workstation-rental-india", label: "GPU workstation rental" },
    { href: "/software/blender-cloud-workstation", label: "Blender on a cloud GPU workstation" },
    { href: "/apps", label: "What is preinstalled" },
    { href: "/how-to-use", label: "How a session works" },
    { href: "/download", label: "Download Coreframe Connect" },
    { href: "/pricing", label: "GPUs and pricing" },
  ],
};
