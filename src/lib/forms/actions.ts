// Form handlers for useActionState. Plain async functions that run in the browser: the site is a static
// export, so there are no server actions; delivery is in supabase.ts.

import { forms } from "./index";
import { mascot } from "./mascot";
import { FEATURE_PRIORITIES, FEATURE_TYPES, type ContactInput, type FeatureRequestInput, type FormResult, type MascotResult } from "./types";

const TOPICS: ContactInput["topic"][] = ["general", "demo", "co-host", "pitch-competition"];

const text = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
};

export async function subscribeAction(
  _prev: FormResult | undefined,
  formData: FormData,
): Promise<FormResult> {
  return forms.subscribe(text(formData, "email"), { magnet: text(formData, "magnet") || undefined, website: text(formData, "website") });
}

export async function contactAction(
  _prev: FormResult | undefined,
  formData: FormData,
): Promise<FormResult> {
  const topic = text(formData, "topic") as ContactInput["topic"];
  return forms.contact({
    topic: TOPICS.includes(topic) ? topic : "general",
    name: text(formData, "name"),
    email: text(formData, "email"),
    message: text(formData, "message") || undefined,
  });
}

export async function featureRequestAction(
  _prev: FormResult | undefined,
  formData: FormData,
): Promise<FormResult> {
  const type = text(formData, "type") as FeatureRequestInput["type"];
  const priority = text(formData, "priority") as FeatureRequestInput["priority"];
  return forms.featureRequest({
    name: text(formData, "name") || undefined,
    email: text(formData, "email"),
    type: FEATURE_TYPES.includes(type) ? type : "enhancement",
    priority: FEATURE_PRIORITIES.includes(priority) ? priority : "medium",
    description: text(formData, "description"),
    useCase: text(formData, "useCase") || undefined,
    website: text(formData, "website"),
  });
}

/** Mascot Contest entry form: uploads the artwork and files the entry for review (mascot.ts). */
export async function mascotEntryAction(
  _prev: MascotResult<{ slug: string }> | undefined,
  formData: FormData,
): Promise<MascotResult<{ slug: string }>> {
  const image = formData.get("image");
  return mascot.submitEntry({
    designerName: text(formData, "designerName"),
    email: text(formData, "email"),
    country: text(formData, "country"),
    mascotName: text(formData, "mascotName"),
    personality: text(formData, "personality"),
    postUrl: text(formData, "postUrl"),
    portfolioUrl: text(formData, "portfolioUrl") || undefined,
    image: image instanceof File && image.size > 0 ? image : null,
    follows: formData.get("follows") === "on",
    original: formData.get("original") === "on",
    acceptsRules: formData.get("acceptsRules") === "on",
    website: text(formData, "website"),
  });
}

/** Mascot Contest vote dialog: asks for the confirmation email. `entry` = the entry's slug (hidden field). */
export async function mascotVoteAction(
  _prev: (MascotResult & { email?: string }) | undefined,
  formData: FormData,
): Promise<MascotResult & { email?: string }> {
  const email = text(formData, "email");
  const result = await mascot.vote(text(formData, "entry"), email, text(formData, "website"));
  return { ...result, email };
}
