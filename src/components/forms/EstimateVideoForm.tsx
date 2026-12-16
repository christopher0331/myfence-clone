"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AddressAutocomplete } from "@/components/ui/AddressAutocomplete";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useFormBotGate } from "@/hooks/useFormBotGate";
import { SmsSubmitDisclosure } from "@/components/forms/SmsSubmitDisclosure";
import OptimizedImage from "@/components/OptimizedImage";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  CheckCircle2,
  HelpCircle,
  Home,
  Loader2,
  MapPin,
  Search,
  Sparkles,
  Upload,
  User,
  Users,
} from "lucide-react";
import {
  buildSourcePage,
  deriveFormSku,
  getLeadAttribution,
  trackFormSubmit,
  trackLeadSubmitAttempt,
} from "@/lib/analytics";
import { SUBMIT_DISCLOSURE_CONSENT } from "@/lib/leads";
import { leadSubmitBlockReason, leadSubmitWarnings, shouldDeliverLead } from "@/lib/leadSubmitPolicy";
import { estimateChoiceBlock, estimateLeadBlock, estimateVideoBlock, NOT_SURE_FENCE_STYLE } from "@/lib/estimateVideoPolicy";
import { HOW_FOUND_OPTIONS, howFoundLabels } from "@/data/estimateHowFound";
import { publishedFenceStyles, publishedFenceStyleTitles } from "@/data/publishedFenceStyles";

const FORM_KEY = "contact-video-estimate";
const BUTTON_LABEL = "Send My Video";

const FOUND_ICONS = {
  google: Search,
  sign: MapPin,
  neighbor: Users,
  nextdoor: Home,
  other: HelpCircle,
} as const;

const STATE_CODES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","DC","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME",
  "MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI",
  "SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY",
];

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  note: string;
};

const EMPTY: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "WA",
  zip: "",
  note: "",
};

