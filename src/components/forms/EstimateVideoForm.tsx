"use client";

import { useState } from "react";
import { AddressAutocomplete } from "@/components/ui/AddressAutocomplete";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useFormBotGate } from "@/hooks/useFormBotGate";
import { SmsSubmitDisclosure } from "@/components/forms/SmsSubmitDisclosure";
import { CheckCircle2, Loader2 } from "lucide-react";
import {
  buildSourcePage,
  deriveFormSku,
  getLeadAttribution,
  trackFormSubmit,
  trackLeadSubmitAttempt,
} from "@/lib/analytics";
import { SUBMIT_DISCLOSURE_CONSENT } from "@/lib/leads";
import { leadSubmitBlockReason, leadSubmitWarnings, shouldDeliverLead } from "@/lib/leadSubmitPolicy";
import { estimateLeadBlock, estimateVideoBlock } from "@/lib/estimateVideoPolicy";

const FORM_KEY = "contact-video-estimate";
const BUTTON_LABEL = "Send My Video";

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  note: string;
};

const EMPTY: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  note: "",
};

export function EstimateVideoForm() {
  const { toast } = useToast();
  const botGate = useFormBotGate("estimate-video-");
  const [formData, setFormData] = useState<FormState>(EMPTY);
  const [addressValid, setAddressValid] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [statusLine, setStatusLine] = useState("");

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
    trackLeadSubmitAttempt(FORM_KEY, {
      formType: "contact",
      warnings,
      blocked: !gate.ok || Boolean(videoProblem) || Boolean(leadProblem),
      blockReason: leadSubmitBlockReason(gate) ?? videoProblem ?? leadProblem ?? undefined,
    });
    if (!gate.ok || leadProblem) {
      toast({
        title: "Check your contact details",
        description: leadProblem || "Please enter your property address.",
        variant: "destructive",
      });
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

  return (
    <div id="estimate-video" className="rounded-lg border bg-card p-6 shadow-sm">
      <h2 className="text-2xl font-semibold tracking-tight">Get an Estimate</h2>
      <p className="mt-2 text-muted-foreground">
        Record a short walk through your backyard and send it to us. We use that video to
        price the fence. It stays with your request and is not added to our public project gallery.
      </p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4 relative">
        {botGate.trap}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="estimate-firstName">First Name</Label>
            <Input
              id="estimate-firstName"
              name="firstName"
              value={formData.firstName}
              onChange={onChange}
              required
              autoComplete="given-name"
              maxLength={100}
              disabled={isSubmitting}
            />
          </div>
          <div>
            <Label htmlFor="estimate-lastName">Last Name</Label>
            <Input
              id="estimate-lastName"
              name="lastName"
              value={formData.lastName}
              onChange={onChange}
              required
              autoComplete="family-name"
              maxLength={100}
              disabled={isSubmitting}
            />
          </div>
        </div>
        <div>
          <Label htmlFor="estimate-email">Email</Label>
          <Input
            id="estimate-email"
            name="email"
            type="email"
            value={formData.email}
            onChange={onChange}
            required
            autoComplete="email"
            inputMode="email"
            maxLength={255}
            disabled={isSubmitting}
          />
        </div>
        <div>
          <Label htmlFor="estimate-phone">Phone</Label>
          <Input
            id="estimate-phone"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={onChange}
            required
            autoComplete="tel"
            inputMode="tel"
            maxLength={20}
            disabled={isSubmitting}
          />
        </div>
        <div>
          <Label htmlFor="estimate-address">Address</Label>
          <AddressAutocomplete
            id="estimate-address"
            value={formData.address}
            onChange={(val) => setFormData((prev) => ({ ...prev, address: val }))}
            onValidChange={setAddressValid}
            required
            placeholder="123 Main St, Seattle, WA"
          />
        </div>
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
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
          <p className="mt-1 text-xs text-muted-foreground">MP4, MOV, or WebM. Up to 200 MB.</p>
        </div>
        <div>
          <Label htmlFor="estimate-note">Note (optional)</Label>
          <Textarea
            id="estimate-note"
            name="note"
            value={formData.note}
            onChange={onChange}
            rows={3}
            maxLength={1000}
            disabled={isSubmitting}
            placeholder="Gate location, slope, or anything we should watch for."
          />
        </div>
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
        <SmsSubmitDisclosure buttonLabel="Send My Video" />
      </form>
    </div>
  );
}
