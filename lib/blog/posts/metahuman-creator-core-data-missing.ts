import { NODE } from "@/lib/node-spec";
import { BANDWIDTH_SENTENCE } from "@/lib/streaming-terms";
import type { BlogPost } from "../types";

const SLUG = "metahuman-creator-core-data-missing";
const IMG = `/blog/${SLUG}`;

/**
 * Owner, 26 Dec 2026: promote MetaHuman Creator (base image v10 installs
 * Unreal Engine 5.8.4 through the Epic Games Launcher WITH the optional
 * "MetaHuman Creator Core Data" component). Written for the error people
 * actually search, ending with the preinstalled option.
 *
 * SOURCES, read 26 Dec 2026:
 *   dev.epicgames.com/documentation/en-us/metahuman/getting-started-with-metahuman-creator
 *     (Install Additional Content): MetaHuman Creator needs extra content that
 *     is not installed by default; Options, tick "MetaHuman Creator Core Data",
 *     Apply; without it a warning appears when enabling or using the plugin;
 *     source builds get it from the platform Setup script.
 *   dev.epicgames.com/documentation/en-us/metahuman/metahuman-hardware-requirements-in-unreal-engine:
 *     Creator: at least 16 physical high-performance cores with 32 GB RAM;
 *     GPU with 8 GB VRAM; M1 Macs can't render strands (SM6 needed for
 *     strands); assembly can exceed 32 GB with large textures / Virtual
 *     Textures. (Epic's page names GPU models; this post gives the VRAM figure
 *     only, per our no-GPU-comparison rule.)
 *   Our own install, 26 Dec 2026: Library tile, arrow next to the engine
 *     version, Options, tick, Apply, as done on our base image.
 * No times (download, open, assembly): none measured. Hero is our workstation
 * desktop (from the Unreal post); TODO(owner): replace with a real screenshot
 * of MetaHuman Creator open on a workstation.
 */
const CHECKED = "26 December 2026";
const EPIC_INSTALL = "https://dev.epicgames.com/documentation/en-us/metahuman/getting-started-with-metahuman-creator";
const EPIC_HW = "https://dev.epicgames.com/documentation/en-us/metahuman/metahuman-hardware-requirements-in-unreal-engine";