export function EstimateVideoForm({ onsite }: { onsite?: React.ReactNode }) {
  const { toast } = useToast();
  const botGate = useFormBotGate("estimate-video-");
  const [step, setStep] = useState(1);
  const [showOnsite, setShowOnsite] = useState(false);
  const [formData, setFormData] = useState<FormState>(EMPTY);
  const [addressValid, setAddressValid] = useState(false);
  const [howFound, setHowFound] = useState("");
  const [fenceStyle, setFenceStyle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [statusLine, setStatusLine] = useState("");
  const skipScroll = useRef(true);

  useEffect(() => {
    if (skipScroll.current) {
      skipScroll.current = false;
      return;
    }
    document.getElementById("estimate-video")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [step]);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const finishSuccess = () => {
    trackFormSubmit(FORM_KEY, { formType: "contact" });
    setIsSubmitted(true);
    toast({
      title: "Video sent",
      description: "We'll use your backyard video to prepare an estimate.",
    });
  };

  const goToContactStep = () => setStep(2);

  const goToChoices = () => {
    const warnings = leadSubmitWarnings({
      address: formData.address,
      addressFromPlaces: addressValid,
    });
    const gate = shouldDeliverLead({ address: formData.address, requireAddress: true });
    const leadProblem = estimateLeadBlock(formData);
    trackLeadSubmitAttempt(FORM_KEY, {
      formType: "contact",
      warnings,
      blocked: !gate.ok || Boolean(leadProblem),
      blockReason: leadSubmitBlockReason(gate) ?? leadProblem ?? undefined,
    });
    if (!gate.ok || leadProblem) {
      toast({
        title: "Check your contact details",
        description: leadProblem || "Please enter your property address.",
        variant: "destructive",
      });
      return;
    }
    if (!formData.city.trim() || !formData.zip.trim()) {
      toast({
        title: "Check your contact details",
        description: "City and ZIP are required.",
        variant: "destructive",
      });
      return;
    }
    setStep(3);
  };

  const goToVideo = () => {
    const choiceProblem = estimateChoiceBlock(
      { fenceStyle, howFound },
      { styles: publishedFenceStyleTitles(), found: howFoundLabels() },
    );
    if (choiceProblem) {
      toast({ title: "Choose both", description: choiceProblem, variant: "destructive" });
      return;
    }
    setStep(4);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step !== 4) return;
    const warnings = leadSubmitWarnings({
      address: formData.address,
      addressFromPlaces: addressValid,
    });
    const gate = shouldDeliverLead({ address: formData.address, requireAddress: true });
    const videoProblem = file
      ? estimateVideoBlock({
          contentType: file.type,
          filename: file.name,
          size: file.size,
        })
      : "Choose a video of your backyard.";
    const leadProblem = estimateLeadBlock(formData);
    const choiceProblem = estimateChoiceBlock(
      { fenceStyle, howFound },
      { styles: publishedFenceStyleTitles(), found: howFoundLabels() },
    );
    trackLeadSubmitAttempt(FORM_KEY, {
      formType: "contact",
      warnings,
      blocked: !gate.ok || Boolean(videoProblem) || Boolean(leadProblem) || Boolean(choiceProblem),
      blockReason: leadSubmitBlockReason(gate) ?? videoProblem ?? leadProblem ?? choiceProblem ?? undefined,
    });
    if (!gate.ok || leadProblem) {
      toast({
        title: "Check your contact details",
        description: leadProblem || "Please enter your property address.",
        variant: "destructive",
      });
      setStep(2);
      return;
    }
    if (choiceProblem) {
      toast({ title: "Choose both", description: choiceProblem, variant: "destructive" });
      setStep(3);
      return;
    }
    if (videoProblem || !file) {
      toast({
        title: "Video needed",
        description: videoProblem || "Choose a video of your backyard.",
        variant: "destructive",
      });
      return;
    }
    if (botGate.shouldFakeSuccess()) {
      setIsSubmitted(true);
      toast({
        title: "Video sent",
        description: "We'll use your backyard video to prepare an estimate.",
      });
      return;
    }

    setIsSubmitting(true);
    setStatusLine("Preparing your video…");
    const sourcePage = buildSourcePage(FORM_KEY);
    const attribution = getLeadAttribution(FORM_KEY);
    const gateFields = botGate.getFields();
    const contact = {
      ...formData,
      city: formData.city,
      state: formData.state,
      zip: formData.zip,
      fenceStyle,
      howFound,
      ...SUBMIT_DISCLOSURE_CONSENT,
      sourcePage,
      site: attribution.site,
      formId: attribution.formId,
      formSku: deriveFormSku(),
      originPage: attribution.originPage,
      ...gateFields,
    };

    try {
      const startRes = await fetch("/api/estimate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "start",
          ...contact,
          filename: file.name,
          contentType: file.type,
          size: file.size,
        }),
      });
      const startBody = (await startRes.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        videoId?: string;
        uploadToken?: string;
        uploadUrl?: string;
        contentType?: string;
      } | null;

      if (!startRes.ok || !startBody?.ok) {
        throw new Error(startBody?.error || "Could not start the upload.");
      }
      if (!startBody.uploadUrl || !startBody.videoId || !startBody.uploadToken) {
        finishSuccess();
        return;
      }

      setStatusLine("Uploading your video…");
      const put = await fetch(startBody.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": startBody.contentType || file.type || "application/octet-stream" },
        body: file,
      });
      if (!put.ok) {
        throw new Error("The video upload was interrupted. Please try again.");
      }

      setStatusLine("Sending your details…");
      let completeBody: { ok?: boolean; error?: string; retryable?: boolean } | null = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        const completeRes = await fetch("/api/estimate-video", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "complete",
            videoId: startBody.videoId,
            uploadToken: startBody.uploadToken,
            ...contact,
          }),
        });
        completeBody = (await completeRes.json().catch(() => null)) as {
          ok?: boolean;
          error?: string;
          retryable?: boolean;
        } | null;
        if (completeBody?.ok) break;
        if (!completeBody?.retryable || attempt === 1) break;
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
      if (!completeBody?.ok) {
        throw new Error(completeBody?.error || "Could not finish sending your video.");
      }
      finishSuccess();
    } catch (err) {
      const description = err instanceof Error ? err.message : "Please try again.";
      toast({ title: "Video not sent", description, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
      setStatusLine("");
    }
  };

  if (showOnsite) {
    return (
      <div id="estimate-video">
        <button
          type="button"
          onClick={() => setShowOnsite(false)}
          className="mb-4 inline-flex items-center text-sm font-medium text-primary"
        >
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back
        </button>
        {onsite}
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="rounded-lg border bg-card p-6 shadow-sm">
        <CheckCircle2 className="h-12 w-12 text-green-600 mb-3" aria-hidden="true" />
        <h2 className="text-2xl font-semibold mb-2">Video received</h2>
        <p className="text-muted-foreground">
          Thanks. We'll watch your backyard video and follow up with an estimate.
        </p>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div id="estimate-video">
        <PathStep onUpload={goToContactStep} onOnsite={() => setShowOnsite(true)} />
      </div>
    );
  }

  return (
    <div id="estimate-video" className="rounded-lg border bg-card p-6 shadow-sm">
      {step === 2 ? (
        <ContactStep
          formData={formData}
          onChange={onChange}
          setAddress={(address) => setFormData((prev) => ({ ...prev, address }))}
          setAddressValid={setAddressValid}
          onBack={() => setStep(1)}
          onNext={goToChoices}
        />
      ) : null}
      {step === 3 ? (
        <ChoiceStep
          howFound={howFound}
          fenceStyle={fenceStyle}
          onHowFound={setHowFound}
          onFenceStyle={setFenceStyle}
          onBack={() => setStep(2)}
          onNext={goToVideo}
        />
      ) : null}
      {step === 4 ? (
        <VideoStep
          trap={botGate.trap}
          note={formData.note}
          onChange={onChange}
          onFile={setFile}
          isSubmitting={isSubmitting}
          statusLine={statusLine}
          onSubmit={onSubmit}
          onBack={() => setStep(3)}
        />
      ) : null}
    </div>
  );
}

