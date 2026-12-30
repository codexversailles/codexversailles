import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  renderFeaturedCard,
  renderGridCard,
  renderHeroCard,
  renderMoreProjectRow,
  renderSocialButton,
  renderWebsitePill,
} from "./svg-cards.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ASSETS_DIR = path.join(ROOT, "assets");
const CONFIG_PATH = path.join(ROOT, "profile.config.json");
const SNAPSHOT_PATH = path.join(ROOT, "scripts", "last-snapshot.json");

const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "";

function buildHeaders() {
  const headers = {
    "User-Agent": "codexversailles-profile-readme",
    Accept: "application/vnd.github+json",
  };
  if (GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${GITHUB_TOKEN}`;
  }
  return headers;
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: buildHeaders() });
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status} for ${url}`);
  }
  return res.json();
}

async function fetchProfileData(config) {
  const username = config.username;
  const user = await fetchJson(`https://api.github.com/users/${username}`);
  const allRepos = await fetchJson(
    `https://api.github.com/users/${username}/repos?per_page=100&sort=updated`
  );
  const byName = new Map(allRepos.map((r) => [r.name, r]));

  const requestedRepos = [
    config.featured.repo,
    ...config.grid.map((item) => item.repo),
    ...config.moreProjects.map((item) => item.repo),
  ];

  const uniqueNames = [...new Set(requestedRepos)];
  const repoMap = {};

  for (const name of uniqueNames) {
    const raw =
      byName.get(name) ||
      (await fetchJson(`https://api.github.com/repos/${username}/${name}`));

    let languages = [];
    if (name === config.featured.repo) {
      try {
        const langObj = await fetchJson(
          `https://api.github.com/repos/${raw.full_name}/languages`
        );
        languages = Object.entries(langObj)
          .sort((a, b) => b[1] - a[1])
          .map(([lang]) => lang);
      } catch {
        languages = raw.language ? [raw.language] : [];
      }
    } else if (raw.language) {
      languages = [raw.language];
    }

    repoMap[name] = {
      name: raw.name,
      fullName: raw.full_name,
      description: raw.description || `Open-source project by @${username}.`,
      homepage: raw.homepage || null,
      url: raw.html_url,
      language: raw.language || languages[0] || "Code",
      languages,
      stars: raw.stargazers_count || 0,
      forks: raw.forks_count || 0,
      pushedAt: raw.pushed_at,
    };
  }

  return {
    fetchedAt: new Date().toISOString(),
    profile: {
      username,
      name: config.profile?.name || user.name || username,
      bio: config.profile?.bio || user.bio || "",
      website: config.profile?.website || user.blog || "",
      websiteLabel: config.profile?.websiteLabel || "",
      eyebrow:
        config.profile?.eyebrow ||
        `@${username}${user.location ? ` \u00b7 ${user.location}` : ""}`,
    },
    repos: repoMap,
  };
}

async function loadDataWithFallback(config) {
  try {
    const live = await fetchProfileData(config);
    await writeFile(SNAPSHOT_PATH, JSON.stringify(live, null, 2) + "\n", "utf8");
    return live;
  } catch (err) {
    console.warn(`Live GitHub fetch failed (${err.message}); falling back to snapshot.`);
    const cached = await readFile(SNAPSHOT_PATH, "utf8");
    return JSON.parse(cached);
  }
}

