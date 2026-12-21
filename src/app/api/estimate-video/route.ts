import { NextResponse } from "next/server";
import { forwardSupabaseFunction } from "../_lib/forwardSupabaseFunction";
import { deliverWebsiteLead } from "../_lib/deliverWebsiteLead";
import { fakeLeadSuccess, guardLeadRequest } from "../_lib/guardLeadRequest";
import { trySupabaseAdmin } from "../_lib/supabaseAdmin";
import { crmFailureNotice } from "@/lib/leads";
import { howFoundLabels } from "@/data/estimateHowFound";
import { publishedFenceStyleTitles } from "@/data/publishedFenceStyles";
import {
  ESTIMATE_VIDEO_BUCKET,
  ESTIMATE_VIDEO_TYPES,
  estimateChoiceBlock,
  estimateLeadBlock,
  estimateVideoBlock,
  estimateVideoObjectPath,
  resolveEstimateVideoType,
  safeOriginalFilename,
} from "@/lib/estimateVideoPolicy";

/**
 * Backyard estimate video.
 *
 * 1. POST { action: "start", contact fields, filename, contentType, size }
 *    Opens a signed upload straight to the private `estimate-videos` bucket.
 * 2. The browser PUTs the bytes to `uploadUrl`. They never pass through this route.
 * 3. POST { action: "complete", videoId, uploadToken, ...same contact fields }
 *    Confirms the object, then creates the CRM customer through the existing
 *    website-lead webhook and stores that customer id on the video row.
 *
 * Files stay in the private website bucket. They are not published to the
 * public project gallery.
 */

const SIGNED_UPLOAD_SECONDS = 60 * 60 * 2;
const STAFF_LINK_SECONDS = 60 * 60 * 24 * 7;

const NOT_READY = "Video storage is not ready yet. Please call (253) 455-1885.";

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status });
}

function tokensMatch(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  if (x.length === 0 || x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

function textField(body: Record<string, unknown>, key: string): string {
  const value = body[key];
  return typeof value === "string" ? value.trim() : "";
}

function leadFields(body: Record<string, unknown>) {
  return {
    firstName: textField(body, "firstName"),
    lastName: textField(body, "lastName"),
    email: textField(body, "email"),
    phone: textField(body, "phone"),
    address: textField(body, "address"),
    city: textField(body, "city").slice(0, 80),
    state: textField(body, "state").slice(0, 20),
    zip: textField(body, "zip").slice(0, 10),
    note: textField(body, "note").slice(0, 1000),
    fenceStyle: textField(body, "fenceStyle").slice(0, 120),
    howFound: textField(body, "howFound").slice(0, 80),
  };
}

type VideoRow = {
  id: string;
  status: string;
  storage_path: string;
  content_type: string;
  upload_token: string;
  crm_customer_id: string | null;
  email_sent: boolean;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string | null;
  state: string | null;
  zip: string | null;
  note: string | null;
  fence_style: string | null;
  how_found: string | null;
};

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: "Invalid JSON" }, 400);
  }

  const gate = await guardLeadRequest(req, body);
  if (gate.blocked) return fakeLeadSuccess();

  const action = textField(body, "action");
  if (action === "start") return startUpload(body);
  if (action === "complete") return completeUpload(body);
  return json({ ok: false, error: "Unknown action" }, 400);
}

async function startUpload(body: Record<string, unknown>) {
  const lead = leadFields(body);
  const leadError = estimateLeadBlock(lead);
  if (leadError) return json({ ok: false, error: leadError });
  if (!lead.city || !lead.zip) return json({ ok: false, error: "City and ZIP are required." });
  const choiceError = estimateChoiceBlock(
    { fenceStyle: lead.fenceStyle, howFound: lead.howFound },
    { styles: publishedFenceStyleTitles(), found: howFoundLabels() },
  );
  if (choiceError) return json({ ok: false, error: choiceError });

  const filename = textField(body, "filename");
  const rawType = textField(body, "contentType");
  const size = typeof body.size === "number" ? body.size : Number(body.size);
  const videoError = estimateVideoBlock({ contentType: rawType, filename, size });
  if (videoError) return json({ ok: false, error: videoError });

  const contentType = resolveEstimateVideoType(rawType, filename);
  if (!contentType) return json({ ok: false, error: "Use an MP4, MOV, or WebM video." });

  const admin = trySupabaseAdmin();
  if (!admin) {
    console.error("[estimate-video] SUPABASE_SERVICE_ROLE_KEY is not set");
    return json({ ok: false, error: NOT_READY });
  }

  const videoId = crypto.randomUUID();
  const storagePath = estimateVideoObjectPath(videoId, contentType);
  if (!storagePath) return json({ ok: false, error: NOT_READY });

  const uploadToken = crypto.randomUUID();
  const { error: insertError } = await admin.from("estimate_videos").insert({
    id: videoId,
    storage_path: storagePath,
    original_filename: safeOriginalFilename(filename),
    content_type: contentType,
    file_size: size,
    status: "pending_upload",
    upload_token: uploadToken,
    first_name: lead.firstName,
    last_name: lead.lastName,
    email: lead.email,
    phone: lead.phone,
    address: lead.address,
    city: lead.city,
    state: lead.state || "WA",
    zip: lead.zip,
    note: lead.note || null,
    fence_style: lead.fenceStyle,
    how_found: lead.howFound,
  });
  if (insertError) {
    console.error(`[estimate-video] could not reserve upload: ${insertError.message}`);
    return json({ ok: false, error: NOT_READY });
  }

  const { data: signed, error: signError } = await admin.storage
    .from(ESTIMATE_VIDEO_BUCKET)
    .createSignedUploadUrl(storagePath);
  if (signError || !signed?.signedUrl) {
    console.error(
      `[estimate-video] signed upload failed: ${signError?.message ?? "no url"}`,
    );
    return json({ ok: false, error: NOT_READY });
  }

  return json({
    ok: true,
    videoId,
    uploadToken,
    uploadUrl: signed.signedUrl,
    uploadMethod: "PUT",
    contentType,
    expiresInSeconds: SIGNED_UPLOAD_SECONDS,
  });
}

