import { NODE } from "@/lib/node-spec";
import { BANDWIDTH_SENTENCE } from "@/lib/streaming-terms";
import type { BlogPost } from "../types";

const SLUG = "davinci-resolve-premiere-laptop-cloud-gpu";
const IMG = `/blog/${SLUG}`;

/**
 * Segment batch 1 (29 Nov 2026, plans/gpu-user-segments-20261129.md, segment
 * 5: video editors, YouTubers). Published 28 Dec 2026 (owner approved).
 *
 * Written for "davinci resolve system requirements", "davinci resolve lagging
 * on laptop", "davinci resolve cloud pc" and "premiere pro gpu requirements".
 *
 * SOURCES, read 29 Nov 2026:
 *   Blackmagic Design, "Release of DaVinci Resolve Studio 21" (official
 *     announcement on forum.blackmagicdesign.com, t=234676): Windows 10
 *     Creators Update; 16 GB RAM, 32 GB with Fusion; integrated or discrete
 *     GPU with at least 4 GB VRAM; at least 16 GB VRAM for advanced AI tools;
 *     at least 32 GB RAM and 12 GB VRAM for background rendering; NVIDIA
 *     Studio driver 581.57 or newer. NOTE: the forum returned 403 to our
 *     fetcher; figures read from the search index's copy of that post.
 *     Re-read on a browser before publishing.
 *   blackmagicdesign.com/products/davinciresolve/studio: temporal and AI
 *     spatial noise reduction; accelerated H.264/H.265 hardware decode and
 *     encode; multiple GPUs; free edition up to UHD at 60 fps.
 *   Adobe, "Adobe Premiere system requirements" (helpx, 26.x): NVIDIA
 *     Maxwell or newer with at least 4 GB GPU memory; 16 GB RAM for HD, 32 GB
 *     or more for 4K. Adobe blocks our fetcher; read from the search index.
 *     Re-check before publishing.
 * Upload arithmetic: 100 GB x 8 / 50 Mbps = 16,000 s = about 4.4 h.
 * No export-time claims: none measured. Owner facts reused from
 * after-effects-remote-gpu.ts: Files tab uploads unbilled and without a
 * running workstation; 15-minute reconnect hold.
 * First-hand: Adobe Premiere Pro, After Effects and Media Encoder take 21 GB
 * together on base image v10 (read-only, 26 Dec 2026); preinstalled per
 * lib/software-catalogue.ts PREINSTALLED_ADOBE (one-time sessions and own
 * disks of 350 GB or more). DaVinci Resolve is NOT on the image.
 */
const CHECKED = "29 November 2026";