function PathStep({ onUpload, onOnsite }: { onUpload: () => void; onOnsite: () => void }) {
  return (
    <div>
      <h2 className="text-center text-4xl font-bold tracking-tight">Get an Estimate</h2>
      <p className="mt-3 text-center text-sm uppercase tracking-wide text-muted-foreground">
        You will receive a response from us within 1 business day
      </p>
      <div className="mt-8 grid grid-cols-1 items-stretch gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={onOnsite}
          className="order-2 rounded-xl border bg-background p-6 text-center shadow-sm transition-colors hover:border-primary md:order-1"
        >
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <User className="h-7 w-7" aria-hidden="true" />
          </span>
          <span className="mt-4 block text-xl font-semibold">On-site</span>
          <span className="mt-2 block text-sm text-muted-foreground">Prefer a classic experience?</span>
          <span className="mt-1 block text-sm text-muted-foreground">
            A fence estimator can visit your home to review your project in person.
          </span>
          <span className="mt-5 inline-flex rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
            Schedule Appointment →
          </span>
        </button>
        <Link
          href="/fence-genius"
          className="relative z-10 order-1 flex flex-col rounded-xl border-2 border-primary bg-background p-8 text-center shadow-glow md:order-2 md:scale-105"
        >
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Sparkles className="h-8 w-8" aria-hidden="true" />
          </span>
          <span className="mt-4 block text-2xl font-bold">Fence Genius</span>
          <span className="mt-2 block text-sm text-muted-foreground">
            Our patented fence construction technology. It plans the fence before we build it, so the finished fence matches the plan.
          </span>
          <span className="mt-5 inline-flex justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
            See Fence Genius →
          </span>
        </Link>
        <button
          type="button"
          onClick={onUpload}
          className="order-3 rounded-xl border bg-background p-6 text-center shadow-sm transition-colors hover:border-primary"
        >
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <Upload className="h-7 w-7" aria-hidden="true" />
          </span>
          <span className="mt-4 block text-xl font-semibold">Upload a Video</span>
          <span className="mt-2 block text-sm text-muted-foreground">
            This is the easiest and fastest way to get an estimate. Send a short video of your backyard, and we'll follow up within 1–3 business days.
          </span>
          <span className="mt-5 inline-flex rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
            Upload your Video →
          </span>
        </button>
      </div>
    </div>
  );
}

