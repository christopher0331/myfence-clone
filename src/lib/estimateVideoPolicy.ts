/**
 * Rules for a homeowner backyard video sent with a contact-page lead.
 *
 * The media bot (geo-data-photos ingest.mjs) only pulls completed work-order
 * photos from the CRM content-feed into serviceAreaPhotos.json. The CRM
 * job-videos bucket is the finished-fence text-the-customer pipeline and
 * refuses anything that is not a completed work order. Neither path can take
 * a pre-sale backyard video without publishing it or mixing it with
 * "your fence is finished" sends.
 *
 * These files go to a private bucket on the website Supabase project, keyed
 * so content-feed never selects them.
 */

export const ESTIMATE_VIDEO_BUCKET = "estimate-videos";

/** Same byte cap the CRM uses for finished job videos. */
export const ESTIMATE_VIDEO_MAX_BYTES = 200 * 1024 * 1024;

export const ESTIMATE_VIDEO_TYPES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
};

const EXTENSION_TYPES: Record<string, string> = {
  mp4: "video/mp4",
  mov: "video/quicktime",
  webm: "video/webm",
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function resolveEstimateVideoType(contentType: string, filename: string): string | null {
  const normalized = contentType.toLowerCase().split(";")[0].trim();
  if (ESTIMATE_VIDEO_TYPES[normalized]) return normalized;
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  return EXTENSION_TYPES[ext] ?? null;
}

export function estimateVideoBlock(input: {
  contentType: string;
  filename: string;
  size: number;
}): string | null {
  if (!resolveEstimateVideoType(input.contentType, input.filename)) {
    return "Use an MP4, MOV, or WebM video.";
  }
  if (!Number.isFinite(input.size) || input.size <= 0) return "The video file is empty.";
  if (input.size > ESTIMATE_VIDEO_MAX_BYTES) return "The video is larger than 200 MB.";
  return null;
}

export function estimateVideoObjectPath(videoId: string, contentType: string): string | null {
  if (!UUID_RE.test(videoId)) return null;
  const ext = ESTIMATE_VIDEO_TYPES[contentType];
  if (!ext) return null;
  return `${videoId}/backyard.${ext}`;
}

export function safeOriginalFilename(name: string): string {
  const base = name.split(/[/\\]/).pop() ?? "video";
  const cleaned = base.replace(/[^\w.\- ()]/g, "").slice(0, 180);
  return cleaned || "video";
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const NOT_SURE_FENCE_STYLE = "I'm not sure";

export function estimateChoiceBlock(
  input: { fenceStyle: string; howFound: string },
  allowed: { styles: readonly string[]; found: readonly string[] },
): string | null {
  const style = input.fenceStyle.trim();
  const found = input.howFound.trim();
  if (!allowed.found.includes(found)) return "Tell us how you found MyFence.";
  if (style !== NOT_SURE_FENCE_STYLE && !allowed.styles.includes(style)) {
    return "Choose a fence style, or I'm not sure.";
  }
  return null;
}

export function estimateLeadBlock(input: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
}): string | null {
  if (!input.firstName.trim() || !input.lastName.trim()) {
    return "First and last name are required.";
  }
  if (!EMAIL_RE.test(input.email.trim())) return "A valid email is required.";
  if (!input.phone.trim()) return "Phone is required.";
  if (!input.address.trim()) return "Please enter your property address.";
  if (input.firstName.trim().length > 100 || input.lastName.trim().length > 100) {
    return "Name is too long.";
  }
  if (input.email.trim().length > 255) return "Email is too long.";
  if (input.phone.trim().length > 20) return "Phone is too long.";
  if (input.address.trim().length > 255) return "Address is too long.";
  return null;
}