export const davinciResolvePremiereLaptopCloudGpu: BlogPost = {
  slug: SLUG,
  title: "DaVinci Resolve lagging on your laptop? What needs a GPU, and editing on a cloud GPU",
  metaTitle: "DaVinci Resolve Laptop Lag: GPU Needs and Fixes",
  description:
    "Resolve and Premiere lean on the GPU for playback, effects, noise reduction and exports. The published requirements, and when a cloud GPU workstation helps.",
  targetQueries: [
    "davinci resolve system requirements",
    "davinci resolve lagging on laptop",
    "davinci resolve gpu requirements",
    "davinci resolve cloud pc",
    "premiere pro gpu requirements",
    "video editing cloud pc",
  ],
  datePublished: "2026-12-28",
  dateModified: "2026-12-28",
  draft: false,
  eyebrow: "Guide · Video",
  hero: {
    src: "/home/connect-1312-05-files.webp",
    alt: "The Files page in Coreframe Cloud Connect: personal files available on the workstation as the project drive, with upload and download buttons for project files and renders.",
    width: 2048,
    height: 1152,
    caption: "The project drive in the Connect app. Footage goes up here before a session; finished exports come back down the same way.",
  },
  answer: () =>
    `DaVinci Resolve leans on the graphics card for playback, effects, noise reduction and exports, so a laptop with integrated graphics or a small GPU stutters and exports slowly. Blackmagic's minimum for Resolve 21 on Windows is 16 GB of RAM and a GPU with at least 4 GB of VRAM, and it asks for 16 GB of VRAM for the advanced AI tools. If your laptop is below that, you can edit on a cloud GPU workstation instead. Plan for the upload of your footage, which depends on your internet upload speed.`,
  body: (ctx) => {
    const ai = ctx.gpuFor(16);
    const bg = ctx.gpuFor(12);
    return [
      { type: "h2", text: "Your laptop can't keep up: which GPU to edit on" },
      {
        type: "p",
        text: `If your laptop has integrated graphics or a card with 4 GB of VRAM or less, it is at or below Blackmagic's floor.${bg && bg !== ai ? ` The ${bg.name} (${bg.vramGb} GB VRAM, ${bg.ramGb} GB RAM) meets Blackmagic's 12 GB VRAM and 32 GB RAM line for background rendering.` : ""} For Resolve's AI tools, Blackmagic asks for 16 GB of VRAM${ai ? `, which the ${ai.name} (${ai.vramGb} GB) has, so pick it for noise reduction, AI effects and heavy Fusion work` : ""}.`,
      },
      {
        type: "p",
        text: "You can rent one by the minute and open it from your laptop. The editing setup is on [Premiere Pro and After Effects on a cloud workstation](/software/after-effects-premiere-cloud-workstation), which applies to Resolve too, and each card's VRAM, RAM and price is on the [GPU pricing page](/pricing).",
      },

      { type: "h2", text: "What we measured on our own workstation image" },
      {
        type: "p",
        text: "On 26 December 2026 we read the install sizes off our own workstation image (base image v10), without changing anything on it. Adobe Premiere Pro, After Effects and Media Encoder take 21 GB together, and they are preinstalled, so the Creative Cloud download is already done. You sign in with your own Adobe account. They are on one-time sessions and on own disks of 350 GB or more.",
      },
      {
        type: "p",
        text: "DaVinci Resolve is not on our image. You install it yourself at the start, the free edition or Studio with your own licence, as you would on a new PC.",
      },

      { type: "h2", text: "DaVinci Resolve system requirements (Windows)" },
      {
        type: "p",
        text: `These are Blackmagic Design's figures from its [release announcement for DaVinci Resolve Studio 21](https://forum.blackmagicdesign.com/viewtopic.php?f=21&t=234676), as read on ${CHECKED}. Blackmagic updates them with each release.`,
      },
      {
        type: "spec",
        label: `DaVinci Resolve 21, Windows, as published by Blackmagic (checked ${CHECKED})`,
        rows: [
          ["Operating system", "Windows 10 Creators Update or later"],
          ["System memory", "16 GB; 32 GB when using Fusion"],
          ["GPU", "Integrated or discrete GPU with at least 4 GB of VRAM"],
          ["Advanced AI tools", "At least 16 GB of VRAM"],
          ["Background rendering", "At least 32 GB of RAM and 12 GB of VRAM"],
          ["NVIDIA driver", "Studio driver 581.57 or newer"],
        ],
      },
      {
        type: "p",
        text: "The minimum gets Resolve open and editing simple timelines. The second half of the table is what matters for real projects: the AI tools and background rendering ask for three to four times the minimum VRAM.",
      },

      { type: "h2", text: "What in Resolve and Premiere actually uses the GPU" },
      {
        type: "ul",
        items: [
          "Playback of effects-heavy timelines. Colour nodes, Resolve FX and Fusion compositions are processed on the GPU, so a weak card shows up as dropped frames.",
          "Noise reduction. Blackmagic lists temporal and AI spatial noise reduction among the [DaVinci Resolve Studio](https://www.blackmagicdesign.com/products/davinciresolve/studio) features, and both are among the heaviest GPU jobs in an edit.",
          "AI tools, such as the Neural Engine features, which is why Blackmagic gives them their own 16 GB VRAM line.",
          "Decoding and encoding H.264 and H.265. Blackmagic lists accelerated hardware decode and encode of both in Resolve Studio.",
          "Exports. Effects and grades have to be processed again for every frame you export.",
        ],
      },
      {
        type: "p",
        text: "Premiere Pro is similar. Adobe's [Premiere system requirements](https://helpx.adobe.com/premiere/desktop/get-started/technical-requirements/adobe-premiere-pro-technical-requirements.html) ask, on Windows with NVIDIA, for a card from the Maxwell generation or newer with at least 4 GB of GPU memory, and recommend 16 GB of RAM for HD media and 32 GB or more for 4K.",
      },
      {
        type: "note",
        text: "Some of these features are in Resolve Studio, the paid edition, and not in the free one. Blackmagic's Studio page lists what Studio adds; the free edition finishes projects up to Ultra HD at 60 fps.",
      },

      { type: "h2", text: "Fixes to try on the laptop first" },
      {
        type: "p",
        text: "If you're only a little short, a few settings can make a laptop usable before you spend anything:",
      },
      {
        type: "ul",
        items: [
          "Edit with proxies or optimised media, and switch back to the camera originals for the export.",
          "Lower the timeline playback resolution while you cut, and keep full resolution for the export.",
          "Set Resolve's GPU processing mode and GPU selection to the dedicated card if the laptop also has integrated graphics.",
          "Update the graphics driver; Blackmagic names a minimum NVIDIA Studio driver for Resolve 21.",
        ],
      },
      {
        type: "p",
        text: "If the laptop is below the 4 GB minimum, or you need the AI tools or noise reduction on long timelines, settings won't close the gap.",
      },

      { type: "h2", text: "Editing on a cloud GPU workstation" },
      {
        type: "p",
        text: `A Coreframe workstation is a Windows desktop with an NVIDIA RTX card, hosted in ${NODE.location} and streamed to your laptop at up to ${NODE.stream}. Resolve or Premiere runs on the remote machine, and your laptop only shows the stream, so it stays cool and usable for a call or email while an export runs.`,
      },
      {
        type: "p",
        text: "Premiere Pro is already installed; sign in with your own Adobe account. Resolve you install yourself, the free edition or Studio with your own licence. Before you end a session, sign out of licensed apps so the licence is free for your own computer; our [sign-out guide](/help/software-licences) shows where that is for Adobe.",
      },
      { type: "h3", text: "Moving footage: the part to plan" },
      {
        type: "p",
        text: "Footage travels over your own internet connection to your project drive (N:). Your upload speed is the limit, so check that figure, not the download speed your plan advertises. At a steady 50 Mbps upload, 100 GB takes about four and a half hours. A YouTube video shot on a phone is a few gigabytes; a long-form shoot on a cinema camera can be hundreds.",
      },
      {
        type: "p",
        text: "Upload before you start. The Files tab in the Connect app works whether or not a workstation is running, and uploading isn't billed, so footage can go up overnight. For very large shoots, cut proxies on your own machine and upload only what the grade and finish need.",
      },
      { type: "h3", text: "Keep the project, not just the media" },
      {
        type: "p",
        text: "Each session starts from a clean machine, and anything on C: is removed when it ends. Resolve keeps projects in a database on the local disk by default, so export the project file (a .drp) to N: before you finish, or point Resolve at a project library on N:. Keep render caches and optimised media on the local disk while you work; they're scratch and can be rebuilt. On either card you can instead keep a persistent disk, which keeps your own Windows disk, apps and settings between sessions (in Connect, open Disk in the menu).",
      },
      {
        type: "figure",
        src: `${IMG}/session-held.webp`,
        alt: "Coreframe Cloud Connect showing an active workstation with a notice that the stream disconnected, the workstation is still running, and it can still be reconnected.",
        width: 923,
        height: 597,
        caption: "After a dropped stream the workstation keeps running, and Connect holds it for 15 minutes so you can reconnect. Recorded 30 Sep 2026; account name blurred.",
      },
      { type: "h3", text: "Colour and the stream" },
      {
        type: "p",
        text: `The stream is compressed video of the remote desktop. It's fine for cutting, timing and most grading decisions, but it isn't a calibrated reference signal. Download the export and make final colour calls on your own display. ${BANDWIDTH_SENTENCE}`,
      },

      { type: "h2", text: "When a cloud GPU is the wrong answer" },
      {
        type: "p",
        text: "If you shoot terabytes a week, grade for broadcast on a reference monitor, or have a slow upload, a local edit machine is the better tool. A cloud workstation fits best when the footage is modest and the processing is heavy: YouTube edits with noise reduction and AI tools, short films, social cuts, and exports you don't want tying up your laptop for an evening.",
      },
      {
        type: "p",
        text: "If that's your kind of work, you can [sign up and start a workstation](/signup) on coreframecloud.com.",
      },
    ];
  },
  faqs: (ctx) => {
    const ai = ctx.gpuFor(16);
    return [
      {
        q: "What are the minimum requirements for DaVinci Resolve?",
        a: `On Windows, per Blackmagic's Resolve 21 announcement (read ${CHECKED}): Windows 10 Creators Update, 16 GB of RAM (32 GB with Fusion) and an integrated or discrete GPU with at least 4 GB of VRAM. The advanced AI tools need at least 16 GB of VRAM.`,
      },
      {
        q: "Why is DaVinci Resolve lagging on my laptop?",
        a: "Resolve leans on the GPU for effects and playback, so integrated graphics or a small card struggle with effects, noise reduction and high-resolution footage. Try proxies, a lower playback resolution and an updated driver; if the card is below 4 GB of VRAM, a stronger GPU is the real fix.",
      },
      {
        q: "How much VRAM does DaVinci Resolve need?",
        a: "Blackmagic's minimum is 4 GB. It asks for at least 12 GB for background rendering and at least 16 GB for the advanced AI tools.",
      },
      {
        q: "Can I run DaVinci Resolve on a cloud PC?",
        a: `Yes. A Coreframe workstation is a Windows desktop with an NVIDIA RTX card${ai ? `; the ${ai.name} has ${ai.vramGb} GB of VRAM, enough for the AI tools` : ""}. You install Resolve yourself (Premiere Pro is preinstalled), upload footage to your project drive, and stream the desktop to your laptop.`,
      },
      {
        q: "How do I get footage onto a cloud workstation?",
        a: "Upload it to your project drive from the Files tab in the Connect app. Uploading isn't billed and works without a workstation running, so large uploads can run before the session.",
      },
      {
        q: "Is Premiere Pro or DaVinci Resolve preinstalled?",
        a: "Premiere Pro, After Effects and Media Encoder are preinstalled (21 GB together on our image) and you sign in with your own Adobe account. DaVinci Resolve is not preinstalled: install the free edition or Studio with your own licence.",
      },
      {
        q: "Does it work from a Mac?",
        a: "Yes. The Coreframe Cloud Connect app runs on Windows and Mac, and the editing software runs on the Windows workstation it opens.",
      },
    ];
  },
  related: [
    { href: "/software/after-effects-premiere-cloud-workstation", label: "Premiere Pro and After Effects on a cloud workstation" },
    { href: "/blog/after-effects-on-a-remote-gpu", label: "After Effects on a remote GPU" },
    { href: "/video-animation-rendering", label: "Video and animation on Coreframe" },
    { href: "/help/software-licences", label: "Sign out of licensed apps" },
    { href: "/pricing", label: "GPUs and pricing" },
  ],
};
