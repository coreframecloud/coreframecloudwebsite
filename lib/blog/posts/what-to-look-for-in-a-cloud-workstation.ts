import { NODE } from "@/lib/node-spec";
import type { BlogPost } from "../types";

const SLUG = "what-to-look-for-in-a-cloud-workstation";
const IMG = `/blog/${SLUG}`;

/**
 * Buyer's checklist (owner, 5 Dec 2026). Built from an internal comparison of
 * other cloud PC offers, but it names NO provider and compares against no
 * NVIDIA product or service (keep-business-knowledge-internal,
 * never-compare-nvidia). It states the questions a buyer should ask and how
 * Coreframe answers each, in plain words.
 *
 * Facts used, all checked 5 Dec 2026:
 *   - Software on the RTX 5080 image: Unreal Engine 5.8, Twinmotion, D5
 *     Render, Blender (base v5); Premiere Pro and After Effects on one-time
 *     RTX 5080 sessions (base v6, customer signs in with their own Adobe
 *     account). Lumion is bring-your-own-licence.
 *   - 6 Dec 2026: Adobe also on 350 GB My disk (base 9022); 200 GB My disk
 *     has no Adobe (more free space).
 *   - All infrastructure and data in India, Tier III (NODE.location). No city.
 *   - Per-minute wallet billing: ctx.billing from the rate card.
 *   - My disk (persistent Windows disk), N: drive, team plans, GST invoices.
 * No prices typed by hand: rates come from the rate card in the page's one
 * currency.
 */