function pictureTag(name, alt, widthAttr) {
  const w = widthAttr ? ` width="${widthAttr}"` : "";
  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/${name}-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./assets/${name}-light.svg" />
  <img alt="${alt}" src="./assets/${name}-dark.svg"${w} />
</picture>`;
}

function buildReadme(config, data) {
  const { profile, repos } = data;
  const featured = repos[config.featured.repo];
  const featuredHref = featured.homepage || featured.url;

  const gridPairs = [];
  for (let i = 0; i < config.grid.length; i += 2) {
    const leftCfg = config.grid[i];
    const rightCfg = config.grid[i + 1];
    const leftRepo = repos[leftCfg.repo];
    const leftBlock = `<a href="${leftRepo.url}">
    ${pictureTag(`card-${i + 1}`, leftRepo.name, "49%").replace(/\n/g, "\n    ")}
  </a>`;

    if (rightCfg) {
      const rightRepo = repos[rightCfg.repo];
      const rightBlock = `<a href="${rightRepo.url}">
    ${pictureTag(`card-${i + 2}`, rightRepo.name, "49%").replace(/\n/g, "\n    ")}
  </a>`;
      gridPairs.push(`<p align="center">\n  ${leftBlock}&nbsp;\n  ${rightBlock}\n</p>`);
    } else {
      gridPairs.push(`<p align="center">\n  ${leftBlock}\n</p>`);
    }
  }

  const moreRows = config.moreProjects
    .map((item, idx) => {
      const repo = repos[item.repo];
      return `<a href="${repo.url}">
  ${pictureTag(`more-${idx + 1}`, repo.fullName, "100%").replace(/\n/g, "\n  ")}
</a>`;
    })
    .join("\n\n");

  const socialButtons = config.socials
    .map(
      (social) => `<a href="${social.url}">
    ${pictureTag(`social-${social.id}`, social.label, "148").replace(/\n/g, "\n    ")}
  </a>`
    )
    .join("&nbsp;\n  ");

  const websiteSection = profile.website
    ? `\n<p>\n  <a href="${profile.website}">\n    ${pictureTag("website", profile.websiteLabel || profile.website).replace(/\n/g, "\n    ")}\n  </a>\n</p>\n`
    : "";

  return `<p>
  ${pictureTag("hero", profile.name, "100%").replace(/\n/g, "\n  ")}
</p>
${websiteSection}
<h3>Projects</h3>

<p>
  <a href="${featuredHref}">
    ${pictureTag("featured", featured.name, "100%").replace(/\n/g, "\n    ")}
  </a>
</p>

${gridPairs.join("\n\n")}

<h3>More projects</h3>

${moreRows}

<br />

<p align="center">
  ${socialButtons}
</p>
`;
}

function buildPreviewHtml(config, data) {
  const featured = data.repos[config.featured.repo];
  const gridHtml = config.grid
    .map(
      (item, idx) =>
        `<a class="card-link" href="${data.repos[item.repo].url}" target="_blank" rel="noreferrer"><img data-asset="card-${idx + 1}" alt="${item.repo}" /></a>`
    )
    .join("\n        ");

  const moreHtml = config.moreProjects
    .map(
      (item, idx) =>
        `<a class="row-link" href="${data.repos[item.repo].url}" target="_blank" rel="noreferrer"><img data-asset="more-${idx + 1}" alt="${item.repo}" /></a>`
    )
    .join("\n      ");

  const socialHtml = config.socials
    .map(
      (social) =>
        `<a href="${social.url}" target="_blank" rel="noreferrer"><img data-asset="social-${social.id}" alt="${social.label}" width="148" /></a>`
    )
    .join("\n        ");

  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${data.profile.name} — GitHub README Preview</title>
  <style>
    :root {
      --bg: #0d1117;
      --border: #30363d;
      --text: #e6edf3;
      --muted: #8b949e;
      --bar: #161b22;
    }
    html[data-theme="light"] {
      --bg: #ffffff;
      --border: #d0d7de;
      --text: #1f2328;
      --muted: #59636e;
      --bar: #f6f8fa;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      transition: background 180ms ease, color 180ms ease;
    }
    .toolbar {
      position: sticky;
      top: 0;
      z-index: 10;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 24px;
      background: var(--bar);
      border-bottom: 1px solid var(--border);
    }
    .toolbar span { font-size: 13px; color: var(--muted); }
    .toolbar button {
      appearance: none;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text);
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    main {
      max-width: 888px;
      margin: 28px auto 64px;
      padding: 24px;
      border: 1px solid var(--border);
      border-radius: 12px;
    }
    img { display: block; max-width: 100%; height: auto; }
    .hero img, .featured img, .more img { width: 100%; }
    .website { margin: 12px 0 24px; }
    .website img { width: auto; }
    h3 {
      margin: 24px 0 12px;
      font-size: 18px;
      font-weight: 600;
      letter-spacing: -0.01em;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
      margin-top: 14px;
    }
    .more {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .socials {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 10px;
      margin-top: 28px;
    }
    a { text-decoration: none; }
    @media (max-width: 640px) {
      .grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span>GitHub Profile README Preview · @${data.profile.username}</span>
    <button id="toggleTheme" type="button">Switch to Light Mode</button>
  </div>
  <main>
    <div class="hero">
      <img data-asset="hero" alt="${data.profile.name}" />
    </div>
    <div class="website">
      <a href="${data.profile.website}" target="_blank" rel="noreferrer">
        <img data-asset="website" alt="${data.profile.websiteLabel}" />
      </a>
    </div>
    <h3>Projects</h3>
    <div class="featured">
      <a href="${featured.homepage || featured.url}" target="_blank" rel="noreferrer">
        <img data-asset="featured" alt="${featured.name}" />
      </a>
    </div>
    <div class="grid">
        ${gridHtml}
    </div>
    <h3>More projects</h3>
    <div class="more">
      ${moreHtml}
    </div>
    <div class="socials">
        ${socialHtml}
    </div>
  </main>
  <script>
    const root = document.documentElement;
    const btn = document.getElementById("toggleTheme");
    function applyTheme(mode) {
      root.dataset.theme = mode;
      document.querySelectorAll("img[data-asset]").forEach((img) => {
        img.src = "./assets/" + img.dataset.asset + "-" + mode + ".svg";
      });
      btn.textContent = mode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode";
    }
    btn.addEventListener("click", () => {
      applyTheme(root.dataset.theme === "dark" ? "light" : "dark");
    });
    const params = new URLSearchParams(location.search);
    applyTheme(params.get("theme") === "light" ? "light" : "dark");
  </script>
</body>
</html>
`;
}

