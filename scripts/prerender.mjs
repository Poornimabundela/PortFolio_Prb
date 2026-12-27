import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import { renderToString } from "react-dom/server";
import { createServer, loadEnv } from "vite";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const mode = process.env.NODE_ENV || "production";
const rootEnv = loadEnv(mode, root, "");
const serverEnv = loadEnv(mode, path.join(root, "server"), "");
const apiBase = (process.env.VITE_API_URL || rootEnv.VITE_API_URL || "https://portfolio-prb-1.onrender.com/api").replace(/\/+$/, "");
const prerenderApiBase = (process.env.VITE_PRERENDER_API_URL || rootEnv.VITE_PRERENDER_API_URL || apiBase).replace(/\/+$/, "");
const siteUrl = (process.env.VITE_SITE_URL || rootEnv.VITE_SITE_URL || "https://YOUR-DOMAIN.com").replace(/\/+$/, "");
const requestOrigin = process.env.VITE_PRERENDER_ORIGIN
  || rootEnv.VITE_PRERENDER_ORIGIN
  || serverEnv.FRONTEND_URL
  || "http://localhost:5173";

if (!["http:", "https:"].includes(new URL(siteUrl).protocol)) {
  throw new Error("VITE_SITE_URL must use http or https.");
}

function projectSlug(project) {
  const titleSlug = project.title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${titleSlug || "project"}-${project._id}`;
}

async function getPublicData(endpoint) {
  const response = await fetch(`${prerenderApiBase}/${endpoint}`, {
    headers: { Origin: requestOrigin },
  });
  if (!response.ok) {
    throw new Error(`Could not prerender /${endpoint}: API returned ${response.status}.`);
  }
  return response.json();
}

function escapeAttribute(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function safeJson(value) {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function pageHtml(template, markup, data, page) {
  const rootToken = '<div id="root"></div>';
  if (!template.includes(rootToken)) throw new Error("Could not find the React root in built index.html.");
  let html = template.replace(rootToken, `<div id="root">${markup}</div>`);
  const dataScript = /<script id="portfolio-initial-data" type="application\/json">[\s\S]*?<\/script>/;
  if (!dataScript.test(html)) throw new Error("Could not find the prerender data script in index.html.");
  html = html.replace(
    dataScript,
    `<script id="portfolio-initial-data" type="application/json">${safeJson(data)}</script>`,
  );

  html = html.replace(/<title>[^<]*<\/title>/i, `<title>${escapeAttribute(page.title)}</title>`);
  const setProperty = (property, value) => {
    const tagPattern = new RegExp(`<meta[^>]*\\bproperty="${property.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`, "i");
    if (!tagPattern.test(html)) throw new Error(`Missing Open Graph tag ${property} in index.html.`);
    html = html.replace(tagPattern, (tag) => tag.replace(/\s+content="[^"]*"/i, ` content="${escapeAttribute(value)}"`));
  };
  const setName = (name, value) => {
    const tagPattern = new RegExp(`<meta[^>]*\\bname="${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`, "i");
    if (!tagPattern.test(html)) throw new Error(`Missing meta tag ${name} in index.html.`);
    html = html.replace(tagPattern, (tag) => tag.replace(/\s+content="[^"]*"/i, ` content="${escapeAttribute(value)}"`));
  };

  setName("description", page.description);
  setProperty("og:title", page.title);
  setProperty("og:description", page.description);
  setProperty("og:type", page.type || "website");
  setProperty("og:url", page.url);
  setName("twitter:title", page.title);
  setName("twitter:description", page.description);

  const canonicalPattern = /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i;
  if (!canonicalPattern.test(html)) throw new Error("Missing canonical link in index.html.");
  html = html.replace(canonicalPattern, `<link rel="canonical" href="${escapeAttribute(page.url)}" />`);
  return html.replaceAll("https://YOUR-DOMAIN.com", siteUrl);
}

const data = {
  profile: await getPublicData("profile"),
  projects: await getPublicData("projects"),
  videos: await getPublicData("videos"),
  achievements: await getPublicData("achievements"),
  hobbies: await getPublicData("hobbies"),
};
if (!Array.isArray(data.projects)) throw new Error("The public projects API did not return a list.");

const vite = await createServer({
  configFile: path.join(root, "vite.config.js"),
  appType: "custom",
  server: { middlewareMode: true },
});

try {
  const { renderPage } = await vite.ssrLoadModule("/src/entry-server.jsx");
  const template = await readFile(path.join(dist, "index.html"), "utf8");
  const homePage = {
    url: `${siteUrl}/`,
    title: "Poornima R. Bundela | Full Stack Developer Portfolio",
    description: "Portfolio of Poornima R. Bundela, Full Stack Developer. Explore my projects, technical skills and coding profiles.",
  };
  const pages = [{
    route: "/",
    output: path.join(dist, "index.html"),
    data,
    metadata: homePage,
  }];
  const videosPage = {
    url: `${siteUrl}/videos`,
    title: "Project Videos | Poornima R. Bundela",
    description: "Watch project demos and walkthroughs by Poornima R. Bundela.",
  };
  pages.push({
    route: "/videos",
    output: path.join(dist, "videos", "index.html"),
    data,
    metadata: videosPage,
  });

  for (const project of data.projects) {
    const slug = projectSlug(project);
    const pageData = { ...data, project };
    pages.push({
      route: `/projects/${slug}`,
      output: path.join(dist, "projects", slug, "index.html"),
      data: pageData,
      metadata: {
        url: `${siteUrl}/projects/${slug}`,
        title: `${project.title} | Poornima R. Bundela`,
        description: project.description.slice(0, 160),
        type: "article",
      },
    });
  }

  for (const page of pages) {
    const markup = renderPage(page.route, page.data);
    await mkdir(path.dirname(page.output), { recursive: true });
    await writeFile(page.output, pageHtml(template, markup, page.data, page.metadata));
  }

  const urls = pages.map(({ metadata }) => `  <url><loc>${metadata.url}</loc></url>`).join("\n");
  await writeFile(
    path.join(dist, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
  const robotsPath = path.join(dist, "robots.txt");
  const robots = await readFile(robotsPath, "utf8");
  await writeFile(robotsPath, robots.replaceAll("https://YOUR-DOMAIN.com", siteUrl));
  console.info(`Prerendered ${pages.length} public routes using data from ${prerenderApiBase}.`);
} finally {
  await vite.close();
}
