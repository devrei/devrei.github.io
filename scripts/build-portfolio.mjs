import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dataPath = `${root}/portfolio.json`;
const templatePath = `${root}/index.template.html`;
const outputPath = `${root}/index.html`;
const checkOnly = process.argv.includes("--check");

const [dataSource, template] = await Promise.all([
  readFile(dataPath, "utf8"),
  readFile(templatePath, "utf8"),
]);
const portfolio = JSON.parse(dataSource);

function text(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function attribute(value) {
  return text(value).replaceAll('"', "&quot;");
}

function imageTag(image, { className = "", loading = "", fetchPriority = "" } = {}) {
  const attributes = [
    className && `class="${attribute(className)}"`,
    `src="${attribute(image.src)}"`,
    `alt="${attribute(image.alt)}"`,
    `width="${Number(image.width)}"`,
    `height="${Number(image.height)}"`,
    loading && `loading="${loading}"`,
    fetchPriority && `fetchpriority="${fetchPriority}"`,
  ].filter(Boolean);
  return `<img ${attributes.join(" ")}>`;
}

function projectMap(data) {
  return new Map(data.work.projects.map((project) => [project.id, project]));
}

function renderHeader(data) {
  const github = data.footer.links[0];
  const contactHost = new URL(data.site.url).hostname;
  return `    <a class="skip-link" href="#main">Skip to main content</a>

    <header class="site-header">
      <a class="brand" href="/" aria-label="${attribute(data.site.name)} home">
        <span class="brand-mark" aria-hidden="true"></span>
        ${text(data.site.name)}
      </a>
      <div class="header-actions">
        <nav aria-label="Primary navigation">
${data.site.navigation.map((item) => `          <a href="${attribute(item.url)}">${text(item.label)}</a>`).join("\n")}
        </nav>
        <div class="site-tools" aria-label="Portfolio display options" data-site-tools hidden>
          <button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch color theme" title="Switch color theme">
            <svg data-theme-icon="dark" aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18">
              <path d="M20.5 15.3A8.5 8.5 0 0 1 8.7 3.5 8.5 8.5 0 1 0 20.5 15.3Z" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/>
            </svg>
            <svg data-theme-icon="light" aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18" hidden>
              <circle cx="12" cy="12" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/>
              <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2"/>
            </svg>
          </button>
          <button class="tool-button" type="button" data-share-site data-share-title="${attribute(data.site.title)}" data-share-text="${attribute(data.site.socialDescription)}" data-share-url="${attribute(data.site.url)}">
            <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="16" height="16">
              <circle cx="18" cy="5" r="2.5" fill="none" stroke="currentColor" stroke-width="2"/>
              <circle cx="6" cy="12" r="2.5" fill="none" stroke="currentColor" stroke-width="2"/>
              <circle cx="18" cy="19" r="2.5" fill="none" stroke="currentColor" stroke-width="2"/>
              <path d="m8.2 10.8 7.6-4.5m-7.6 6.9 7.6 4.5" fill="none" stroke="currentColor" stroke-width="2"/>
            </svg>
            <span>Share</span>
          </button>
          <button class="tool-button" type="button" data-print-all>Print / PDF</button>
        </div>
      </div>
      <p class="print-contact">${text(contactHost)} · ${text(github.label)}</p>
    </header>`;
}

function renderCapabilities(hero) {
  return `          <dl class="stack" aria-label="Core capabilities used across these projects" aria-describedby="stack-count-note">
${hero.capabilities.map((group) => `            <div>
              <dt>${text(group.label)}</dt>
              <dd>${group.items.map((item) => `<span>${text(item.name)} <strong class="stack-count">${Number(item.count)}</strong></span>`).join("")}</dd>
            </div>`).join("\n")}
          </dl>
          <p class="stack-note" id="stack-count-note">${text(hero.countNote)}</p>`;
}

function renderCarousel(data) {
  const projects = projectMap(data);
  const featured = data.featured.projectIds.map((id) => {
    const project = projects.get(id);
    if (!project?.featured) throw new Error(`Missing featured data for ${id}`);
    return project;
  });
  const first = featured[0];
  return `        <figure class="hero-visual hero-carousel" data-carousel aria-label="${attribute(data.featured.label)}">
          <div class="hero-slides">
${featured.map((project, index) => {
  const feature = project.featured;
  const state = index === 0 ? " is-active" : "";
  const hidden = index === 0 ? "" : ' aria-hidden="true" tabindex="-1"';
  const style = feature.background ? ` style="--slide-bg: ${attribute(feature.background)}"` : "";
  const load = index === 0 ? { fetchPriority: "high" } : { loading: "lazy" };
  return `            <a class="hero-slide${state}" href="${attribute(feature.url)}" data-title="${attribute(project.name)}" data-caption="${attribute(feature.caption)}" aria-label="${attribute(feature.linkLabel)}"${style}${hidden}>
              ${imageTag(feature.image, load)}
            </a>`;
}).join("\n")}
          </div>
          <figcaption>
            <p class="hero-caption" aria-live="off" aria-atomic="true">
              <strong>${text(first.name)}</strong>
              <span>${text(first.featured.caption)}</span>
            </p>
            <div class="carousel-controls">
              <button class="carousel-arrow" type="button" data-carousel-prev aria-label="Show previous project">←</button>
              <div class="carousel-tabs" aria-label="Choose a featured project">
${featured.map((project, index) => `                <button type="button" data-slide-to="${index}" aria-label="Show ${attribute(project.name)}"${index === 0 ? ' aria-current="true"' : ""}></button>`).join("\n")}
              </div>
              <button class="carousel-arrow" type="button" data-carousel-next aria-label="Show next project">→</button>
              <button class="carousel-toggle" type="button" data-carousel-toggle aria-label="Pause automatic slides">Pause</button>
            </div>
          </figcaption>
        </figure>`;
}

function renderHero(data) {
  return `      <section class="hero" aria-labelledby="hero-title">
        <div class="hero-copy-block">
          <p class="eyebrow">${text(data.hero.eyebrow)}</p>
          <h1 id="hero-title">${data.hero.titleLines.map(text).join("<br>")}</h1>
          <p class="hero-copy">${text(data.hero.summary)}</p>
${renderCapabilities(data.hero)}
        </div>
${renderCarousel(data)}
      </section>`;
}

function renderIndex(data) {
  return `      <section class="ai-index" aria-labelledby="ai-index-title">
        <div class="section-heading ai-index-heading">
          <p class="eyebrow">${text(data.aiIndex.eyebrow)}</p>
          <h2 id="ai-index-title">${text(data.aiIndex.title)}</h2>
          <p>${text(data.aiIndex.summary)}</p>
        </div>
        <div class="ai-index-toolbar" data-tag-filter hidden>
          <button class="tag-filter-toggle" type="button" aria-expanded="false" aria-controls="tag-filter-menu" data-tag-filter-toggle>
            <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18">
              <path d="M4 6h16M7 12h10m-7 6h4" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2"/>
            </svg>
            <span data-tag-filter-label>Filter</span>
          </button>
          <div class="tag-filter-menu" id="tag-filter-menu" data-tag-filter-menu hidden>
            <div class="tag-filter-head">
              <strong>Filter by tag</strong>
              <button type="button" data-tag-filter-clear hidden>Clear</button>
            </div>
            <div class="tag-filter-options" data-tag-filter-options></div>
          </div>
        </div>
        <p class="tag-filter-status" data-tag-filter-status aria-live="polite"></p>
        <div class="ai-index-grid">
${data.work.projects.map((project, index) => `          <a href="#${attribute(project.id)}">
            ${imageTag(project.index.image, { className: "ai-index-thumb", loading: index === 0 ? "" : "lazy" })}
            <div class="ai-index-copy">
              <span class="ai-index-number">${String(project.order).padStart(2, "0")} · ${text(project.name)}</span>
              <strong>${text(project.index.title)}</strong>
              <small>${text(project.index.summary)}</small>
            </div>
            <ul class="ai-index-tags" aria-label="${attribute(project.name)} technologies">${project.index.tags.map((tag) => `<li>${text(tag)}</li>`).join("")}</ul>
          </a>`).join("\n")}
        </div>
        <div class="ai-index-more" data-project-load-more-container hidden>
          <button type="button" data-project-load-more>Load 3 more</button>
        </div>
      </section>`;
}

function renderProject(project, index) {
  return `        <article class="project-entry" id="${attribute(project.id)}" aria-labelledby="${attribute(project.id)}-title">
          <div class="project-heading">
            <div>
              <p class="eyebrow">${text(project.eyebrow)}</p>
              <h3 id="${attribute(project.id)}-title">${text(project.name)}</h3>
            </div>
            <div class="entry-links" aria-label="${attribute(project.name)} links">
${project.links.map((link, linkIndex) => `              <a class="${linkIndex === 0 ? "primary-link" : "secondary-link"}" href="${attribute(link.url)}">${text(link.label)}</a>`).join("\n")}
            </div>
          </div>

          <div class="project-card">
            <div class="project-copy">
              <p class="project-type">${text(project.type)}</p>
              <h4>${text(project.headline)}</h4>
              <p>${text(project.summary)}</p>
              <aside class="ai-callout" aria-label="${attribute(project.name)} AI engineering">
                <p class="ai-callout-label">AI engineering</p>
                <p>${text(project.aiEngineering)}</p>
              </aside>
              <ul class="tags" aria-label="Technologies and AI capabilities">
${project.tags.map((tag) => `                <li>${text(tag)}</li>`).join("\n")}
              </ul>
            </div>
            <a class="project-image-link" href="${attribute(project.image.url)}" aria-label="${attribute(project.image.linkLabel)}">
              ${imageTag(project.image, { fetchPriority: index === 0 ? "" : "low" })}
            </a>
          </div>
        </article>`;
}

function renderWork(data) {
  return `      <section class="work" id="work" aria-labelledby="work-title">
        <div class="section-heading work-heading">
          <p class="eyebrow">${text(data.work.eyebrow)}</p>
          <h2 id="work-title">${text(data.work.title)}</h2>
        </div>

${data.work.projects.map(renderProject).join("\n\n")}
      </section>`;
}

function renderPrinciples(data) {
  return `      <section class="principles" aria-labelledby="principles-title">
        <div class="section-heading">
          <p class="eyebrow">${text(data.principles.eyebrow)}</p>
          <h2 id="principles-title">${text(data.principles.title)}</h2>
        </div>
        <div class="principle-grid">
${data.principles.items.map((item) => `          <article>
            <h3>${text(item.title)}</h3>
            <p>${text(item.summary)}</p>
          </article>`).join("\n")}
        </div>
      </section>`;
}

function renderFooter(data) {
  return `    <a class="back-to-index" href="#ai-index-title" data-back-to-index hidden>
      <span aria-hidden="true">↑</span>
      Back to list
    </a>

    <p class="action-status" role="status" aria-live="polite" aria-atomic="true" data-action-status></p>

    <footer>
      <p>${text(data.footer.message)}</p>
${data.footer.links.map((link) => `      <a href="${attribute(link.url)}">${text(link.label)}</a>`).join("\n")}
    </footer>`;
}

function validate(data) {
  const projects = data.work?.projects ?? [];
  const ids = projects.map((project) => project.id);
  if (data.version !== 1) throw new Error(`Unsupported portfolio version: ${data.version}`);
  if (!data.site.socialImage?.url || !data.site.socialImage?.alt) {
    throw new Error("Site social image metadata is required");
  }
  if (new Set(ids).size !== ids.length) throw new Error("Project ids must be unique");
  if (projects.some((project) => !project.name || !project.summary || !project.index)) {
    throw new Error("Every project needs a name, summary and index entry");
  }
  if (data.featured.projectIds.some((id) => !ids.includes(id))) {
    throw new Error("Featured projects must reference an existing project id");
  }
}

function renderBody(data) {
  return `${renderHeader(data)}

    <main id="main">
${renderHero(data)}

${renderIndex(data)}

${renderWork(data)}

${renderPrinciples(data)}
    </main>

${renderFooter(data)}`;
}

validate(portfolio);
const replacements = {
  "{{DESCRIPTION}}": attribute(portfolio.site.description),
  "{{CANONICAL_URL}}": attribute(portfolio.site.url),
  "{{TITLE}}": text(portfolio.site.title),
  "{{SOCIAL_DESCRIPTION}}": attribute(portfolio.site.socialDescription),
  "{{SOCIAL_IMAGE_URL}}": attribute(portfolio.site.socialImage.url),
  "{{SOCIAL_IMAGE_ALT}}": attribute(portfolio.site.socialImage.alt),
  "{{SOCIAL_IMAGE_WIDTH}}": String(Number(portfolio.site.socialImage.width)),
  "{{SOCIAL_IMAGE_HEIGHT}}": String(Number(portfolio.site.socialImage.height)),
  "{{SOCIAL_IMAGE_TYPE}}": attribute(portfolio.site.socialImage.type),
  "{{BODY}}": renderBody(portfolio),
};

let output = template;
for (const [token, value] of Object.entries(replacements)) output = output.replaceAll(token, value);
if (/\{\{[A-Z_]+\}\}/.test(output)) throw new Error("Template contains an unresolved token");

if (checkOnly) {
  const current = await readFile(outputPath, "utf8");
  if (current !== output) {
    console.error("index.html is out of date. Run: node scripts/build-portfolio.mjs");
    process.exitCode = 1;
  } else {
    console.log("index.html matches portfolio.json");
  }
} else {
  await writeFile(outputPath, output);
  console.log(`Generated index.html from portfolio.json (${portfolio.work.projects.length} projects)`);
}