async function main() {
  const config = JSON.parse(await readFile(CONFIG_PATH, "utf8"));
  const data = await loadDataWithFallback(config);
  await mkdir(ASSETS_DIR, { recursive: true });

  const writes = [];
  for (const mode of ["dark", "light"]) {
    writes.push(
      writeFile(
        path.join(ASSETS_DIR, `hero-${mode}.svg`),
        renderHeroCard(data.profile, mode),
        "utf8"
      )
    );
    if (data.profile.website) {
      writes.push(
        writeFile(
          path.join(ASSETS_DIR, `website-${mode}.svg`),
          renderWebsitePill(data.profile, mode),
          "utf8"
        )
      );
    }
    writes.push(
      writeFile(
        path.join(ASSETS_DIR, `featured-${mode}.svg`),
        renderFeaturedCard(data.repos[config.featured.repo], config.featured, mode),
        "utf8"
      )
    );
    config.grid.forEach((item, idx) => {
      writes.push(
        writeFile(
          path.join(ASSETS_DIR, `card-${idx + 1}-${mode}.svg`),
          renderGridCard(data.repos[item.repo], item, mode),
          "utf8"
        )
      );
    });
    config.moreProjects.forEach((item, idx) => {
      writes.push(
        writeFile(
          path.join(ASSETS_DIR, `more-${idx + 1}-${mode}.svg`),
          renderMoreProjectRow(data.repos[item.repo], item, mode),
          "utf8"
        )
      );
    });
    config.socials.forEach((social) => {
      writes.push(
        writeFile(
          path.join(ASSETS_DIR, `social-${social.id}-${mode}.svg`),
          renderSocialButton(social, mode),
          "utf8"
        )
      );
    });
  }

  writes.push(writeFile(path.join(ROOT, "README.md"), buildReadme(config, data), "utf8"));
  writes.push(
    writeFile(path.join(ROOT, "preview.html"), buildPreviewHtml(config, data), "utf8")
  );

  await Promise.all(writes);
  console.log(`Generated ${writes.length - 2} SVGs, README.md, and preview.html for @${config.username}.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
