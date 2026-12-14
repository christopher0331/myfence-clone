"use client";

import Link from "next/link";
import Seo from "@/components/Seo";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Shield,
  Award,
  ArrowLeft,
  MapPin,
  Phone,
  Mountain,
  Home,
  Ruler,
  Hammer,
  Trees,
} from "lucide-react";
import LeadCaptureTabs from "@/components/forms/LeadCaptureTabs";
import { WARRANTY_CONSTANTS } from "@/constants/warranty";
import GoogleBusinessMap from "@/components/GoogleBusinessMap";
import RelatedArticles, { type RelatedArticle } from "@/components/neighborhoods/RelatedArticles";
import ServiceAreaPhotoGallery from "@/components/service-areas/ServiceAreaPhotoGallery";
import ProjectBeforeAfter from "@/components/service-areas/ProjectBeforeAfter";
import AboutTheArea, { type LocalAttraction } from "@/components/AboutTheArea";
import Callout from "@/components/blog/Callout";
import ArticleToc, {
  type ArticleTocItem,
} from "@/components/neighborhoods/ArticleToc";
import {
  buildNeighborhoodStructuredData,
  type NeighborhoodFaqItem,
} from "@/components/neighborhoods/structuredData";
import NeighborhoodFaqSection from "@/components/neighborhoods/NeighborhoodFaqSection";

const RELATED_ARTICLES: RelatedArticle[] = [
  {
    href: "/blog/corner-lot-cedar-privacy-fence-kent",
    title: "Building a Cedar Privacy Fence on a Kent Corner Lot",
    description:
      "Kent's 20-foot sight triangle, gates and driveways, and how to plan solid cedar privacy on a Cambridge corner lot with short streets and cul-de-sac mouths.",
  },
  {
    href: "/blog/cedar-privacy-fence-road-noise-puget-sound",
    title: "Will a Cedar Privacy Fence Block Road Noise?",
    description:
      "What a solid cedar fence can and cannot do for freeway noise, based on WSDOT and FHWA guidance. Useful for Cambridge lots that face I-5.",
  },
  {
    href: "/blog/cedar-privacy-fence-around-trees-wooded-lots",
    title: "Building a Cedar Privacy Fence Around Big Trees",
    description:
      "How to plan posts around mature trees: root zones, utility locates, and where a panel should stop short of the trunk.",
  },
];

const CANONICAL = "https://myfence.com/service-areas/kent/cambridge";
const META_TITLE =
  "Cambridge Kent Fence Installation | West Hill Picture Frame | MyFence.com";
const META_DESCRIPTION =
  "Fence installation in Cambridge on Kent's West Hill, near Lake Fenwick. Picture-frame cedar and steel-post fences planned around City of Kent rules and corner lots. Free quotes. (253) 455-1885.";

const KENT_PERMIT_FAQ =
  "https://www.kentwa.gov/pay-and-apply/apply-for-a-permit/do-i-need-a-permit";
const KENT_FENCE_HANDOUT =
  "https://www.kentwa.gov/home/showpublisheddocument/24945/639113417182900000";
const KENT_KCC_1508 =
  "https://www.codepublishing.com/WA/Kent/html/Kent15/Kent1508.html";
const GLENN_NELSON_PARK =
  "https://www.kentwa.gov/departments/kent-parks/parks-places/parks-trails/glenn-nelson-park";
const LAKE_FENWICK_PARK =
  "https://www.kentwa.gov/departments/kent-parks/parks-places/parks-trails/lake-fenwick-park";
const KENT_NEIGHBORHOOD_PROGRAM =
  "https://www.kentwa.gov/guides/neighborhood-program";

const linkClass =
  "font-semibold text-primary underline decoration-2 underline-offset-4";

const TOC_ITEMS: ArticleTocItem[] = [
  { id: "overview", label: "Cambridge at a glance" },
  { id: "west-hill", label: "West Hill yards" },
  { id: "hoa-check", label: "Covenants and councils" },
  { id: "city-rules", label: "City of Kent rules" },
  { id: "fence-styles", label: "Fence styles that fit" },
  { id: "photos", label: "Cambridge project photos" },
  { id: "process", label: "Our installation process" },
  { id: "faq", label: "Cambridge fence FAQs" },
];

