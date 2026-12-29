/**
 * Registered company identity — the single source for anything legal on the site.
 *
 * Transcribed field-for-field from Form GST REG-06, registration 29AANCC8401D1ZO
 * issued 25/06/2026. Do not reword these strings. The address printed on the
 * website, on an invoice and on the GST certificate has to match character for
 * character; a mismatch is what gets a customer's input credit questioned, and
 * it is also what fails a code-signing or payment-gateway verification.
 *
 * The footer previously showed the co-working building name and a misspelt
 * street, neither of which appears on the registration.
 *
 * There is NO trade name on the registration, so the full legal name is the only
 * name that may be used in a legal context. "Coreframe" is a brand, not a name.
 */

export const COMPANY = {
  legalName: "COREFRAME COMPUTE LABS PRIVATE LIMITED",
  displayName: "Coreframe Compute Labs Private Limited",
  brand: "Coreframe",
  cin: "U63119KA2026PTC220789",
  gstin: "29AANCC8401D1ZO",
  /** Dun & Bradstreet D-U-N-S Number (Apple Developer email, 31 Oct 2026; owner asked to show it 29 Dec). */
  duns: "581644649",
  constitution: "Private Limited Company",

  // Address of Principal Place of Business, exactly as registered.
  address: {
    building: "No 32/2, 34/1",
    street: "Kadabisanahalli",
    locality: "Vartur",
    city: "Bengaluru",
    district: "Bengaluru Urban",
    state: "Karnataka",
    stateCode: "29",
    pincode: "560087",
    country: "India",
  },

  email: "support@coreframecloud.com",
  // Customer support (owner, 26 Oct 2026): the /support page and store listings.
  supportEmail: "support@coreframecloud.com",
  /** Sales enquiries (owner, 8 Dec 2026). */
  salesEmail: "sales@coreframecloud.com",
  /** WhatsApp only (8 Dec 2026: 6366 retired); the number answers in the admin support inbox, no voice calls. */
  phone: "+91 86603 29019",
  whatsapp: "https://wa.me/918660329019",
} as const;

/** One-line address for footers and compact contexts. */
export const COMPANY_ADDRESS_LINE = [
  COMPANY.address.building,
  COMPANY.address.street,
  COMPANY.address.locality,
  COMPANY.address.city,
  `${COMPANY.address.state} ${COMPANY.address.pincode}`,
].join(", ");

/**
 * The same office, written the way a visitor needs it.
 *
 * The GST registration identifies the plot by survey number (No 32/2, 34/1);
 * the building standing on that plot is Innov8 inside Prestige Tech Platina.
 * Same address, two vocabularies — which is how the site ended up carrying four
 * spellings of one office (footer, privacy policy, about page and the Instagram
 * bio all disagreed, and the bio said Marathahalli, which is a different
 * suburb entirely).
 *
 * Use THIS one anywhere a human is trying to arrive: footer contact, the map
 * link, the about page. Use COMPANY_ADDRESS_LINE / _FULL anywhere the string is
 * matched against the GST certificate: invoices, the privacy policy's legal
 * entity block, payment-gateway and code-signing forms.
 *
 * Never invent a third wording. If one of these needs to change, change it here.
 */
export const COMPANY_VISITING_ADDRESS_LINE =
  "Innov8, Prestige Tech Platina, 11th Floor, No. 32/2, 34/1, Kadubeesanahalli, Bengaluru, Karnataka 560087";

/**
 * Google Business Profile for the Bengaluru office.
 *
 * The listing's durable identity is its CID: 0xcda22bfbd64e8128, decimal
 * 14817454084634607912. Everything else about a Maps URL is presentation — the
 * slug is regenerated from the business name, and the `?sa=X&ved=...&ictx=...`
 * parameters Google appends are search-result click tracking, which do not
 * belong in a page's markup or in an `sameAs` entity claim.
 *
 * The `?cid=` form is what Google Business Profile itself hands out and is the
 * shortest thing that cannot rot. If it ever stops resolving, the long form is:
 *
 *   https://www.google.com/maps/place/Coreframe+Compute+Labs+Private+Limited/data=!4m2!3m1!1s0x0:0xcda22bfbd64e8128
 *
 * One constant, one edit: the footer and the Organization schema both read it
 * from here.
 */
export const COMPANY_MAPS_URL = "https://maps.google.com/?cid=14817454084634607912";

/**
 * YouTube channel, created 30 Sep 2026 with the walkthrough as its first
 * upload. Listed in the GEO notes as a missing identity profile until then —
 * "what is Coreframe Cloud" returned five other companies, and each real
 * profile that resolves to us is one more thing tying the name to this
 * business rather than to a similarly-named one.
 *
 * Only add a profile here once it exists and resolves. A sameAs pointing at a
 * 404 is a broken identity claim, which is worse than a short list.
 */
/**
 * The Instagram profile. It was typed in the footer and again in the
 * layout's sameAs array, and the bio link hub dropped it entirely during the
 * rewrite because there was no constant to reach for. One name now.
 */
export const COMPANY_INSTAGRAM_URL = "https://www.instagram.com/coreframecloud/";

/** The handle on its own. People search the handle, not the word "Instagram". */
export const COMPANY_INSTAGRAM_HANDLE = "@coreframecloud";

/** The LinkedIn company page (owner 31 Oct 2026: follow links everywhere). */
export const COMPANY_LINKEDIN_URL = "https://www.linkedin.com/company/coreframe-cloud/";

export const COMPANY_YOUTUBE_URL = "https://www.youtube.com/@CoreframeCloud";

/** SaaSHub listing (live since Oct 2026; resolves 200, checked 1 Nov 2026). */
export const COMPANY_SAASHUB_URL = "https://www.saashub.com/coreframe-cloud";

/** Crunchbase company profile (created 2 Dec 2026; checked live the same day). */
export const COMPANY_CRUNCHBASE_URL = "https://www.crunchbase.com/organization/coreframe-cloud";

/** G2 product listing (submitted and approved 2 Dec 2026; checked live the same day).
 *  G2 also cross-publishes to Capterra, GetApp and Software Advice once they verify it. */
export const COMPANY_G2_URL = "https://www.g2.com/products/coreframe-cloud/reviews";

/** Full postal address, for legal pages and invoices. */
export const COMPANY_ADDRESS_FULL = [
  COMPANY.address.building,
  COMPANY.address.street,
  COMPANY.address.locality,
  COMPANY.address.city,
  COMPANY.address.district,
  `${COMPANY.address.state} ${COMPANY.address.pincode}`,
  COMPANY.address.country,
].join(", ");

/** Where customers can leave a public review (owner, 10 Dec 2026). Honest reviews only, no rewards. */
export const COMPANY_REVIEW_LINKS: { label: string; href: string }[] = [
  { label: "Review us on Google", href: "https://g.page/r/CSiBTtb7K6LNEAI/review" },
  { label: "Review us on SaaSHub", href: "https://www.saashub.com/coreframe-cloud" },
];