export const whatToLookForInACloudWorkstation: BlogPost = {
  slug: SLUG,
  title: "What to look for in a cloud workstation: a 10-point checklist",
  metaTitle: "What to Look for in a Cloud Workstation",
  description:
    "Ten questions to ask before you rent a cloud workstation: the GPU, preinstalled software, where your data sits, how billing works, storage, files, teams and support.",
  targetQueries: [
    "what to look for in a cloud workstation",
    "how to choose a cloud workstation",
    "cloud workstation checklist",
    "best cloud pc for 3d rendering",
    "cloud pc for architects",
    "cloud workstation with preinstalled software",
  ],
  datePublished: "2026-12-05",
  draft: false,
  eyebrow: "Guide · Choosing",
  hero: {
    src: `${IMG}/file-on-workstation.webp`,
    alt: "A remote Windows desktop with application icons including Twinmotion, and File Explorer open on the Coreframe Datalake (N:) drive.",
    width: 1546,
    height: 782,
    caption:
      "A Coreframe workstation streamed to a laptop: design software already on the desktop, project files on the N: drive.",
  },
  answer: () =>
    "Look at what you can actually do in the first ten minutes. A good cloud workstation has a current GPU with enough video memory for your scenes, your software already installed, your data in a known place, billing you can predict, storage that keeps your setup between sessions, and support that knows your tools. Use the ten questions below to check any offer.",
  body: (ctx) => [
    { type: "h2", text: "1. Is the GPU current, with enough video memory?" },
    {
      type: "p",
      text: `Check the card's generation and its video memory (VRAM), not just the name of the plan. VRAM decides whether your scene fits at all; the generation decides how fast it renders and which features, such as newer ray tracing and frame generation, you get. A cheap hour on an older card with too little memory is no saving.`,
    },
    {
      type: "p",
      text: `Ask for the exact GPU model, its VRAM, the CPU and the RAM you get. Our top card today is an ${NODE.gpu} with ${NODE.vram}, an ${NODE.cpu} and ${NODE.ram} of RAM. [How much VRAM you need](/vram-for-architectural-rendering) explains the memory side in detail.`,
    },
    ctx.gpus.length
      ? {
          type: "table",
          head: ["GPU", "Video memory", "RAM", "Per hour"],
          rows: ctx.gpus.map((g) => [g.name, `${g.vramGb} GB`, `${g.ramGb} GB`, g.hourly]),
        }
      : null,

    { type: "h2", text: "2. Is your software already installed?" },
    {
      type: "p",
      text: "Many cloud PCs give you a blank Windows machine. You then spend your first paid hour downloading and installing, and on some services you do it again every session. A workstation with your tools preinstalled lets you open a project within minutes.",
    },
    {
      type: "p",
      text: `On our ${NODE.gpu}, Unreal Engine 5.8, Twinmotion, D5 Render and Blender are installed and ready. Premiere Pro and After Effects are installed on one-time sessions and on a 350 GB My disk; you sign in with your own Adobe account. A 200 GB My disk leaves them out for more free space, and you can install them in a few minutes. Lumion needs your own licence. You are an administrator on the machine, so you can add anything else you use. More on [Unreal Engine](/software/unreal-engine-cloud-workstation), [Twinmotion](/software/twinmotion-cloud-workstation), [Blender](/software/blender-cloud-workstation) and [Premiere Pro and After Effects](/software/after-effects-premiere-cloud-workstation) on a cloud workstation.`,
    },

    { type: "h2", text: "3. Where is your data, and how far is the machine from you?" },
    {
      type: "p",
      text: "Ask which country the machines and your files are in. It matters for client contracts and data protection rules, and distance adds lag to a streamed desktop. The closer the machine, the more it feels like a local PC.",
    },
    {
      type: "p",
      text: `All our infrastructure and customer data are hosted in ${NODE.location}. If you work in India or nearby, that keeps the stream responsive and your project files inside the country.`,
    },

    { type: "h2", text: "4. How are you billed, and what is hidden in the price?" },
    {
      type: "p",
      text: "Read the billing unit and the small print. Monthly subscriptions can suit someone who works every day, but check for hour caps, activation fees, a minimum term and storage sold separately. Pay-as-you-go suits work that comes in bursts, as long as short sessions aren't rounded up to whole hours.",
    },
    {
      type: "p",
      text: `${ctx.hourly ? `Ours starts at ${ctx.hourly}. ` : ""}${ctx.billing} You top up a wallet and pay only for the time you use. There is no subscription, no activation fee and no monthly minimum. Current rates are on the [pricing page](/pricing).`,
    },
    {
      type: "figure",
      src: `${IMG}/session-billing.webp`,
      alt: "A list of recent Coreframe sessions showing dates, durations in minutes and the cost of each.",
      width: 725,
      height: 342,
      caption: "Sessions as they appear in My Activity, each billed for its own length in minutes.",
    },

    { type: "h2", text: "5. Does the machine keep your setup between sessions?" },
    {
      type: "p",
      text: "Find out what survives when you log off. On some services every session starts from a clean Windows, so plugins, settings and downloads are gone next time. That is fine for a quick render, but painful for a project that runs for weeks.",
    },
    {
      type: "p",
      text: "We offer both. A one-time session starts clean every launch. My disk is your own persistent Windows disk: apps, plugins, settings and files stay exactly as you left them, renewed monthly from your wallet. You choose which one when you launch, and sizes and prices are on the [pricing page](/pricing).",
    },

    { type: "h2", text: "6. How do your files get in and out?" },
    {
      type: "p",
      text: "Check how you move project files, footage and finished renders. You want uploads that don't eat into paid time, and a place for files that stays put even when the machine resets.",
    },
    {
      type: "p",
      text: "Every account has a project drive that appears on the workstation as the N: drive. Upload before a session from the Connect app, save your output to N:, and download it when you're done. Files on N: stay between sessions.",
    },
    {
      type: "figure",
      src: `${IMG}/save-to-nas.webp`,
      alt: "A save dialog on the remote workstation with the Coreframe Datalake (N:) drive selected.",
      width: 1546,
      height: 782,
      caption: "Saving output to the N: drive on the workstation. Anything on N: stays between sessions.",
    },

    { type: "h2", text: "7. Can your whole team use it under one account?" },
    {
      type: "p",
      text: "If more than one person will use it, ask about team accounts: a login for each person, one bill, shared storage and a way to see who used what. Sharing one login is a security risk and makes billing impossible to follow.",
    },
    {
      type: "p",
      text: "Our [team plans](/enterprise) give each person their own sign-in, approved by an admin, with one shared pool of hours, shared storage and one invoice for the studio.",
    },

    { type: "h2", text: "8. Can you pay in your currency and get a proper tax invoice?" },
    {
      type: "p",
      text: "A business needs an invoice it can file. Check the currency you are charged in, whether card fees or conversion are added, and whether the invoice carries your company's tax details.",
    },
    {
      type: "p",
      text: "Customers in India pay in rupees and get a GST invoice, with their company GSTIN on it once it is verified. Customers abroad pay in US dollars. Every top-up has its invoice in My Activity and in the Connect app.",
    },

    { type: "h2", text: "9. Who answers when something goes wrong?" },
    {
      type: "p",
      text: "Before you depend on a service, find out how to reach a person and whether they understand your software. A support team that knows what a Twinmotion export or a D5 scene needs can fix a problem in one reply instead of five.",
    },
    {
      type: "p",
      text: "Our support comes from the team that builds and runs the workstations and installs the software on them. You can reach us from the [support page](/support).",
    },

    { type: "h2", text: "10. How fast can you start working?" },
    {
      type: "p",
      text: "Count the steps from sign-up to an open project. Long forms, waiting for approval, manual setup or a support ticket before your first session all cost time you meant to spend working.",
    },
    {
      type: "p",
      text: "With Coreframe it takes four clicks: sign in to the Connect app, pick a GPU, choose a one-time session or My disk, and launch. The desktop opens with your software ready. [How it works](/how-to-use) shows each step.",
    },

    { type: "h2", text: "The checklist" },
    {
      type: "table",
      head: ["Ask this", "What a good answer looks like", "Coreframe"],
      rows: [
        ["Which GPU and how much VRAM?", "A current card, with VRAM for your largest scene", `${NODE.gpu}, ${NODE.vram}`],
        ["Is my software installed?", "Your main tools ready on the desktop", "Unreal 5.8, Twinmotion, D5, Blender, plus Adobe on one-time sessions and 350 GB My disk"],
        ["Where is my data?", "A named country and data centre standard", "All in India, Tier III data centre"],
        ["How am I billed?", "Clear unit, no activation fee or hour cap", "Per minute from a wallet, no subscription"],
        ["Is my setup kept?", "A persistent disk option", "My disk, renewed monthly"],
        ["How do files move?", "A drive that persists between sessions", "N: project drive"],
        ["Can my team share it?", "Own logins, one bill", "Team plans with an admin"],
        ["What invoice do I get?", "Your currency, your tax details", "Rupees with a GST invoice in India, US dollars abroad"],
        ["Who supports me?", "People who know your software", "The team that runs the machines"],
        ["How fast can I start?", "Minutes, not days", "Four clicks in the Connect app"],
      ],
    },
    {
      type: "p",
      text: "If an offer can't answer one of these clearly, ask before you pay. To try ours, [create an account](/signup) and launch your first workstation.",
    },
  ],
  faqs: (ctx) => [
    {
      q: "What should I look for in a cloud workstation?",
      a: "A current GPU with enough video memory for your scenes, your software preinstalled, a known data location, billing without hidden fees, a persistent disk option, a drive for project files, team accounts, invoices in your currency and support that knows your tools.",
    },
    {
      q: "Does a cloud workstation come with software installed?",
      a: `Not always; many are blank Windows machines. Our ${NODE.gpu} comes with Unreal Engine 5.8, Twinmotion, D5 Render, Blender installed, plus Premiere Pro and After Effects on one-time sessions. Lumion needs your own licence.`,
    },
    {
      q: "Where is Coreframe's data stored?",
      a: `All infrastructure and customer data are hosted in ${NODE.location}.`,
    },
    {
      q: "Is a monthly cloud PC subscription better than paying per hour?",
      a: "A subscription can suit someone who works on it every day, if it has no hour cap or activation fee. If your work comes in bursts, paying only for the time you use usually costs less. Coreframe bills per minute from a prepaid wallet, with no subscription.",
    },
    {
      q: "Can I keep my plugins and files between sessions?",
      a: "Yes, with My disk, your own persistent Windows disk renewed monthly. Without it, a one-time session starts clean each launch, and files saved to the N: drive are still kept.",
    },
    ctx.hourly
      ? {
          q: "How much does a Coreframe cloud workstation cost?",
          a: `It starts at ${ctx.hourly}, billed per minute from a prepaid wallet. Current rates for every GPU are on the pricing page.`,
        }
      : null,
  ],
  related: [
    { href: "/virtual-workstation-vs-gpu-server", label: "Ready-to-work workstation vs a bare GPU server" },
    { href: "/vram-for-architectural-rendering", label: "How much VRAM you need for rendering" },
    { href: "/blog/is-cloud-rendering-cheaper-than-buying-a-workstation", label: "Is cloud rendering cheaper than buying a workstation?" },
    { href: "/how-to-use", label: "How to launch a workstation" },
    { href: "/pricing", label: "Pricing" },
    { href: "/enterprise", label: "Team plans for studios" },
  ],
};