async function completeUpload(body: Record<string, unknown>) {
  const videoId = textField(body, "videoId");
  const uploadToken = textField(body, "uploadToken");
  if (!estimateVideoObjectPath(videoId, "video/mp4") || !uploadToken) {
    return json({ ok: false, error: "The video did not finish uploading. Please try again." });
  }

  const admin = trySupabaseAdmin();
  if (!admin) return json({ ok: false, error: NOT_READY });

  const { data: row, error: rowError } = await admin
    .from("estimate_videos")
    .select(
      "id, status, storage_path, content_type, upload_token, crm_customer_id, email_sent, first_name, last_name, email, phone, address, city, state, zip, note, fence_style, how_found",
    )
    .eq("id", videoId)
    .maybeSingle();
  if (rowError || !row) {
    return json({ ok: false, error: "The video did not finish uploading. Please try again." });
  }
  const video = row as VideoRow;
  if (!tokensMatch(uploadToken, video.upload_token)) {
    return json({ ok: false, error: "The video did not finish uploading. Please try again." });
  }
  if (video.crm_customer_id) {
    return json({ ok: true });
  }

  const ext = ESTIMATE_VIDEO_TYPES[video.content_type];
  const fileName = ext ? `backyard.${ext}` : "";
  const { data: listed, error: listError } = await admin.storage
    .from(ESTIMATE_VIDEO_BUCKET)
    .list(videoId, { search: fileName, limit: 5 });
  if (listError) {
    console.error(`[estimate-video] list failed: ${listError.message}`);
    return json({ ok: false, error: NOT_READY });
  }
  const file = (listed ?? []).find((item) => item.name === fileName);
  if (!file) {
    return json({
      ok: false,
      error: "The video file has not arrived yet. Please try again.",
      retryable: true,
    });
  }
  const uploadedSize = Number((file.metadata as { size?: number } | null)?.size ?? 0);

  let staffLink: string | null = null;
  const { data: signedRead, error: readError } = await admin.storage
    .from(ESTIMATE_VIDEO_BUCKET)
    .createSignedUrl(video.storage_path, STAFF_LINK_SECONDS);
  if (readError) {
    console.error(`[estimate-video] staff link failed: ${readError.message}`);
  } else {
    staffLink = signedRead?.signedUrl ?? null;
  }

  const noteLines = [
    video.how_found ? `How they found us: ${video.how_found}` : "",
    "Backyard estimate video. Private file, not for the public project gallery.",
    `Storage bucket: ${ESTIMATE_VIDEO_BUCKET}`,
    `Object: ${video.storage_path}`,
  ].filter(Boolean);
  if (staffLink) noteLines.push(`Staff link (7 days): ${staffLink}`);
  if (video.note) noteLines.push("", video.note);

  const leadPayload: Record<string, unknown> = {
    firstName: video.first_name,
    lastName: video.last_name,
    email: video.email,
    phone: video.phone,
    propertyAddress: video.address,
    city: video.city || "",
    state: video.state || "",
    zip: video.zip || "",
    fenceType: "Video Estimate",
    fenceStyle: video.fence_style || "",
    message: noteLines.join("\n"),
    textConsent: body.textConsent === true,
    sourcePage: textField(body, "sourcePage"),
    site: textField(body, "site") || "myfence",
    formId: textField(body, "formId"),
    formSku: textField(body, "formSku"),
    originPage: textField(body, "originPage"),
    website: body.website,
    fax_number: body.fax_number,
    form_loaded_at: body.form_loaded_at,
  };

  const crm = await deliverWebsiteLead(leadPayload);

  let emailSent = video.email_sent;
  if (!emailSent) {
    const description = escapeHtml(
      `${crmFailureNotice({ ok: crm.body.ok, error: crm.body.error ?? null })}${noteLines.join("\n")}`,
    );
    const forwarded = await forwardSupabaseFunction("send-contact-form", {
      firstName: video.first_name,
      lastName: video.last_name,
      email: video.email,
      phone: video.phone,
      address: video.address,
      description,
      textConsent: body.textConsent === true,
      sourcePage: textField(body, "sourcePage"),
      site: textField(body, "site") || "myfence",
      formId: textField(body, "formId"),
      formSku: textField(body, "formSku"),
      originPage: textField(body, "originPage"),
      website: body.website,
      fax_number: body.fax_number,
      form_loaded_at: body.form_loaded_at,
    });
    emailSent = forwarded.ok;
    if (!forwarded.ok) {
      console.error(`[estimate-video] staff email failed: ${forwarded.error ?? "unknown"}`);
    }
  }

  const patch: Record<string, unknown> = {
    status: "ready",
    ready_at: new Date().toISOString(),
    crm_customer_id: crm.customerId,
    email_sent: emailSent,
  };
  if (uploadedSize > 0) patch.file_size = uploadedSize;

  const { error: updateError } = await admin.from("estimate_videos").update(patch).eq("id", video.id);
  if (updateError) {
    console.error(`[estimate-video] row update failed: ${updateError.message}`);
  }

  if (!crm.body.ok && !emailSent) {
    return json({
      ok: false,
      error: "We saved your video but could not reach the office. Please call (253) 455-1885.",
    });
  }

  return json({ ok: true });
}