function ContactStep({
  formData,
  onChange,
  setAddress,
  setAddressValid,
  onBack,
  onNext,
}: {
  formData: FormState;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  setAddress: (value: string) => void;
  setAddressValid: (valid: boolean) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onNext();
      }}
      className="space-y-4"
    >
      <h2 className="text-3xl font-bold tracking-tight">Let's see if we build in your area.</h2>
      <p className="text-muted-foreground">Enter your project address. We'll confirm coverage and move to the next step.</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="estimate-firstName">First Name</Label>
          <Input id="estimate-firstName" name="firstName" value={formData.firstName} onChange={onChange} required autoComplete="given-name" maxLength={100} />
        </div>
        <div>
          <Label htmlFor="estimate-lastName">Last Name</Label>
          <Input id="estimate-lastName" name="lastName" value={formData.lastName} onChange={onChange} required autoComplete="family-name" maxLength={100} />
        </div>
      </div>
      <div>
        <Label htmlFor="estimate-address">Address</Label>
        <AddressAutocomplete
          id="estimate-address"
          value={formData.address}
          onChange={setAddress}
          onValidChange={setAddressValid}
          required
          placeholder="123 Main St, Seattle, WA"
        />
        <p className="mt-1 text-xs text-muted-foreground">Type your address. Suggestions help, but a typed address still submits.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="estimate-city">City</Label>
          <Input id="estimate-city" name="city" value={formData.city} onChange={onChange} required autoComplete="address-level2" maxLength={80} />
        </div>
        <div>
          <Label htmlFor="estimate-state">State</Label>
          <select
            id="estimate-state"
            name="state"
            value={formData.state}
            onChange={onChange}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {STATE_CODES.map((code) => (
              <option key={code} value={code}>{code}</option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="estimate-zip">ZIP / Postal code</Label>
          <Input id="estimate-zip" name="zip" value={formData.zip} onChange={onChange} required autoComplete="postal-code" inputMode="numeric" maxLength={10} />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="estimate-phone">Phone Number</Label>
          <Input id="estimate-phone" name="phone" type="tel" value={formData.phone} onChange={onChange} required autoComplete="tel" inputMode="tel" maxLength={20} />
        </div>
        <div>
          <Label htmlFor="estimate-email">Email</Label>
          <Input id="estimate-email" name="email" type="email" value={formData.email} onChange={onChange} required autoComplete="email" inputMode="email" maxLength={255} />
        </div>
      </div>
      <StepNav onBack={onBack} nextLabel="Next →" />
    </form>
  );
}

function ChoiceStep({
  howFound,
  fenceStyle,
  onHowFound,
  onFenceStyle,
  onBack,
  onNext,
}: {
  howFound: string;
  fenceStyle: string;
  onHowFound: (value: string) => void;
  onFenceStyle: (value: string) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onNext();
      }}
      className="mt-2 space-y-6"
    >
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">How did you find us?</h2>
        <div role="radiogroup" aria-label="How did you find us?" className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {HOW_FOUND_OPTIONS.map((option) => {
            const Icon = FOUND_ICONS[option.id];
            const selected = howFound === option.label;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onHowFound(option.label)}
                className={cn(
                  "flex min-h-24 flex-col items-center justify-center gap-2 rounded-xl border bg-background p-3 text-center text-sm font-medium",
                  selected ? "border-primary ring-2 ring-primary" : "hover:border-primary/60",
                )}
              >
                <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Which fence style?</h2>
        <p className="mt-2 text-sm text-muted-foreground">Tap a picture. You can say you're not sure.</p>
        <div role="radiogroup" aria-label="Fence style" className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {publishedFenceStyles.map((style) => {
            const selected = fenceStyle === style.title;
            return (
              <button
                key={style.link}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onFenceStyle(style.title)}
                className={cn(
                  "overflow-hidden rounded-xl border bg-background text-left",
                  selected ? "border-primary ring-2 ring-primary" : "hover:border-primary/60",
                )}
              >
                <OptimizedImage
                  src={style.img}
                  alt=""
                  loading="eager"
                  className="aspect-[4/3] h-auto w-full object-cover"
                />
                <span className="block px-2 py-2 text-sm font-medium leading-tight">{style.title}</span>
              </button>
            );
          })}
          <button
            type="button"
            role="radio"
            aria-checked={fenceStyle === NOT_SURE_FENCE_STYLE}
            onClick={() => onFenceStyle(NOT_SURE_FENCE_STYLE)}
            className={cn(
              "flex min-h-28 flex-col items-center justify-center gap-2 rounded-xl border bg-background p-3 text-center text-sm font-medium",
              fenceStyle === NOT_SURE_FENCE_STYLE ? "border-primary ring-2 ring-primary" : "hover:border-primary/60",
            )}
          >
            <HelpCircle className="h-7 w-7 text-primary" aria-hidden="true" />
            I'm not sure
          </button>
        </div>
      </div>
      <StepNav onBack={onBack} nextLabel="Next →" />
    </form>
  );
}

