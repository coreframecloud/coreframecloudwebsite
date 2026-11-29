/**
 * "What will you use it for?" — the optional sign-up dropdown (owner approved
 * 29 Nov 2026). Keys are stored on the account by the API
 * (coreframe-control-plane apps/api/app/services/signup_use_case.py, which
 * keeps the same list) and reported in the admin console. An unknown key is
 * stored as nothing, never an error, so a key added here before the API knows
 * it simply goes unrecorded. Keep both lists in step.
 */
export const USE_CASES: ReadonlyArray<{ key: string; label: string }> = [
  { key: "architecture_viz", label: "Architecture & visualisation" },
  { key: "interior_design", label: "Interior design" },
  { key: "mep_hvac_cfd", label: "MEP / HVAC / CFD" },
  { key: "animation_vfx_3d", label: "3D, animation & VFX" },
  { key: "video_editing", label: "Video editing & motion graphics" },
  { key: "game_development", label: "Game development" },
  { key: "product_mech_cad", label: "Product & mechanical design (CAD)" },
  { key: "fea_structural", label: "Structural / FEA analysis" },
  { key: "ai_ml", label: "AI / machine learning" },
  { key: "generative_ai", label: "Generative AI (Stable Diffusion, ComfyUI)" },
  { key: "survey_gis_photogrammetry", label: "Survey, GIS & photogrammetry" },
  { key: "jewellery_fashion_cad", label: "Jewellery & fashion design" },
  { key: "automotive_industrial", label: "Automotive & industrial design" },
  { key: "real_estate_marketing", label: "Real estate marketing & walkthroughs" },
  { key: "research_academic", label: "Research & academic" },
  { key: "medical_dental", label: "Medical / dental 3D" },
  { key: "student", label: "Student (any field)" },
  { key: "other", label: "Something else" },
];

const KEYS = new Set(USE_CASES.map((u) => u.key));

/** A known key, or undefined (so JSON.stringify leaves the field out). */
export function toUseCaseKey(value: unknown): string | undefined {
  return typeof value === "string" && KEYS.has(value) ? value : undefined;
}
