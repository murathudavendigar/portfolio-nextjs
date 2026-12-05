import { config, fields, collection, singleton } from "@keystatic/core";

// Content editor at /keystatic. It edits the same files the site builds from
// (content/blog/*.md and data/projects.json): saving commits to main, and the
// push deploys like any other commit. Locally it writes to disk instead.
const optionalText = (label: string, description?: string) =>
  fields.text({ label, description });

export default config({
  // Local dev edits files on disk. NEXT_PUBLIC_KEYSTATIC_STORAGE=github runs
  // dev against GitHub, which is how the one-time GitHub App setup is done.
  storage:
    process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE !== "github"
      ? { kind: "local" }
      : { kind: "github", repo: "murathudavendigar/portfolio-nextjs" },
  ui: {
    brand: { name: "muratoncu.com" },
  },
  collections: {
    posts: collection({
      label: "Writing",
      slugField: "title",
      path: "content/blog/*",
      format: { contentField: "content" },
      entryLayout: "content",
      columns: ["title", "date"],
      schema: {
        title: fields.slug({
          name: { label: "Title" },
          slug: {
            label: "URL slug",
            description: "Part of the post URL. Don't change it after publishing.",
          },
        }),
        description: fields.text({ label: "Description", multiline: true }),
        date: fields.date({
          label: "Date",
          description: "A future date schedules the post: it goes live on that day.",
          validation: { isRequired: true },
        }),
        updated: fields.date({ label: "Updated" }),
        draft: fields.checkbox({
          label: "Draft",
          description: "Drafts are never published.",
        }),
        archived: fields.checkbox({
          label: "Archived",
          description: "Listed only on /writing/archive. The URL keeps working.",
        }),
        tags: fields.array(fields.text({ label: "Tag" }), {
          label: "Tags",
          itemLabel: (props) => props.value,
        }),
        projects: fields.array(fields.text({ label: "Project slug" }), {
          label: "Related case studies",
          description: "Slugs from Projects, e.g. daily-skyline.",
          itemLabel: (props) => props.value,
        }),
        readTime: fields.integer({ label: "Read time (minutes)", defaultValue: 5 }),
        image: optionalText("Cover image URL", "Leave empty for the typographic cover."),
        seoTitle: optionalText("SEO title", "Only when the title is longer than ~60 characters."),
        metaDescription: optionalText(
          "Meta description",
          "Only when the description is longer than 160 characters.",
        ),
        author: fields.text({
          label: "Author",
          defaultValue: "Murat Hüdavendigâr Öncü",
        }),
        content: fields.mdx({
          label: "Content",
          extension: "md",
          options: {
            // Uploaded images go to public/img/blog; existing posts link to
            // remote image URLs, which keep working as they are.
            image: { directory: "public/img/blog", publicPath: "/img/blog/" },
          },
        }),
      },
    }),
  },
  singletons: {
    projects: singleton({
      label: "Projects",
      path: "data/projects",
      format: { data: "json" },
      schema: {
        projects: fields.array(
          fields.object({
            name: fields.text({ label: "Name" }),
            slug: fields.text({
              label: "Slug",
              description: "Case study URL: /work/<slug>. Don't change it after publishing.",
            }),
            tier: fields.select({
              label: "Tier",
              options: [
                { label: "Selected", value: "selected" },
                { label: "Earlier", value: "earlier" },
              ],
              defaultValue: "earlier",
            }),
            category: optionalText("Category", "e.g. Web App · AI"),
            language: fields.text({ label: "Platform / language" }),
            description: fields.text({ label: "Description", multiline: true }),
            metaDescription: optionalText("Meta description", "Only when the description is too long."),
            img: fields.text({ label: "Cover image path" }),
            coverFit: optionalText("Cover fit", "cover or contain"),
            mockup: optionalText("Mockup", "iphone, none, or empty"),
            url: optionalText("Website URL"),
            offline: fields.checkbox({
              label: "Website offline",
              description: "Hides every link to the website until it is back.",
            }),
            appStoreUrl: optionalText("App Store URL"),
            playStoreUrl: optionalText("Google Play URL"),
            downloadUrl: optionalText("Download URL", "Becomes the main button when set."),
            ctaLabel: optionalText("Button label"),
            github: optionalText("GitHub URL"),
            stack: fields.array(fields.text({ label: "Technology" }), {
              label: "Stack",
              itemLabel: (props) => props.value,
            }),
            problem: fields.text({ label: "Problem", multiline: true }),
            approach: fields.text({ label: "Approach", multiline: true }),
            tradeoffs: fields.text({ label: "Trade-offs", multiline: true }),
            outcome: fields.text({ label: "Outcome", multiline: true }),
            lessons: fields.text({ label: "Lessons", multiline: true }),
          }),
          {
            label: "Projects",
            description: "Order here is the order on /work.",
            itemLabel: (props) => props.fields.name.value || "New project",
          },
        ),
      },
    }),
  },
});