function VideoStep({
  trap,
  note,
  onChange,
  onFile,
  isSubmitting,
  statusLine,
  onSubmit,
  onBack,
}: {
  trap: React.ReactNode;
  note: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  onFile: (file: File | null) => void;
  isSubmitting: boolean;
  statusLine: string;
  onSubmit: (event: React.FormEvent) => void;
  onBack: () => void;
}) {
  return (
    <form onSubmit={onSubmit} className="relative mt-2 space-y-4">
      {trap}
      <h2 className="text-2xl font-semibold tracking-tight">Send your backyard video</h2>
      <p className="text-muted-foreground">
        A short walk through the yard is enough. The file stays with your request and is not added to our public project gallery.
      </p>
      <div>
        <Label htmlFor="estimate-video-file">Backyard video</Label>
        <Input
          id="estimate-video-file"
          name="video"
          type="file"
          accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
          className="h-auto cursor-pointer"
          required
          disabled={isSubmitting}
          onChange={(event) => onFile(event.target.files?.[0] ?? null)}
        />
        <p className="mt-1 text-xs text-muted-foreground">MP4, MOV, or WebM. Up to 200 MB.</p>
      </div>
      <div>
        <Label htmlFor="estimate-note">Note (optional)</Label>
        <Textarea
          id="estimate-note"
          name="note"
          value={note}
          onChange={onChange}
          rows={3}
          maxLength={1000}
          disabled={isSubmitting}
          placeholder="Gate location, slope, or anything we should watch for."
        />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="button" variant="outline" onClick={onBack} disabled={isSubmitting}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <Button type="submit" variant="hero" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {statusLine || "Sending…"}
            </>
          ) : (
            BUTTON_LABEL
          )}
        </Button>
      </div>
      <SmsSubmitDisclosure buttonLabel="Send My Video" />
    </form>
  );
}

function StepNav({ onBack, nextLabel }: { onBack: () => void; nextLabel: string }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <Button type="submit" variant="hero" className="rounded-full">{nextLabel}</Button>
      <button type="button" onClick={onBack} className="inline-flex items-center text-sm font-medium text-primary">
        <ArrowLeft className="mr-1 h-4 w-4" />
        Back
      </button>
    </div>
  );
}