export const metahumanCreatorCoreDataMissing: BlogPost = {
  slug: SLUG,
  title: "\"MetaHuman Creator Core Data is missing\": how to fix it, or skip the download",
  metaTitle: "MetaHuman Creator Core Data Missing? How to Fix It",
  description:
    "Why Unreal says MetaHuman Creator Core Data is missing, how to install it in the Epic Games Launcher, what to check when it still fails, and a machine where it is already installed.",
  targetQueries: [
    "metahuman creator core data is missing",
    "metahuman creator core data",
    "the metahuman creator plugin requires that the metahuman creator core data be installed",
    "metahuman creator not opening",
    "metahuman creator mac",
    "metahuman creator system requirements",
    "metahuman creator cloud",
  ],
  datePublished: "2026-12-26",
  draft: false,
  eyebrow: "Guide · Unreal Engine",
  hero: {
    src: `${IMG}/file-on-workstation.webp`,
    alt: "A remote Windows desktop with application icons, and File Explorer open on the Coreframe Datalake (N:) drive.",
    width: 1546,
    height: 782,
    caption:
      "The desktop of a Coreframe workstation, streamed to a laptop. Unreal Engine 5.8 with MetaHuman Creator and its Core Data is preinstalled; projects sit on the N: drive, which persists between sessions.",
  },
  answer: () =>
    `"MetaHuman Creator Core Data is missing" means Unreal Engine was installed without an optional component that MetaHuman Creator needs, and a default install leaves it out. To fix it, open the Epic Games Launcher, go to Library, click the arrow next to your engine version, choose Options, tick MetaHuman Creator Core Data and click Apply. The launcher downloads it into the engine folder. If you'd rather not download it, or your laptop or Mac is below Epic's recommended spec, a Coreframe workstation has it installed already.`,
  body: (ctx) => [
    { type: "h2", text: "What the message means" },
    {
      type: "p",
      text: `MetaHuman Creator lives inside Unreal Engine as a plugin, but the face and body data it builds characters from is a separate, optional download. Epic's [getting started page](${EPIC_INSTALL}) says this content isn't installed by default, and that without it you get a warning when you enable or use the MetaHuman Creator plugin. Nothing is wrong with your project: the engine install is simply missing that component.`,
    },

    { type: "h2", text: "How to install MetaHuman Creator Core Data" },
    { type: "h3", text: "If Unreal Engine is already installed" },
    {
      type: "ol",
      items: [
        "Close Unreal Engine.",
        "In the Epic Games Launcher, open Unreal Engine, then Library.",
        "On your engine version's tile, click the small arrow next to Launch and choose Options.",
        "Tick MetaHuman Creator Core Data and click Apply. The launcher downloads it.",
        "Open your project again. If the MetaHuman Creator plugin isn't on yet, enable it under Edit, Plugins, and restart the editor when asked.",
      ],
    },
    { type: "h3", text: "If you're installing Unreal Engine now" },
    {
      type: "p",
      text: "Before you click Install, click Options in the install dialog, tick MetaHuman Creator Core Data, click Apply, then install. That's the step Epic's page describes.",
    },
    { type: "h3", text: "If you build Unreal from source" },
    {
      type: "p",
      text: "Epic's page says source builds get the Core Data with the other binary content when you run the Setup script for your platform, so rerun Setup if it's missing.",
    },

    { type: "h2", text: "It still says the Core Data is missing" },
    {
      type: "ul",
      items: [
        "Check you ticked it for the engine version your project actually opens with. Each installed version has its own Options.",
        "Make sure the MetaHuman Creator plugin is enabled in this project (Edit, Plugins), then restart the editor.",
        "Run Verify from the same arrow menu on the engine tile. It checks the install and fetches anything missing.",
        "Check free space on the drive the engine is installed on. The Core Data is a large download and needs room next to the engine.",
        "If the launcher stops with an error code during the download, sign out of the launcher and back in, then try Verify again. If the same code keeps coming back, search it on Epic's support site.",
      ],
    },

    { type: "h2", text: "MetaHuman Creator system requirements" },
    {
      type: "p",
      text: `Epic lists separate, higher recommendations for MetaHuman Creator than for the editor itself, on its [MetaHuman hardware requirements page](${EPIC_HW}) (read ${CHECKED}).`,
    },
    {
      type: "spec",
      label: `MetaHuman Creator, recommended hardware, per Epic (checked ${CHECKED})`,
      rows: [
        ["CPU", "At least 16 physical, high-performance cores"],
        ["Memory", "32 GB RAM; more when assembling characters with large textures or Virtual Textures"],
        ["Video memory", "A GPU with 8 GB of VRAM"],
        ["Mac", "M1 chips can't render hair strands; a newer chip is needed"],
        ["Hair strands", "SM6 rendering enabled in the project"],
      ],
    },
    {
      type: "p",
      text: "Most thin laptops and the base MacBook models fall short on RAM, VRAM or both. The Creator may open, but assembling a character with high-resolution textures is where a short machine runs out of memory.",
    },

    { type: "h2", text: "Skip the download: a workstation where it's already installed" },
    {
      type: "p",
      text: `Every Coreframe workstation has Unreal Engine 5.8 with MetaHuman Creator and its Core Data already installed, along with Quixel Bridge and Fab. You rent a Windows workstation with an NVIDIA RTX card, hosted in ${NODE.location}, and open it from the laptop or Mac you already own through the Coreframe Cloud Connect app. Create a MetaHuman Character and the Creator opens with nothing to download.`,
    },
    {
      type: "ul",
      items: [
        "Every GPU we offer has more than Epic's recommended 8 GB of VRAM.",
        "On a Mac, the Creator runs on the Windows workstation, so hair strands render on the RTX card even if your Mac has an M1.",
        "You sign in with your own Epic account; Epic's licence terms apply to your characters exactly as on your own PC.",
        "Save the project to your project drive (N:) and it's there next session. My disk keeps your whole Windows disk, caches included.",
      ],
    },
    {
      type: "p",
      text: `${ctx.hourly ? `Workstations start from ${ctx.hourly} ${ctx.taxShort ? `(${ctx.taxShort})` : ""}. ` : ""}${ctx.billing} ${BANDWIDTH_SENTENCE}`,
    },
    {
      type: "p",
      text: "How it's set up is on [MetaHuman Creator on a cloud workstation](/software/metahuman-creator-cloud-workstation), and each GPU's VRAM, RAM and price is on the [pricing page](/pricing).",
    },
  ],
  faqs: () => [
    {
      q: "Why does Unreal say MetaHuman Creator Core Data is missing?",
      a: "Because the optional MetaHuman Creator Core Data component wasn't installed with your engine version. A default Unreal Engine install leaves it out.",
    },
    {
      q: "How do I install MetaHuman Creator Core Data?",
      a: "In the Epic Games Launcher, go to Library, click the arrow next to your engine version, choose Options, tick MetaHuman Creator Core Data and click Apply. Then enable the MetaHuman Creator plugin in your project if it isn't on.",
    },
    {
      q: "What are the system requirements for MetaHuman Creator?",
      a: "Epic recommends at least 16 physical, high-performance CPU cores, 32 GB of RAM and a GPU with 8 GB of VRAM. Assembling characters with large textures can need more than 32 GB of RAM.",
    },
    {
      q: "Can I use MetaHuman Creator on a Mac?",
      a: "Unreal runs on Mac, but Epic notes M1 chips can't render hair strands. Another way is to open a Windows workstation from your Mac with the Coreframe Cloud Connect app, where MetaHuman Creator and its Core Data are already installed.",
    },
    {
      q: "Is MetaHuman Creator preinstalled on Coreframe?",
      a: "Yes. Unreal Engine 5.8 with MetaHuman Creator and its Core Data is on every workstation. Sign in with your own Epic account.",
    },
  ],
  related: [
    { href: "/software/metahuman-creator-cloud-workstation", label: "MetaHuman Creator on a cloud workstation" },
    { href: "/software/unreal-engine-cloud-workstation", label: "Unreal Engine on a cloud workstation" },
    { href: "/software/blender-cloud-workstation", label: "Blender on a cloud workstation" },
    { href: "/how-to-use", label: "How a session works" },
    { href: "/pricing", label: "GPUs and pricing" },
  ],
  midCta: {
    text: "Want MetaHuman Creator without the download? It's preinstalled on every Coreframe workstation.",
    href: "/software/metahuman-creator-cloud-workstation",
    label: "See how it works",
  },
};