const CAMBRIDGE_FAQS: NeighborhoodFaqItem[] = [
  {
    question: "Where is Cambridge in Kent?",
    answer:
      "Cambridge is a residential plat on Kent's West Hill, southwest of downtown, in the 98032 area. Cambridge Drive and Cambridge Court sit east of I-5 and west of Lake Fenwick. East Hill is the plateau on the far side of the Green River valley and has its own fence page.",
  },
  {
    question: "Do I need a City of Kent permit for a fence in Cambridge?",
    answer:
      "Cambridge is inside the City of Kent, so Kent's rules apply. The city lists fences 7 feet high or less among work that does not need a permit, and says the work must still follow the applicable codes. Fences over 7 feet need plans. Confirm with the city for your lot before you build.",
  },
  {
    question: "Does Cambridge have an HOA that reviews fences?",
    answer:
      "We do not publish association fence rules for Cambridge because we have not found a single set that covers the plat. Some lots may have recorded covenants, and many older West Hill lots do not. Check your title. A city-recognized neighborhood council, if your block has one, is a civic group, not a design-review board.",
  },
  {
    question: "What are the corner-lot rules in Kent?",
    answer:
      "Kent City Code 15.08.130 keeps a 20-foot sight triangle at residential street intersections clear between 2½ and 10 feet above street grade. Cambridge has short streets and cul-de-sac mouths, so that triangle comes up on corner lots. A solid fence has to stop or drop where the code requires a clear view.",
  },
  {
    question: "Will a fence quiet I-5 on a Cambridge lot?",
    answer:
      "A solid cedar privacy fence can take the edge off traffic sound when it breaks the line of sight, and it will not make a yard quiet. We do not quote decibel reductions. Lots closer to the freeway get more benefit from a tight, continuous picture-frame or solid-board fence than from an open hogwire panel. Our road-noise guide covers what WSDOT and FHWA actually say.",
  },
  {
    question: "What fence did MyFence install in Cambridge?",
    answer:
      "We built a cedar picture-frame fence on a Cambridge lot. The before-and-after photos on this page are from that job. One project does not set a price for the neighborhood. Length, gates, slope, tree roots, and tear-out all change the quote, which we confirm after an on-site measurement.",
  },
  {
    question: "How long does fence installation take in Cambridge?",
    answer:
      "Many residential fence projects take one to three working days once the layout is set. Panels are built off-site from Fence Genius measurements, which keeps on-site time short. Tear-out of an old fence, roots, or a stepped run on the hill can add time.",
  },
];

const CAMBRIDGE_ATTRACTIONS: LocalAttraction[] = [
  {
    name: "Glenn Nelson Park",
    url: GLENN_NELSON_PARK,
    description:
      "A 10.9-acre City of Kent park on the West Hill at 3216 S 268th Street, with a playground, ball fields, pickleball and tennis courts, and a shady walking path through tall trees.",
  },
  {
    name: "Lake Fenwick Park",
    url: LAKE_FENWICK_PARK,
    description:
      "Kent's 139-acre park at 25828 Lake Fenwick Road, east of the Cambridge streets. Forest trails, disc golf, a boat launch, and a floating walkway. The city posts that swimming is not allowed.",
  },
  {
    name: "Kent Neighborhood Program",
    url: KENT_NEIGHBORHOOD_PROGRAM,
    description:
      "The city's program for recognized neighborhood councils. Use it to see whether your block has a council, which is separate from any covenants recorded on the lot.",
  },
];

