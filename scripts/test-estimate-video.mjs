import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  ESTIMATE_VIDEO_BUCKET,
  ESTIMATE_VIDEO_MAX_BYTES,
  estimateChoiceBlock,
  estimateLeadBlock,
  estimateVideoBlock,
  estimateVideoObjectPath,
  resolveEstimateVideoType,
} from "../src/lib/estimateVideoPolicy.ts";

assert.equal(ESTIMATE_VIDEO_BUCKET, "estimate-videos");
assert.notEqual(ESTIMATE_VIDEO_BUCKET, "job-videos");
assert.notEqual(ESTIMATE_VIDEO_BUCKET, "crew-job-photos");

assert.equal(
  estimateVideoBlock({ contentType: "video/mp4", filename: "yard.mp4", size: 1024 }),
  null,
);
assert.equal(
  resolveEstimateVideoType("", "walk.mov"),
  "video/quicktime",
);
assert.match(
  estimateVideoBlock({ contentType: "image/jpeg", filename: "yard.jpg", size: 1024 }) ?? "",
  /MP4/,
);
assert.match(
  estimateVideoBlock({ contentType: "video/mp4", filename: "yard.mp4", size: 0 }) ?? "",
  /empty/,
);
assert.match(
  estimateVideoBlock({
    contentType: "video/webm",
    filename: "yard.webm",
    size: ESTIMATE_VIDEO_MAX_BYTES + 1,
  }) ?? "",
  /200 MB/,
);

const id = "11111111-1111-4111-8111-111111111111";
assert.equal(estimateVideoObjectPath(id, "video/mp4"), `${id}/backyard.mp4`);
assert.equal(estimateVideoObjectPath("not-a-uuid", "video/mp4"), null);
assert.equal(estimateVideoObjectPath(id, "image/jpeg"), null);

assert.equal(
  estimateLeadBlock({
    firstName: "Ada",
    lastName: "Lovelace",
    email: "ada@example.com",
    phone: "2535550100",
    address: "1 Main St, Seattle, WA",
  }),
  null,
);
const allowed = { styles: ["Picture Frame Fence"], found: ["Google", "I'm not sure"] };
assert.equal(
  estimateChoiceBlock({ fenceStyle: "Picture Frame Fence", howFound: "Google" }, allowed),
  null,
);
assert.equal(
  estimateChoiceBlock({ fenceStyle: "I'm not sure", howFound: "I'm not sure" }, allowed),
  null,
);
assert.match(
  estimateChoiceBlock({ fenceStyle: "Invisible fence", howFound: "Google" }, allowed) ?? "",
  /fence style/i,
);

assert.match(
  estimateLeadBlock({
    firstName: "",
    lastName: "Lovelace",
    email: "ada@example.com",
    phone: "2535550100",
    address: "1 Main St",
  }) ?? "",
  /name/i,
);

const route = readFileSync(new URL("../src/app/api/estimate-video/route.ts", import.meta.url), "utf8");
const page = readFileSync(new URL("../src/components/pages/ContactPage.tsx", import.meta.url), "utf8");
const home = readFileSync(new URL("../src/app/page.tsx", import.meta.url), "utf8");

for (const needle of ["serviceAreaPhotos", "content-feed", "job-videos", "crew-job-photos"]) {
  assert.equal(route.includes(needle), false, `estimate-video route must not reference ${needle}`);
  assert.equal(page.includes(needle), false, `contact page must not reference ${needle}`);
}
assert.match(route, /ESTIMATE_VIDEO_BUCKET/);
assert.match(route, /deliverWebsiteLead/);
assert.match(route, /fence_style/);
assert.match(route, /how_found/);
const form = readFileSync(new URL("../src/components/forms/EstimateVideoForm.tsx", import.meta.url), "utf8");
assert.match(form, /Get an Estimate/);
assert.match(form, /Upload your Video/);
assert.match(form, /Schedule Appointment/);
assert.match(form, /Online Estimate/);
assert.match(form, /Start Online Estimate/);
assert.match(form, /href="\/quote"/);
assert.doesNotMatch(form, /Fence Genius/i);
assert.doesNotMatch(form, /href="\/fence-genius"/);
assert.match(form, /order-1[\s\S]*Online Estimate/);
assert.match(form, /md:order-2[\s\S]*Online Estimate/);
assert.match(form, /How did you find us\?/);
assert.match(form, /Which fence style\?/);
assert.match(form, /I'm not sure/);
assert.match(form, /Let's see if we build in your area/);
const contactStep = form.slice(form.indexOf("function ContactStep"), form.indexOf("function ChoiceStep"));
const choiceStep = form.slice(form.indexOf("function ChoiceStep"), form.indexOf("function VideoStep"));
const videoStep = form.slice(form.indexOf("function VideoStep"), form.indexOf("function StepNav"));
const stepNav = form.slice(form.indexOf("function StepNav"));
assert.ok(contactStep.indexOf("Let's see if we build") < contactStep.indexOf("<StepNav"), "contact buttons stay under the form");
assert.ok(choiceStep.indexOf("How did you find us?") < choiceStep.indexOf("<StepNav"), "style buttons stay under the choices");
assert.ok(choiceStep.indexOf("I'm not sure") < choiceStep.indexOf("<StepNav"));
assert.ok(videoStep.indexOf("Send your backyard video") < videoStep.indexOf("<StepNav"), "video buttons stay under the upload");
assert.match(stepNav, /justify-between/);
assert.ok(stepNav.indexOf("Back\n") < stepNav.indexOf("{action}"), "Back is left of the action");
assert.doesNotMatch(contactStep + choiceStep + videoStep, /<BackLink/);
assert.match(form, /nextdoor/);
const found = readFileSync(new URL("../src/data/estimateHowFound.ts", import.meta.url), "utf8");
assert.match(found, /Nextdoor/);
assert.match(found, /Yard sign/);
assert.match(found, /Friend or neighbor/);
assert.match(page, /EstimateVideoForm/);
assert.match(page, /id="contact-us"/);
assert.equal(page.includes("lg:grid-cols-2"), false, "contact page must not show the form beside the stepper");
assert.match(home, /id="contact-form"/);
assert.match(home, /EstimateVideoForm/);
assert.equal(home.includes("lg:grid-cols-2"), false, "homepage must not show Contact Us beside the stepper");
assert.match(home, /onsite=/);

console.log("estimateVideo: all assertions passed");
