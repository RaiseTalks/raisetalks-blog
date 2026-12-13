"use client";

import { startTransition, useActionState, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { mascotEntryAction } from "@/lib/forms/actions";
import { checkArtwork, isEmail, isHttpUrl, isPostUrl, type ImageProblem } from "@/lib/forms/mascot";
import { useNow } from "@/lib/clock";
import { contest, contestPhase, type mascotContest } from "@/content/marketing/mascotContest";
import { Honeypot } from "@/components/ui/Honeypot";
import { Checkbox, FileInput, Input } from "@/components/ui/Form";
import { Button } from "@/components/ui/Button";

type Copy = (typeof mascotContest)["enter"];
type Messages = (typeof mascotContest)["gallery"]["errors"];
type Field = "designerName" | "email" | "country" | "mascotName" | "personality" | "postUrl" | "portfolioUrl" | "image" | "confirms";
type Errors = Partial<Record<Field, string>>;
type Artwork = { status: "none" | "checking" } | { status: "ok"; width: number; height: number } | { status: "bad"; problem: ImageProblem };

/**
 * Mascot Contest entry form (same pattern as FeatureRequestForm): client checks first, then `mascotEntryAction`,
 * which uploads the artwork through a signed URL and files the entry for review (src/lib/forms/mascot.ts).
 * The artwork is checked against the entry specs as soon as it is chosen (type, size, square, 2000 px or more),
 * so nothing that would be refused is uploaded. After entries close the form gives way to a short notice.
 * The submit is dispatched by hand instead of through the form's `action`: React resets a form after its action,
 * and a designer whose upload fails must not lose a filled form and the chosen file.
 */
export function MascotEntryForm({ c, messages }: { c: Copy; messages: Messages }) {
  const f = c.form;
  const [result, formAction, isPending] = useActionState(mascotEntryAction, undefined);
  const [errors, setErrors] = useState<Errors>({});
  const [counts, setCounts] = useState({ mascotName: 0, personality: 0 });
  const [art, setArt] = useState<Artwork>({ status: "none" });
  const check = useRef(0);
  const now = useNow();

  if (now !== null && contestPhase(now) !== "entries") {
    return (
      <div role="status" className="flex flex-col gap-2 py-6 text-center">
        <p className="text-h3 text-headline">{c.closed.title}</p>
        <p className="text-body text-copy">{c.closed.text}</p>
      </div>
    );
  }

  const clear = (field: Field) => errors[field] && setErrors((x) => ({ ...x, [field]: undefined }));

  async function onImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    const id = ++check.current;
    clear("image");
    if (!file) return setArt({ status: "none" });
    setArt({ status: "checking" });
    const r = await checkArtwork(file);
    if (id !== check.current) return; // a newer file was chosen meanwhile
    setArt(r.ok ? { status: "ok", width: r.width, height: r.height } : { status: "bad", problem: r.problem });
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    const next: Errors = {};
    if (!value("designerName")) next.designerName = f.errors.designerName;
    if (!isEmail(value("email"))) next.email = f.errors.email;
    if (!value("country")) next.country = f.errors.country;
    if (!value("mascotName")) next.mascotName = f.errors.mascotName;
    if (!value("personality")) next.personality = f.errors.personality;
    if (!isPostUrl(value("postUrl"))) next.postUrl = f.errors.postUrl;
    if (value("portfolioUrl") && !isHttpUrl(value("portfolioUrl"))) next.portfolioUrl = f.errors.portfolioUrl;
    if (art.status === "none") next.image = f.errors.imageMissing;
    else if (art.status === "checking") next.image = f.imageChecking;
    else if (art.status === "bad") next.image = f.errors[art.problem];
    if (!(data.get("follows") && data.get("original") && data.get("acceptsRules"))) next.confirms = f.errors.confirms;
    setErrors(next);
    if (Object.keys(next).length > 0) return; // invalid: don't submit
    startTransition(() => formAction(data));
  }

  const counter = (n: number, max: number) => f.counter.replace("{n}", String(n)).replace("{max}", String(max));
  const imageError = errors.image ?? (art.status === "bad" ? f.errors[art.problem] : undefined);
  const imageHint = art.status === "ok" ? f.imageOk.replace("{w}", String(art.width)).replace("{h}", String(art.height)) : art.status === "checking" ? f.imageChecking : f.imageHint;
  const serverError = result && !result.ok ? (messages[result.code] ?? messages.generic) : null;

  return (
    <AnimatePresence mode="wait" initial={false}>
      {result?.ok ? (
        <motion.div key="done" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} role="status" className="flex flex-col gap-2 py-6 text-center">
          <p className="text-h3 text-headline">{f.success.title}</p>
          <p className="text-body text-copy">{f.success.text}</p>
        </motion.div>
      ) : (
        <motion.form key="form" onSubmit={onSubmit} noValidate exit={{ opacity: 0 }} className="flex flex-col gap-6">
          <Honeypot />
          <div className="grid gap-6 tablet:grid-cols-2">
            <Input label={f.designerName} name="designerName" autoComplete="name" maxLength={100} required hint={f.designerNameHint} error={errors.designerName} onChange={() => clear("designerName")} />
            <Input label={f.email} name="email" type="email" autoComplete="email" maxLength={254} required hint={f.emailHint} error={errors.email} onChange={() => clear("email")} />
          </div>
          <div className="grid gap-6 tablet:grid-cols-2">
            <Input label={f.country} name="country" autoComplete="country-name" maxLength={60} required error={errors.country} onChange={() => clear("country")} />
            <Input
              label={f.mascotName}
              name="mascotName"
              maxLength={contest.entry.nameMax}
              required
              hint={counter(counts.mascotName, contest.entry.nameMax)}
              error={errors.mascotName}
              onChange={(e) => { setCounts((x) => ({ ...x, mascotName: e.target.value.length })); clear("mascotName"); }}
            />
          </div>
          <Input
            label={f.personality}
            name="personality"
            maxLength={contest.entry.personalityMax}
            required
            hint={counter(counts.personality, contest.entry.personalityMax)}
            error={errors.personality}
            onChange={(e) => { setCounts((x) => ({ ...x, personality: e.target.value.length })); clear("personality"); }}
          />
          <Input label={f.postUrl} name="postUrl" type="url" inputMode="url" maxLength={500} required hint={f.postUrlHint} error={errors.postUrl} onChange={() => clear("postUrl")} />
          <Input label={f.portfolioUrl} name="portfolioUrl" type="url" inputMode="url" maxLength={500} error={errors.portfolioUrl} onChange={() => clear("portfolioUrl")} />
          <FileInput label={f.image} name="image" accept={contest.entry.types.join(",")} required hint={imageHint} error={imageError} onChange={onImage} />
          <fieldset className="flex flex-col gap-3">
            <Checkbox name="follows" label={f.confirmFollow} className="items-start [&>span:first-child]:mt-0.5" onChange={() => clear("confirms")} />
            <Checkbox name="original" label={f.confirmOriginal} className="items-start [&>span:first-child]:mt-0.5" onChange={() => clear("confirms")} />
            <Checkbox
              name="acceptsRules"
              label={
                <span>
                  {f.confirmRules.before}{" "}
                  <a href={`${contest.rulesPath}/`} target="_blank" rel="noopener" className="font-medium text-brand-light-blue underline underline-offset-2 hover:text-accent-hover">{f.confirmRules.link}</a>
                  {f.confirmRules.after}
                </span>
              }
              className="items-start [&>span:first-child]:mt-0.5"
              onChange={() => clear("confirms")}
            />
            {errors.confirms && <p className="text-footnote text-bad" role="alert">{errors.confirms}</p>}
          </fieldset>
          {serverError && <p className="text-footnote text-bad" role="alert">{serverError}</p>}
          <Button type="submit" variant="primary" size="lg" fullWidth disabled={isPending}>
            {isPending ? f.sending : f.submit}
          </Button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