const CambridgePage = () => {
  const structuredData = buildNeighborhoodStructuredData({
    canonical: CANONICAL,
    neighborhoodName: "Cambridge, Kent",
    pageTitle: "Cambridge Kent Fence Installation",
    description: META_DESCRIPTION,
    faqItems: CAMBRIDGE_FAQS,
  });

  return (
    <>
      <Seo
        title={META_TITLE}
        description={META_DESCRIPTION}
        canonical={CANONICAL}
        structuredData={structuredData}
      />

      <main className="min-h-screen">
        <section className="pt-20 md:pt-24 py-16 md:py-24 bg-gradient-to-b from-primary/5 to-background">
          <div className="container">
            <Link
              href="/service-areas/kent"
              className="inline-flex items-center gap-2 text-primary hover:text-primary/80 mb-6 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Kent
            </Link>
            <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center max-w-7xl mx-auto">
              <div className="text-center lg:text-left">
                <div className="flex items-center justify-center lg:justify-start gap-2 mb-6">
                  <MapPin className="h-6 w-6 text-primary" />
                  <span className="text-lg text-muted-foreground">
                    Serving Cambridge, Kent WA
                  </span>
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
                  Cambridge Fence Installation
                </h1>
                <p className="text-xl text-muted-foreground mb-8">
                  Picture-frame cedar and steel-post fencing for Cambridge yards
                  on Kent&apos;s West Hill, near Lake Fenwick. Planned around
                  City of Kent fence rules, corner-lot sight lines, and older
                  lots with mature trees.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <a href="tel:12534551885">
                    <Button size="lg" variant="hero" className="w-full sm:w-auto">
                      <Phone className="mr-2 h-5 w-5" />
                      Call (253) 455-1885
                    </Button>
                  </a>
                  <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
                    <Link href="/quote">Get Free Quote</Link>
                  </Button>
                </div>
              </div>
              <div className="w-full rounded-lg overflow-hidden shadow-lg min-h-[280px]">
                <GoogleBusinessMap
                  city="Kent"
                  state="Washington"
                  radiusMiles={3}
                  zoom={13}
                  showBusinessInfo={true}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="py-6 border-y bg-muted/30">
          <div className="container">
            <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12 text-sm">
              <span className="flex items-center gap-2 text-muted-foreground">
                <Shield className="h-5 w-5 text-primary" />
                Licensed & Insured
              </span>
              <span className="flex items-center gap-2 text-muted-foreground">
                <Award className="h-5 w-5 text-primary" />
                {WARRANTY_CONSTANTS.YEARS}-Year Warranty
              </span>
            </div>
          </div>
        </section>

        <section className="py-10">
          <div className="container">
            <div className="max-w-4xl mx-auto">
              <ArticleToc items={TOC_ITEMS} title="In this guide" />
            </div>
          </div>
        </section>

        <section id="overview" className="pb-16 scroll-mt-24">
          <div className="container">
            <div className="max-w-4xl mx-auto space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold">
                A West Hill Plat Between I-5 and Lake Fenwick
              </h2>
              <p className="text-muted-foreground leading-relaxed text-lg">
                Cambridge is the residential plat on Kent&apos;s West Hill,
                southwest of downtown, in the 98032 area. Cambridge Drive and
                Cambridge Court sit east of Interstate 5 and west of Lake
                Fenwick. The lots are City of Kent lots, so a fence here follows
                Kent code.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Most fence calls in this plat are replacements: an older wood
                line along a side yard, a gate that no longer latches, or a
                rear run that has to step with the hill. We measured and built
                a cedar picture-frame fence on a Cambridge lot. Those photos
                are on this page.
              </p>
              <Card className="p-6 overflow-x-auto">
                <h3 className="text-xl font-semibold mb-4">Cambridge fence quick facts</h3>
                <table className="w-full text-left border-collapse text-sm md:text-base">
                  <thead className="border-b">
                    <tr>
                      <th className="py-2 pr-4 font-semibold">Topic</th>
                      <th className="py-2 pr-4 font-semibold">What to know</th>
                      <th className="py-2 font-semibold">Source</th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    <tr className="border-b align-top">
                      <td className="py-3 pr-4 font-medium text-foreground">Where</td>
                      <td className="py-3 pr-4">
                        West Hill, 98032, east of I-5 and west of Lake Fenwick.
                      </td>
                      <td className="py-3">
                        <a href={LAKE_FENWICK_PARK} target="_blank" rel="noopener noreferrer" className={linkClass}>
                          Lake Fenwick Park
                        </a>
                      </td>
                    </tr>
                    <tr className="border-b align-top">
                      <td className="py-3 pr-4 font-medium text-foreground">City permit</td>
                      <td className="py-3 pr-4">
                        Fences 7 feet or less are listed as not needing a
                        permit; code still applies.
                      </td>
                      <td className="py-3">
                        <a href={KENT_PERMIT_FAQ} target="_blank" rel="noopener noreferrer" className={linkClass}>
                          City of Kent
                        </a>
                      </td>
                    </tr>
                    <tr className="border-b align-top">
                      <td className="py-3 pr-4 font-medium text-foreground">Over 7 feet</td>
                      <td className="py-3 pr-4">
                        The city&apos;s fence handout asks for a site plan and
                        construction plans.
                      </td>
                      <td className="py-3">
                        <a href={KENT_FENCE_HANDOUT} target="_blank" rel="noopener noreferrer" className={linkClass}>
                          Fence handout
                        </a>
                      </td>
                    </tr>
                    <tr className="align-top">
                      <td className="py-3 pr-4 font-medium text-foreground">Corner lots</td>
                      <td className="py-3 pr-4">
                        A 20-foot sight triangle at residential intersections
                        stays clear between 2½ and 10 feet above street grade.
                      </td>
                      <td className="py-3">
                        <a href={KENT_KCC_1508} target="_blank" rel="noopener noreferrer" className={linkClass}>
                          KCC 15.08.130
                        </a>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </Card>
            </div>
          </div>
        </section>

        <section id="west-hill" className="py-16 bg-muted/50 scroll-mt-24">
          <div className="container">
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="flex items-center gap-3">
                <Mountain className="h-8 w-8 text-primary flex-shrink-0" />
                <h2 className="text-3xl md:text-4xl font-bold">
                  What Cambridge Yards Ask of a Fence
                </h2>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-3">Lots toward I-5</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    The west edge of the hill sits next to the freeway. A tight
                    picture-frame or solid-board cedar fence gives the yard a
                    solid screen. It takes the edge off traffic sound when it
                    breaks the line of sight, and it does not soundproof the
                    lot. Open hogwire is a poor choice on a line that faces the
                    freeway.
                  </p>
                </Card>
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-3">Mature trees</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Established West Hill yards often have large trees on or
                    near the property line. We locate the line, keep posts out
                    of the root zone when the layout allows, and stop a panel
                    short of a trunk instead of cutting into it.
                  </p>
                </Card>
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-3">Short streets and corners</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Cambridge Drive, Cambridge Court, and the nearby cul-de-sacs
                    create corner lots. Kent&apos;s sight triangle limits how
                    close a solid fence can come to the intersection, so the
                    layout changes at the corner even when the side yard is a
                    full six feet.
                  </p>
                </Card>
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-3">Grade on the hill</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    West Hill lots can drop toward the valley or toward the
                    freeway. We step panels to stay level or rake them to follow
                    the grade, depending on the style. Fence Genius records the
                    slope so the panels are built to that run.
                  </p>
                </Card>
              </div>
              <Callout title="A fence is a screen, not a sound wall" variant="info">
                <p>
                  If I-5 noise is the reason you want a fence, read our{" "}
                  <Link href="/blog/cedar-privacy-fence-road-noise-puget-sound" className={linkClass}>
                    cedar fence and road noise guide
                  </Link>{" "}
                  before you pick an open style. We follow that guidance on
                  Cambridge lots and we do not promise a decibel number.
                </p>
              </Callout>
            </div>
          </div>
        </section>

        <section id="hoa-check" className="py-16 scroll-mt-24">
          <div className="container">
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="flex items-center gap-3">
                <Home className="h-8 w-8 text-primary flex-shrink-0" />
                <h2 className="text-3xl md:text-4xl font-bold">
                  Covenants, Councils, and Who Approves a Fence
                </h2>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                Cambridge is a plat, not one homeowners association with a
                published fence standard we can quote. Some lots may have
                recorded covenants on height, material, or color. Many older
                West Hill lots have none. We do not invent rules for an
                association we cannot cite.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                The{" "}
                <a href={KENT_NEIGHBORHOOD_PROGRAM} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  City of Kent neighborhood program
                </a>{" "}
                recognizes resident councils. A council is a way to work with
                the city. It is not an architectural committee, and it does not
                replace whatever is on your title.
              </p>
              <Callout title="Check the title before you order materials" variant="warning">
                <p>
                  If your lot has covenants, we provide a drawing and a
                  materials list for whoever has to approve the fence. If it
                  does not, we still build to City of Kent code, including the
                  sight triangle on a corner.
                </p>
              </Callout>
            </div>
          </div>
        </section>

        <section id="city-rules" className="py-16 bg-muted/50 scroll-mt-24">
          <div className="container">
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="flex items-center gap-3">
                <Ruler className="h-8 w-8 text-primary flex-shrink-0" />
                <h2 className="text-3xl md:text-4xl font-bold">
                  City of Kent Fence Rules on the West Hill
                </h2>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                Cambridge mailing addresses say Kent, and the fences are City
                of Kent fences. The plat is inside Kent city limits. Federal
                Way, the neighboring city to the south, has its own fence page.
              </p>
              <ul className="space-y-3 text-muted-foreground leading-relaxed list-disc pl-6">
                <li>
                  <strong className="text-foreground">Permit:</strong> the city
                  lists fences 7 feet high or less as not needing a permit, but
                  the work must still follow code.
                </li>
                <li>
                  <strong className="text-foreground">Over 7 feet:</strong> the
                  city&apos;s fence handout asks for a site plan and
                  construction plans.
                </li>
                <li>
                  <strong className="text-foreground">Corner lots:</strong> Kent
                  City Code 15.08.130 keeps a 20-foot triangle at residential
                  intersections clear between 2½ and 10 feet above street grade.
                </li>
              </ul>
              <Callout title="Confirm with the city before you build" variant="warning">
                <p>
                  Codes change. Check the city&apos;s{" "}
                  <a href={KENT_PERMIT_FAQ} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    permit guidance
                  </a>
                  , its{" "}
                  <a href={KENT_FENCE_HANDOUT} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    fence handout
                  </a>
                  , and{" "}
                  <a href={KENT_KCC_1508} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    KCC chapter 15.08
                  </a>{" "}
                  for your lot.
                </p>
              </Callout>
            </div>
          </div>
        </section>

        <LeadCaptureTabs fenceStyleName="Cambridge Kent fence" />

        <section id="fence-styles" className="py-16 scroll-mt-24">
          <div className="container">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center gap-3 mb-6">
                <Hammer className="h-8 w-8 text-primary flex-shrink-0" />
                <h2 className="text-3xl md:text-4xl font-bold">
                  Fence Styles That Fit Cambridge
                </h2>
              </div>
              <p className="text-muted-foreground leading-relaxed mb-6">
                The fence we built in Cambridge is a cedar picture-frame. The
                other styles below fit West Hill yards when the line does not
                need a solid screen, or when the ground stays wet under trees.
                If your title has covenants, those control the choice.
              </p>
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-3">Picture Frame Cedar</h3>
                  <p className="text-muted-foreground text-sm mb-3">
                    A cedar privacy fence with a framed top and base, finished
                    on both sides. This is the style in the Cambridge photos,
                    and it is the solid screen we use on lines that face the
                    freeway or a neighbor&apos;s yard.
                  </p>
                  <Link href="/fence-styles/picture-frame-fence" className="text-primary text-sm font-medium hover:underline">
                    View style →
                  </Link>
                </Card>
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-3">Solid Board Cedar</h3>
                  <p className="text-muted-foreground text-sm mb-3">
                    A six-foot cedar privacy fence for side and rear lines when
                    you want a continuous board face and a simpler top line.
                  </p>
                  <Link href="/fence-styles/solid-board-fence" className="text-primary text-sm font-medium hover:underline">
                    View style →
                  </Link>
                </Card>
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-3">Black Hogwire</h3>
                  <p className="text-muted-foreground text-sm mb-3">
                    An open mesh in a cedar frame for a line that looks into
                    trees and does not face the freeway. It will not screen
                    I-5.
                  </p>
                  <Link href="/fence-styles/black-hogwire-fence" className="text-primary text-sm font-medium hover:underline">
                    View style →
                  </Link>
                </Card>
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-3">Cedar &amp; Steel Hybrid</h3>
                  <p className="text-muted-foreground text-sm mb-3">
                    Steel posts with cedar panels for shady, damp ground under
                    the hill&apos;s trees, where a wood post in the soil is the
                    first thing to fail.
                  </p>
                  <Link href="/fence-styles/cedar-steel-hybrid-fence" className="text-primary text-sm font-medium hover:underline">
                    View style →
                  </Link>
                </Card>
              </div>
            </div>
          </div>
        </section>

        <section id="photos" className="scroll-mt-24">
          <ServiceAreaPhotoGallery
            city="Kent"
            neighborhood="Cambridge"
            title="Picture-Frame Fence Photos from Cambridge"
            description="These photos are from a cedar picture-frame fence MyFence.com installed in the Cambridge neighborhood of Kent."
          />
          <ProjectBeforeAfter city="Kent" neighborhood="Cambridge" />
        </section>

        <section id="process" className="py-16 scroll-mt-24">
          <div className="container">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold mb-8">
                Our Cambridge Installation Process
              </h2>
              <div className="space-y-6">
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-3">1. West Hill Site Assessment</h3>
                  <p className="text-muted-foreground">
                    We walk the lot, look for survey markers, and note trees,
                    slope, gates, and whether the run faces I-5 or a corner.
                    Fence Genius captures lengths and grade.
                  </p>
                </Card>
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-3">2. Layout and Any Approvals</h3>
                  <p className="text-muted-foreground">
                    We give you a drawing with a north arrow, fence height, and
                    distances from property lines, plus a materials list if
                    your title requires an approval. Corner lots include the
                    sight triangle.
                  </p>
                </Card>
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-3">3. Custom Panel Manufacturing</h3>
                  <p className="text-muted-foreground">
                    Panels are built off-site to the measured grade, including
                    stepped sections where the hill drops, so install days stay
                    short.
                  </p>
                </Card>
                <Card className="p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <Trees className="h-6 w-6 text-primary" />
                    <h3 className="text-xl font-semibold">4. Installation Around Trees</h3>
                  </div>
                  <p className="text-muted-foreground">
                    We set posts to the layout, work around roots, and haul
                    away the old fence if we are replacing one. The site is
                    cleaned up at the end of the job.
                  </p>
                </Card>
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-3">
                    5. Walkthrough &amp; {WARRANTY_CONSTANTS.YEARS}-Year Warranty
                  </h3>
                  <p className="text-muted-foreground">
                    A final walkthrough covers every panel, post, and gate. Our{" "}
                    {WARRANTY_CONSTANTS.YEARS}-year workmanship warranty starts
                    when the job is complete.
                  </p>
                </Card>
              </div>
            </div>
          </div>
        </section>

        <div id="faq" className="scroll-mt-24">
          <NeighborhoodFaqSection
            title="Cambridge Fence Installation FAQs"
            items={CAMBRIDGE_FAQS}
          />
        </div>

        <RelatedArticles articles={RELATED_ARTICLES} />
      </main>

      <AboutTheArea
        cityName="Kent"
        neighborhoodName="Cambridge"
        attractions={CAMBRIDGE_ATTRACTIONS}
        localLivingContent={
          <>
            <p>
              Cambridge sits on Kent&apos;s West Hill in the 98032 area, with
              I-5 on the west and{" "}
              <a href={LAKE_FENWICK_PARK} target="_blank" rel="noopener noreferrer" className={linkClass}>
                Lake Fenwick Park
              </a>{" "}
              to the east. The park&apos;s address is 25828 Lake Fenwick Road.
              Trails, disc golf, and a boat launch are there. The city says not
              to swim; the lake has snags and thick underwater plants.
            </p>
            <p>
              <a href={GLENN_NELSON_PARK} target="_blank" rel="noopener noreferrer" className={linkClass}>
                Glenn Nelson Park
              </a>{" "}
              is the closer neighborhood park, at 3216 S 268th Street. It has a
              playground, ball fields, and a path under the trees, and it is
              within a mile of a King County Metro stop. Residents who want a
              recognized council start with the{" "}
              <a href={KENT_NEIGHBORHOOD_PROGRAM} target="_blank" rel="noopener noreferrer" className={linkClass}>
                City of Kent neighborhood program
              </a>
              . Fence permits and height still go through Kent&apos;s building
              pages, linked in the rules section above.
            </p>
          </>
        }
      />

      <main>
        <section className="py-16 bg-muted/50">
          <div className="container">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold mb-6 text-center">
                Also Serving Nearby Kent Areas
              </h2>
              <p className="text-muted-foreground text-center mb-8">
                We install fences throughout Kent. East Hill and Panther Lake
                are separate parts of the city, each with its own page.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button asChild variant="outline" size="sm">
                  <Link href="/service-areas/kent">Kent overview</Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href="/service-areas/kent/east-hill">East Hill, Kent</Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href="/service-areas/kent/panther-lake">Panther Lake, Kent</Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href="/service-areas/kent/wynaco">Wynaco, Kent</Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href="/service-areas/kent/kenton-firs">Kenton Firs, Kent</Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href="/service-areas/federal-way">Federal Way</Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href="/service-areas">All service areas</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 bg-primary/5">
          <div className="container">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Ready to Fence Your Cambridge Yard?
              </h2>
              <p className="text-muted-foreground text-lg mb-8">
                Same-day estimates are available in Kent. We&apos;ll walk the
                lot, note trees, slope, and any corner sight line, and give you
                a free quote.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild className="px-8 py-4" variant="default">
                  <Link href="/quote">Get Free Quote</Link>
                </Button>
                <Button asChild className="px-8 py-4" variant="secondary">
                  <Link href="/contact">Contact Us</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
};

export default CambridgePage;
