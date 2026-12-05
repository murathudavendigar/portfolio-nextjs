import { describe, expect, it } from "vitest";
import projectsData from "@/data/projects.json";
import {
  getAdjacentProjects,
  getEarlierProjects,
  getHomepageFeaturedProjects,
  getLiveProjects,
  getProject,
  getProjects,
  getSelectedProjects,
  getSelectedProjectsByCategory,
  getShippedIosCount,
  getPublishedNpmCount,
  getWorkMockupKind,
  hasCaseStudy,
  hasWorkMedia,
  HOMEPAGE_FEATURED_SLUGS,
  isLiveProduct,
  projectPrimaryCta,
} from "../projects";

describe("projects loader", () => {
  it("loads all projects with unique slugs", () => {
    const projects = getProjects();
    expect(projects.length).toBe(projectsData.projects.length);
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("returns neighbouring projects in JSON order", () => {
    const { prev, next } = getAdjacentProjects("courai");
    expect(prev?.slug).toBe("daily-skyline");
    expect(next?.slug).toBe("nodezero");
  });

  it("getProject finds by slug", () => {
    const project = getProject("codebrief");
    expect(project?.name).toBe("codebrief");
  });

  it("returns undefined for unknown slug", () => {
    expect(getProject("does-not-exist")).toBeUndefined();
  });
});

describe("selected vs earlier split", () => {
  it("splits every project into selected or earlier with no overlap", () => {
    const selected = getSelectedProjects();
    const earlier = getEarlierProjects();
    expect(selected.length + earlier.length).toBe(getProjects().length);
    const earlierSlugs = new Set(earlier.map((p) => p.slug));
    for (const project of selected) {
      expect(earlierSlugs.has(project.slug)).toBe(false);
    }
  });

  it("counts store apps, downloads and sites that are up as live", () => {
    const live = getLiveProjects().map((p) => p.slug);
    expect(live).toContain("courai");
    expect(live).toContain("daily-skyline");
    expect(live).toContain("choose-game");
    // A web-only product whose site is down is not live, but a store app is.
    const haberai = getProject("haberai")!;
    expect(isLiveProduct(haberai)).toBe(true);
    expect(isLiveProduct({ ...haberai, offline: true })).toBe(false);
    expect(isLiveProduct({ ...getProject("courai")!, offline: true })).toBe(true);
  });

  it("keeps products that are not live off the homepage Featured spine", () => {
    for (const project of getHomepageFeaturedProjects()) {
      expect(isLiveProduct(project)).toBe(true);
    }
  });

  it("keeps HaberAI and Money Guardian selected on /work but off the homepage Featured spine", () => {
    const featured = getHomepageFeaturedProjects().map((p) => p.slug);
    expect(featured).toEqual([...HOMEPAGE_FEATURED_SLUGS]);
    expect(featured).not.toContain("haberai");
    expect(featured).not.toContain("money-guardian");
    expect(featured).not.toContain("skillbrief");
    const selected = new Set(getSelectedProjects().map((p) => p.slug));
    expect(selected.has("haberai")).toBe(true);
    expect(selected.has("money-guardian")).toBe(true);
  });

  it("includes Daily Skyline and Courai as selected iOS work", () => {
    const selectedSlugs = getSelectedProjects().map((p) => p.slug);
    expect(selectedSlugs).toEqual([
      "daily-skyline",
      "courai",
      "nodezero",
      "choose-game",
      "autoinvoice-pro",
      "codebrief",
      "skillbrief",
      "haberai",
      "money-guardian",
    ]);
    expect(getProject("daily-skyline")?.language).toBe("iOS");
    expect(getProject("courai")?.language).toBe("iOS");
  });

  it("counts published npm packages and App Store apps even when some sit in Earlier", () => {
    expect(getPublishedNpmCount()).toBe(3);
    expect(getShippedIosCount()).toBe(2);
  });

  it("keeps teaching demos and older apps in Earlier, not the hero row", () => {
    const earlierSlugs = getEarlierProjects().map((p) => p.slug);
    expect(earlierSlugs).toEqual([
      "dev-console-kit",
      "ai-resume-doctor",
      "event-manager",
      "e-price-ecommerce-project",
    ]);
    const selected = new Set(getSelectedProjects().map((p) => p.slug));
    for (const slug of earlierSlugs) {
      expect(selected.has(slug)).toBe(false);
    }
  });

  it("gives every earlier project a case study and drops stub clones", () => {
    for (const project of getEarlierProjects()) {
      expect(hasCaseStudy(project)).toBe(true);
      expect(project.problem?.length).toBeGreaterThan(40);
      expect(project.approach?.length).toBeGreaterThan(40);
      expect(project.outcome?.length).toBeGreaterThan(20);
    }
    expect(getProject("nextjs-amazon-clone")).toBeUndefined();
    expect(getProject("fireblog-app")).toBeUndefined();
    expect(getProject("bored-app")).toBeUndefined();
  });

  it("points iOS apps at the App Store", () => {
    const skyline = projectPrimaryCta(getProject("daily-skyline")!);
    const courai = projectPrimaryCta(getProject("courai")!);
    expect(skyline?.label).toBe("App Store");
    expect(skyline?.href).toContain("apps.apple.com");
    expect(courai?.label).toBe("App Store");
    expect(courai?.href).toContain("6766915688");
  });

  it("labels npm packages as NPM Package", () => {
    const cta = projectPrimaryCta(getProject("codebrief")!);
    expect(cta?.label).toBe("NPM Package");
    expect(cta?.href).toContain("npmjs.com");
    const skillbrief = projectPrimaryCta(getProject("skillbrief")!);
    expect(skillbrief?.label).toBe("NPM Package");
    expect(skillbrief?.href).toContain("npmjs.com/package/skillbrief");
  });

  it("labels the NODEZERO download and frames it as a desktop window", () => {
    const nodezero = getProject("nodezero")!;
    expect(projectPrimaryCta(nodezero)).toEqual({
      href: "https://github.com/murathudavendigar/nodezero-releases/releases/latest",
      label: "Download for Windows",
    });
    expect(nodezero.url).toBe("https://nodezero.muratoncu.com");
    expect(getWorkMockupKind(nodezero)).toBe("none");
  });

  it("hides the site button while a project is marked offline", () => {
    const haberai = getProject("haberai")!;
    expect(haberai.offline).toBeFalsy();
    expect(projectPrimaryCta({ ...haberai, offline: true })).toBeNull();
    expect(projectPrimaryCta(haberai)?.label).toBe("Visit site");
  });

  it("keeps local covers on selected and earlier work that still ships media", () => {
    expect(hasWorkMedia(getProject("courai")!)).toBe(true);
    expect(hasWorkMedia(getProject("dev-console-kit")!)).toBe(true);
    expect(hasWorkMedia(getProject("ai-resume-doctor")!)).toBe(true);
  });

  it("uses the typographic cover when a project has no real screenshot", () => {
    expect(hasWorkMedia(getProject("event-manager")!)).toBe(false);
  });

  it("gives every selected project a full case study", () => {
    for (const project of getSelectedProjects()) {
      expect(hasCaseStudy(project)).toBe(true);
      expect(project.problem?.length).toBeGreaterThan(40);
      expect(project.approach?.length).toBeGreaterThan(40);
      expect(project.tradeoffs?.length).toBeGreaterThan(40);
      expect(project.outcome?.length).toBeGreaterThan(20);
    }
  });

  it("deepens priority featured case studies with lessons and multi-paragraph depth", () => {
    for (const slug of [
      "daily-skyline",
      "courai",
      "nodezero",
      "codebrief",
      "skillbrief",
    ] as const) {
      const project = getProject(slug)!;
      expect(project.lessons?.length).toBeGreaterThan(80);
      const body = [
        project.problem,
        project.approach,
        project.tradeoffs,
        project.outcome,
        project.lessons,
      ]
        .filter(Boolean)
        .join(" ");
      expect(body.split(/\s+/).length).toBeGreaterThan(200);
      expect(project.problem).toMatch(/\n\n/);
    }
  });

  it("groups selected work into iOS, Desktop, Web, npm, covering every selected project once", () => {
    const groups = getSelectedProjectsByCategory();
    const categories = groups.map((g) => g.category);
    expect(categories).toEqual([
      "Mobile Apps",
      "Desktop Apps",
      "Web Products",
      "npm Packages",
    ]);

    const grouped = groups.flatMap((g) => g.projects.map((p) => p.slug));
    expect(new Set(grouped).size).toBe(grouped.length);
    expect(grouped.sort()).toEqual(
      getSelectedProjects()
        .map((p) => p.slug)
        .sort(),
    );

    const iosGroup = groups.find((g) => g.category === "Mobile Apps")!;
    expect(iosGroup.projects.map((p) => p.slug)).toEqual([
      "daily-skyline",
      "courai",
    ]);
    const npmGroup = groups.find((g) => g.category === "npm Packages")!;
    expect(npmGroup.projects.map((p) => p.slug)).toEqual([
      "codebrief",
      "skillbrief",
    ]);
    const desktopGroup = groups.find((g) => g.category === "Desktop Apps")!;
    expect(desktopGroup.projects.map((p) => p.slug)).toEqual([
      "nodezero",
      "autoinvoice-pro",
    ]);
    const webGroup = groups.find((g) => g.category === "Web Products")!;
    expect(webGroup.projects.map((p) => p.slug)).toEqual([
      "choose-game",
      "haberai",
      "money-guardian",
    ]);
  });

  it("points HaberAI outcome at the canonical domain, not the old Vercel host", () => {
    const haberai = getProject("haberai")!;
    expect(haberai.url).toContain("haberai.muratoncu.com");
    expect(haberai.outcome).toContain("haberai.muratoncu.com");
    expect(haberai.outcome).not.toContain("haberaii.vercel.app");
  });

  it("shows Courai and Daily Skyline as App Store screenshots", () => {
    const courai = getProject("courai")!;
    const skyline = getProject("daily-skyline")!;
    expect(courai.coverFit).toBe("cover");
    expect(courai.img).toBe("/img/projects/courai.webp");
    expect(skyline.coverFit).toBe("cover");
    expect(skyline.img).toBe("/img/projects/daily-skyline.webp");
  });
});


describe("getWorkMockupKind", () => {
  it("uses iPhone frames for iOS screenshots that are not already device-shaped", () => {
    expect(getWorkMockupKind(getProject("daily-skyline")!)).toBe("iphone");
  });

  it("skips iPhone chrome when Courai's screenshot already reads as a phone", () => {
    expect(getWorkMockupKind(getProject("courai")!)).toBe("none");
  });

  it("honors an explicit mockup override", () => {
    const skyline = getProject("daily-skyline")!;
    expect(getWorkMockupKind({ ...skyline, mockup: "none" })).toBe("none");
    expect(getWorkMockupKind({ ...skyline, mockup: "safari" })).toBe("safari");
  });

  it("uses Safari frames for web product screenshots", () => {
    expect(getWorkMockupKind(getProject("haberai")!)).toBe("safari");
  });

  it("frames Choose Game as a phone mock for mobile PWA gameplay art", () => {
    expect(getWorkMockupKind(getProject("choose-game")!)).toBe("iphone");
    expect(getProject("choose-game")!.coverFit).toBe("contain");
  });

  it("keeps codebrief on product terminal art, not GitHub OG", () => {
    expect(getProject("codebrief")!.img).toBe("/img/projects/codebrief.png");
    expect(getProject("codebrief")!.coverFit).toBe("contain");
  });

  it("skips device frames for npm packages", () => {
    expect(getWorkMockupKind(getProject("codebrief")!)).toBe("none");
    expect(getWorkMockupKind(getProject("skillbrief")!)).toBe("none");
    expect(getWorkMockupKind(getProject("dev-console-kit")!)).toBe("none");
  });

  it("skips browser chrome for desktop Electron apps", () => {
    expect(getWorkMockupKind(getProject("autoinvoice-pro")!)).toBe("none");
  });
});
