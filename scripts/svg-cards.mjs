import {
  FONT_MONO,
  FONT_SANS,
  LANGUAGE_COLORS,
  THEMES,
  escapeXml,
  estimateTextWidth,
  formatCount,
  formatShortDate,
  renderIcon,
  shortLanguageLabel,
  truncateText,
  wrapText,
} from "./svg-helpers.mjs";

export function renderHeroCard(profile, mode) {
  const t = THEMES[mode];
  const width = 840;
  const height = 198;
  const bioLines = wrapText(profile.bio, 468, 3, 14, 400);

  const bands = [[], [], [], [], []];
  for (let col = 0; col < 25; col += 1) {
    for (let row = 0; row < 13; row += 1) {
      const cx = 472 + col * 14.5;
      const cy = 14 + row * 14.2;
      const nx = col / 24;
      const ny = row / 12;
      const wave = 0.5 + 0.34 * Math.sin(nx * 3.1 - 0.6) - Math.abs(ny - 0.48) * 0.72;
      const intensity = Math.max(0, Math.min(1, nx * 1.12 * wave + nx * nx * 0.35));
      if (intensity < 0.08) continue;
      const r = (0.85 + intensity * 1.65).toFixed(2);
      const baseOpacity = (intensity * t.dotMaxOpacity).toFixed(3);
      const band = (col + row) % 5;
      bands[band].push(
        `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r}" fill="${t.dotColor}" opacity="${baseOpacity}" />`
      );
    }
  }
  const dotsSvg = bands
    .map((items, idx) => `<g class="band b${idx}">${items.join("")}</g>`)
    .join("\n    ");

  const bioSvg = bioLines
    .map(
      (line, idx) =>
        `<text x="36" y="${117 + idx * 21.5}" font-family="${FONT_SANS}" font-size="14" font-weight="400" fill="${t.textSecondary}">${escapeXml(line)}</text>`
    )
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="hero-title">
  <title id="hero-title">${escapeXml(profile.name)}</title>
  <defs>
    <linearGradient id="heroBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${t.heroBgStart}" />
      <stop offset="100%" stop-color="${t.heroBgEnd}" />
    </linearGradient>
    <radialGradient id="heroGlow" cx="84%" cy="46%" r="48%">
      <stop offset="0%" stop-color="${t.heroGlow}" />
      <stop offset="100%" stop-color="${t.heroGlow}" stop-opacity="0" />
    </radialGradient>
    <clipPath id="heroClip">
      <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="16" />
    </clipPath>
  </defs>
  <style><![CDATA[
    .band { animation: dotBreath 5.2s ease-in-out infinite; }
    .b0 { animation-delay: 0s; }
    .b1 { animation-delay: 0.7s; }
    .b2 { animation-delay: 1.4s; }
    .b3 { animation-delay: 2.1s; }
    .b4 { animation-delay: 2.8s; }
    @keyframes dotBreath {
      0%, 100% { opacity: 0.58; }
      50% { opacity: 1; }
    }
    @media (prefers-reduced-motion: reduce) {
      .band { animation: none; opacity: 1; }
    }
  ]]></style>
  <g clip-path="url(#heroClip)">
    <rect width="${width}" height="${height}" fill="url(#heroBg)" />
    <rect width="${width}" height="${height}" fill="url(#heroGlow)" />
    ${dotsSvg}
  </g>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="16" fill="none" stroke="${t.border}" stroke-width="1" />
  <text x="36" y="45" font-family="${FONT_MONO}" font-size="11.5" font-weight="600" letter-spacing="0.04em" fill="${t.textMuted}">${escapeXml(profile.eyebrow)}</text>
  <text x="36" y="84" font-family="${FONT_SANS}" font-size="31" font-weight="700" letter-spacing="-0.025em" fill="${t.textPrimary}">${escapeXml(profile.name)}</text>
  ${bioSvg}
</svg>`;
}

export function renderWebsitePill(profile, mode) {
  const t = THEMES[mode];
  const label = profile.websiteLabel || profile.website.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const labelWidth = estimateTextWidth(label, 13, 500);
  const width = Math.ceil(14 + 15 + 8 + labelWidth + 8 + 13 + 14);
  const height = 38;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="site-title">
  <title id="site-title">${escapeXml(label)}</title>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="19" fill="${t.pillBg}" stroke="${t.pillBorder}" stroke-width="1" />
  ${renderIcon("globe", t.textSecondary, 15, 13, 11.5)}
  <text x="36" y="23.5" font-family="${FONT_SANS}" font-size="13" font-weight="500" fill="${t.pillText}">${escapeXml(label)}</text>
  ${renderIcon("arrowUpRight", t.textMuted, 13, width - 27, 12.5)}
</svg>`;
}

export function renderFeaturedCard(repo, config, mode) {
  const t = THEMES[mode];
  const width = 840;
  const stageHeight = 218;
  const footerHeight = 98;
  const height = stageHeight + footerHeight;

  const typingLines = wrapText(repo.description, 444, 4, 17, 600);
  const footerLines = wrapText(repo.description, 788, 2, 13, 400);
  const langs = (repo.languages.length ? repo.languages : [repo.language || "Code"]).slice(0, 4);

  const pills = [];
  let px = 550;
  let py = 68;
  const pillMaxRight = 806;
  for (const lang of langs) {
    const label = shortLanguageLabel(lang);
    const pillW = Math.ceil(estimateTextWidth(label, 11.5, 500) + 30);
    if (px + pillW > pillMaxRight && px > 550) {
      px = 550;
      py += 32;
    }
    const dotColor = LANGUAGE_COLORS[lang] || "#64748b";
    pills.push(
      `<g transform="translate(${px}, ${py})">
        <rect width="${pillW}" height="25" rx="12.5" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <circle cx="11.5" cy="12.5" r="3.5" fill="${dotColor}" />
        <text x="20.5" y="16.5" font-family="${FONT_SANS}" font-size="11.5" font-weight="500" fill="#1e293b">${escapeXml(label)}</text>
      </g>`
    );
    px += pillW + 7;
  }

  const ctaY = py + 38;
  const hasHomepage = Boolean(repo.homepage);
  const ctaLabel = hasHomepage ? "Visit website" : "View on GitHub";
  const ctaWidth = Math.ceil(estimateTextWidth(ctaLabel, 12.5, 600) + 46);
  const homepageHost = hasHomepage
    ? repo.homepage.replace(/^https?:\/\//, "").replace(/\/$/, "")
    : "";

  const typingSvg = typingLines
    .map((line, idx) => {
      const y = 66 + idx * 27;
      const lineW = Math.min(458, Math.ceil(estimateTextWidth(line, 17, 600) + 12));
      return `
    <g clip-path="url(#typeZone)">
      <text x="40" y="${y}" font-family="${FONT_SANS}" font-size="17" font-weight="600" letter-spacing="-0.015em" fill="#0f172a">${escapeXml(line)}</text>
      <g class="c${idx}">
        <rect x="40" y="${y - 19}" width="${lineW + 24}" height="25" fill="#ffffff" />
        <rect class="caret k${idx}" x="39" y="${y - 16}" width="2.4" height="19" rx="1.2" fill="#f04a2b" />
      </g>
    </g>`;
    })
    .join("");

  const keyframeParts = typingLines
    .map((line, idx) => {
      const lineW = Math.min(458, Math.ceil(estimateTextWidth(line, 17, 600) + 10));
      const startPct = idx * 14;
      const endPct = startPct + 13;
      return `
    .c${idx} { animation: reveal${idx} 9.5s linear infinite; }
    .k${idx} { animation: caret${idx} 9.5s linear infinite; }
    @keyframes reveal${idx} {
      0%, ${startPct}% { transform: translateX(0px); }
      ${endPct}%, 92% { transform: translateX(${lineW + 18}px); }
      96%, 100% { transform: translateX(0px); }
    }
    @keyframes caret${idx} {
      0%, ${Math.max(0, startPct - 0.5)}% { opacity: 0; }
      ${startPct + 0.5}%, ${endPct - 1}% { opacity: 1; }
      ${endPct + 0.5}%, 100% { opacity: 0; }
    }`;
    })
    .join("");

  const subMetaY = ctaY + 50;
  const subMetaSvg =
    repo.stars > 0
      ? `${renderIcon("star", "#f59e0b", 13, 550, subMetaY - 11)}
         <text x="568" y="${subMetaY}" font-family="${FONT_SANS}" font-size="12" font-weight="600" class="num" fill="#334155">${formatCount(repo.stars)} ${repo.stars === 1 ? "star" : "stars"}</text>`
      : hasHomepage
      ? `<circle cx="555" cy="${subMetaY - 4}" r="3.5" fill="#10b981" class="liveDot" />
         <text x="565" y="${subMetaY}" font-family="${FONT_MONO}" font-size="11" font-weight="500" fill="#64748b">${escapeXml(truncateText(homepageHost, 232, 11, 500, true))}</text>`
      : `${renderIcon("clock", "#64748b", 12, 550, subMetaY - 10)}
         <text x="567" y="${subMetaY}" font-family="${FONT_SANS}" font-size="11.5" font-weight="500" fill="#64748b">Updated ${escapeXml(formatShortDate(repo.pushedAt))}</text>`;

  const footerDescSvg = footerLines
    .map(
      (line, idx) =>
        `<text x="24" y="${275 + idx * 18.5}" font-family="${FONT_SANS}" font-size="13" font-weight="400" fill="${t.textSecondary}">${escapeXml(line)}</text>`
    )
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="feat-title">
  <title id="feat-title">${escapeXml(repo.name)} \u2014 ${escapeXml(repo.description)}</title>
  <defs>
    <linearGradient id="coralBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ff6640" />
      <stop offset="100%" stop-color="#ea4328" />
    </linearGradient>
    <radialGradient id="coralGlow" cx="18%" cy="15%" r="65%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
    </radialGradient>
    <filter id="cardShadow" x="-4%" y="-6%" width="108%" height="118%">
      <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#5c1306" flood-opacity="0.22" />
    </filter>
    <clipPath id="outerCard">
      <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="20" />
    </clipPath>
    <clipPath id="typeZone">
      <rect x="36" y="34" width="464" height="148" />
    </clipPath>
  </defs>
  <style><![CDATA[
    .num { font-variant-numeric: tabular-nums; }
    .liveDot { animation: livePulse 2.4s ease-in-out infinite; }
    @keyframes livePulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }
    ${keyframeParts}
    @media (prefers-reduced-motion: reduce) {
      .c0, .c1, .c2, .c3 { display: none; }
      .liveDot { animation: none; }
    }
  ]]></style>
  <g clip-path="url(#outerCard)">
    <rect x="0" y="0" width="${width}" height="${stageHeight}" fill="url(#coralBg)" />
    <rect x="0" y="0" width="${width}" height="${stageHeight}" fill="url(#coralGlow)" />
    <rect x="10" y="10" width="820" height="198" rx="10" fill="#ffffff" filter="url(#cardShadow)" />
    ${typingSvg}
    <line x1="522" y1="30" x2="522" y2="188" stroke="#eef2f6" stroke-width="1" />
    <text x="550" y="54" font-family="${FONT_SANS}" font-size="11.5" font-weight="600" letter-spacing="0.02em" fill="#64748b">Built with</text>
    ${pills.join("\n    ")}
    <g transform="translate(550, ${ctaY})">
      <rect width="${ctaWidth}" height="32" rx="16" fill="#0f172a" />
      <text x="16" y="20.5" font-family="${FONT_SANS}" font-size="12.5" font-weight="600" fill="#ffffff">${escapeXml(ctaLabel)}</text>
      ${renderIcon("arrowUpRight", "#cbd5e1", 13, ctaWidth - 26, 9.5)}
    </g>
    ${subMetaSvg}
    <rect x="0" y="${stageHeight}" width="${width}" height="${footerHeight}" fill="${t.cardSurface}" />
    <line x1="0" y1="${stageHeight}" x2="${width}" y2="${stageHeight}" stroke="${t.borderSubtle}" stroke-width="1" />
    ${renderIcon(config.icon || "layers", "#ff6640", 17, 24, 234)}
    <text x="48" y="248" font-family="${FONT_SANS}" font-size="15.5" font-weight="700" letter-spacing="-0.015em" fill="${t.textPrimary}">${escapeXml(repo.name)}</text>
    <text x="800" y="247" text-anchor="end" font-family="${FONT_SANS}" font-size="12.5" font-weight="500" fill="${t.linkColor}">${escapeXml(ctaLabel)}</text>
    ${renderIcon("arrowUpRight", t.linkColor, 13, 804, 236)}
    ${footerDescSvg}
  </g>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="20" fill="none" stroke="${t.border}" stroke-width="1" />
</svg>`;
}

function renderCardFooter(repo, iconName, accentColor, t, width, stageHeight) {
  const titleText = truncateText(repo.name, width - 64, 14.5, 700);
  const descLines = wrapText(repo.description, width - 36, 2, 12, 400);
  const langLabel = shortLanguageLabel(repo.language);
  const langColor = LANGUAGE_COLORS[repo.language] || accentColor;

  const descSvg = descLines
    .map(
      (line, idx) =>
        `<text x="18" y="${stageHeight + 45 + idx * 16.5}" font-family="${FONT_SANS}" font-size="12" font-weight="400" fill="${t.textSecondary}">${escapeXml(line)}</text>`
    )
    .join("\n    ");

  const rightStatSvg =
    repo.stars > 0
      ? `${renderIcon("star", t.starColor, 12, width - 48, stageHeight + 70)}
         <text x="${width - 18}" y="${stageHeight + 80}" text-anchor="end" font-family="${FONT_SANS}" font-size="11.5" font-weight="600" class="num" fill="${t.textSecondary}">${formatCount(repo.stars)}</text>`
      : `<circle cx="${width - 26 - Math.ceil(estimateTextWidth(langLabel, 11.5, 500))}" cy="${stageHeight + 76}" r="3.5" fill="${langColor}" />
         <text x="${width - 18}" y="${stageHeight + 80}" text-anchor="end" font-family="${FONT_SANS}" font-size="11.5" font-weight="500" fill="${t.textMuted}">${escapeXml(langLabel)}</text>`;

  return `
    <rect x="0" y="${stageHeight}" width="${width}" height="96" fill="${t.cardSurface}" />
    <line x1="0" y1="${stageHeight}" x2="${width}" y2="${stageHeight}" stroke="${t.borderSubtle}" stroke-width="1" />
    ${renderIcon(iconName, accentColor, 15, 18, stageHeight + 13)}
    <text x="39" y="${stageHeight + 25.5}" font-family="${FONT_SANS}" font-size="14.5" font-weight="700" letter-spacing="-0.01em" fill="${t.textPrimary}">${escapeXml(titleText)}</text>
    ${descSvg}
    <text x="18" y="${stageHeight + 80}" font-family="${FONT_SANS}" font-size="11.5" font-weight="500" fill="${t.linkColor}">View on GitHub</text>
    ${renderIcon("arrowUpRight", t.linkColor, 11.5, 102, stageHeight + 70.5)}
    ${rightStatSvg}`;
}

export function renderGridCard(repo, config, mode) {
  const t = THEMES[mode];
  const width = 412;
  const stageHeight = 182;
  const height = stageHeight + 96;

  if (config.style === "waveform") {
    const pitchLines = wrapText(repo.description, 368, 3, 13.5, 600);
    const barCount = 36;
    const bars = [];
    for (let i = 0; i < barCount; i += 1) {
      const u = (i / (barCount - 1)) * 2 - 1;
      const envelope = Math.exp(-u * u * 2.1);
      const jitter = 0.62 + 0.38 * Math.abs(Math.sin(i * 1.9 + 0.4));
      const barH = Math.max(8, Math.round(52 * envelope * jitter));
      const bx = 26 + i * 10;
      const by = 142 - barH / 2;
      const delay = ((i % 9) * 0.14).toFixed(2);
      const dur = (1.6 + (i % 5) * 0.22).toFixed(2);
      const opacity = (0.45 + envelope * 0.5).toFixed(2);
      bars.push(
        `<rect class="bar" x="${bx}" y="${by.toFixed(1)}" width="4.8" height="${barH}" rx="2.4" fill="#ffffff" fill-opacity="${opacity}" style="animation-delay:${delay}s;animation-duration:${dur}s" />`
      );
    }

    const pitchSvg = pitchLines
      .map(
        (line, idx) =>
          `<text x="20" y="${36 + idx * 20}" font-family="${FONT_SANS}" font-size="13.5" font-weight="600" fill="#ffffff" fill-opacity="${idx === 2 ? "0.78" : "0.96"}">${escapeXml(line)}</text>`
      )
      .join("\n    ");

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="g-wave">
  <title id="g-wave">${escapeXml(repo.name)}</title>
  <defs>
    <linearGradient id="indigoStage" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4c3ee6" />
      <stop offset="100%" stop-color="#6d5dfc" />
    </linearGradient>
    <radialGradient id="indigoGlow" cx="85%" cy="18%" r="60%">
      <stop offset="0%" stop-color="#c4b5fd" stop-opacity="0.28" />
      <stop offset="100%" stop-color="#c4b5fd" stop-opacity="0" />
    </radialGradient>
    <clipPath id="clipWave">
      <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="16" />
    </clipPath>
  </defs>
  <style><![CDATA[
    .num { font-variant-numeric: tabular-nums; }
    .bar {
      transform-box: fill-box;
      transform-origin: center;
      animation: eqPulse 2s ease-in-out infinite;
    }
    @keyframes eqPulse {
      0%, 100% { transform: scaleY(0.38); }
      50% { transform: scaleY(1.12); }
    }
    @media (prefers-reduced-motion: reduce) {
      .bar { animation: none; }
    }
  ]]></style>
  <g clip-path="url(#clipWave)">
    <rect width="${width}" height="${stageHeight}" fill="url(#indigoStage)" />
    <rect width="${width}" height="${stageHeight}" fill="url(#indigoGlow)" />
    ${pitchSvg}
    ${bars.join("\n    ")}
    ${renderCardFooter(repo, config.icon || "shield", "#818cf8", t, width, stageHeight)}
  </g>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="16" fill="none" stroke="${t.border}" stroke-width="1" />
</svg>`;
  }

  if (config.style === "stats") {
    const statRows = [
      {
        icon: "star",
        iconBg: "#fef3c7",
        iconColor: "#d97706",
        title: `${formatCount(repo.stars)} ${repo.stars === 1 ? "star" : "stars"}`,
        sub: "on GitHub",
        delay: "0s",
      },
      {
        icon: "fork",
        iconBg: "#dbeafe",
        iconColor: "#2563eb",
        title: `${formatCount(repo.forks)} ${repo.forks === 1 ? "fork" : "forks"}`,
        sub: "by other developers",
        delay: "0.4s",
      },
      {
        icon: "clock",
        iconBg: "#dcfce7",
        iconColor: "#16a34a",
        title: "Last push",
        sub: formatShortDate(repo.pushedAt),
        delay: "0.8s",
      },
    ];

    const pillsSvg = statRows
      .map(
        (row, idx) => `
    <g class="statPill p${idx}" transform="translate(22, ${18 + idx * 51})">
      <rect width="368" height="44" rx="11" fill="#ffffff" filter="url(#pillShadow)" />
      <circle cx="24" cy="22" r="13" fill="${row.iconBg}" />
      ${renderIcon(row.icon, row.iconColor, 14, 17, 15)}
      <text x="46" y="19.5" font-family="${FONT_SANS}" font-size="13" font-weight="700" class="num" fill="#0f172a">${escapeXml(row.title)}</text>
      <text x="46" y="34" font-family="${FONT_SANS}" font-size="11" font-weight="500" fill="#64748b">${escapeXml(row.sub)}</text>
    </g>`
      )
      .join("");

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="g-stats">
  <title id="g-stats">${escapeXml(repo.name)}</title>
  <defs>
    <linearGradient id="amberStage" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f59e0b" />
      <stop offset="100%" stop-color="#eab308" />
    </linearGradient>
    <radialGradient id="amberGlow" cx="15%" cy="15%" r="60%">
      <stop offset="0%" stop-color="#fef08a" stop-opacity="0.38" />
      <stop offset="100%" stop-color="#fef08a" stop-opacity="0" />
    </radialGradient>
    <filter id="pillShadow" x="-4%" y="-10%" width="108%" height="130%">
      <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#78350f" flood-opacity="0.16" />
    </filter>
    <clipPath id="clipStats">
      <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="16" />
    </clipPath>
  </defs>
  <style><![CDATA[
    .num { font-variant-numeric: tabular-nums; }
    .p0 { animation: p0Enter 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0s both, p0Wave 4.5s ease-in-out 0.9s infinite; }
    .p1 { animation: p1Enter 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.18s both, p1Wave 4.5s ease-in-out 1.4s infinite; }
    .p2 { animation: p2Enter 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.36s both, p2Wave 4.5s ease-in-out 1.9s infinite; }
    @keyframes p0Enter {
      from { opacity: 0; transform: translate(22px, 30px); }
      to { opacity: 1; transform: translate(22px, 18px); }
    }
    @keyframes p1Enter {
      from { opacity: 0; transform: translate(22px, 81px); }
      to { opacity: 1; transform: translate(22px, 69px); }
    }
    @keyframes p2Enter {
      from { opacity: 0; transform: translate(22px, 132px); }
      to { opacity: 1; transform: translate(22px, 120px); }
    }
    @keyframes p0Wave {
      0%, 24%, 100% { transform: translate(22px, 18px); }
      12% { transform: translate(22px, 14.5px); }
    }
    @keyframes p1Wave {
      0%, 24%, 100% { transform: translate(22px, 69px); }
      12% { transform: translate(22px, 65.5px); }
    }
    @keyframes p2Wave {
      0%, 24%, 100% { transform: translate(22px, 120px); }
      12% { transform: translate(22px, 116.5px); }
    }
    @media (prefers-reduced-motion: reduce) {
      .p0, .p1, .p2 { animation: none; opacity: 1; }
    }
  ]]></style>
  <g clip-path="url(#clipStats)">
    <rect width="${width}" height="${stageHeight}" fill="url(#amberStage)" />
    <rect width="${width}" height="${stageHeight}" fill="url(#amberGlow)" />
    ${pillsSvg}
    ${renderCardFooter(repo, config.icon || "search", "#f59e0b", t, width, stageHeight)}
  </g>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="16" fill="none" stroke="${t.border}" stroke-width="1" />
</svg>`;
  }

  if (config.style === "matrix") {
    const glitchTitle = (config.glitchTitle || repo.name).toUpperCase();
    const cloneCmd = truncateText(`gh repo clone ${repo.fullName}`, 276, 11, 500, true);
    const gridLines = [];
    for (let x = 20; x < width; x += 22) {
      gridLines.push(
        `<line x1="${x}" y1="0" x2="${x}" y2="${stageHeight}" stroke="#ffffff" stroke-opacity="0.05" stroke-width="1" />`
      );
    }
    for (let y = 20; y < stageHeight; y += 22) {
      gridLines.push(
        `<line x1="0" y1="${y}" x2="${width}" y2="${y}" stroke="#ffffff" stroke-opacity="0.05" stroke-width="1" />`
      );
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="g-matrix">
  <title id="g-matrix">${escapeXml(repo.name)}</title>
  <defs>
    <linearGradient id="matrixStage" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b0e14" />
      <stop offset="100%" stop-color="#141925" />
    </linearGradient>
    <linearGradient id="scanGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0" />
      <stop offset="50%" stop-color="#38bdf8" stop-opacity="0.16" />
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0" />
    </linearGradient>
    <clipPath id="clipMatrix">
      <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="16" />
    </clipPath>
    <clipPath id="stageOnly">
      <rect x="0" y="0" width="${width}" height="${stageHeight}" />
    </clipPath>
  </defs>
  <style><![CDATA[
    .num { font-variant-numeric: tabular-nums; }
    .scan { animation: scanSweep 4.4s linear infinite; }
    .gCyan { animation: glitchA 4s steps(2, end) infinite; }
    .gRose { animation: glitchB 4s steps(2, end) infinite; }
    .gMain { animation: glitchMain 4s steps(2, end) infinite; }
    @keyframes scanSweep {
      0% { transform: translateY(-34px); }
      100% { transform: translateY(196px); }
    }
    @keyframes glitchA {
      0%, 78%, 85%, 100% { opacity: 0; transform: translate(0px, 0px); }
      79% { opacity: 0.78; transform: translate(-2.8px, -1px); }
      81% { opacity: 0.65; transform: translate(2.2px, 1px); }
      83% { opacity: 0.75; transform: translate(-1.8px, 0px); }
    }
    @keyframes glitchB {
      0%, 78%, 85%, 100% { opacity: 0; transform: translate(0px, 0px); }
      79% { opacity: 0.75; transform: translate(2.6px, 1px); }
      81% { opacity: 0.65; transform: translate(-2px, -1px); }
      83% { opacity: 0.7; transform: translate(1.8px, 0px); }
    }
    @keyframes glitchMain {
      0%, 78%, 85%, 100% { transform: translate(0px, 0px); }
      80% { transform: translate(1px, 0px); }
      82% { transform: translate(-1px, 0px); }
    }
    @media (prefers-reduced-motion: reduce) {
      .scan, .gCyan, .gRose, .gMain { animation: none; }
      .gCyan, .gRose { opacity: 0; }
    }
  ]]></style>
  <g clip-path="url(#clipMatrix)">
    <g clip-path="url(#stageOnly)">
      <rect width="${width}" height="${stageHeight}" fill="url(#matrixStage)" />
      ${gridLines.join("\n      ")}
      <rect class="scan" x="0" y="0" width="${width}" height="32" fill="url(#scanGrad)" />
      <text class="gCyan" x="206" y="76" text-anchor="middle" font-family="${FONT_MONO}" font-size="22" font-weight="800" letter-spacing="0.08em" fill="#22d3ee">${escapeXml(glitchTitle)}</text>
      <text class="gRose" x="206" y="76" text-anchor="middle" font-family="${FONT_MONO}" font-size="22" font-weight="800" letter-spacing="0.08em" fill="#fb7185">${escapeXml(glitchTitle)}</text>
      <text class="gMain" x="206" y="76" text-anchor="middle" font-family="${FONT_MONO}" font-size="22" font-weight="800" letter-spacing="0.08em" fill="#f8fafc">${escapeXml(glitchTitle)}</text>
      <g transform="translate(18, 118)">
        <rect width="376" height="42" rx="10" fill="#171d2a" stroke="#2c3548" stroke-width="1" />
        <text x="14" y="25" font-family="${FONT_MONO}" font-size="11" font-weight="500" fill="#cbd5e1">${escapeXml(cloneCmd)}</text>
        <rect x="308" y="7" width="60" height="28" rx="7" fill="#f8fafc" />
        <text x="338" y="25" text-anchor="middle" font-family="${FONT_SANS}" font-size="11.5" font-weight="700" fill="#0f172a">Clone</text>
      </g>
    </g>
    ${renderCardFooter(repo, config.icon || "terminal", "#38bdf8", t, width, stageHeight)}
  </g>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="16" fill="none" stroke="${t.border}" stroke-width="1" />
</svg>`;
  }

  const centerText = config.centerLabel || truncateText(repo.name, 130, 12.5, 700);
  const centerPillW = Math.max(108, Math.ceil(estimateTextWidth(centerText, 12.5, 700) + 32));
  const badgeText = shortLanguageLabel(repo.language);
  const badgeW = Math.ceil(estimateTextWidth(badgeText, 11, 700) + 22);
  const cx = 206;
  const cy = 98;
  const nodes = [
    { x: 64, y: 68, color: "#fb7185", delay: "0s" },
    { x: 158, y: 36, color: "#38bdf8", delay: "0.45s" },
    { x: 334, y: 48, color: "#fbbf24", delay: "0.9s" },
    { x: 350, y: 128, color: "#c084fc", delay: "1.35s" },
    { x: 256, y: 154, color: "#fb923c", delay: "1.8s" },
    { x: 76, y: 142, color: "#67e8f9", delay: "2.25s" },
  ];

  const linksSvg = nodes
    .map(
      (n) =>
        `<line class="netLink" x1="${cx}" y1="${cy}" x2="${n.x}" y2="${n.y}" stroke="#ffffff" stroke-opacity="0.56" stroke-width="1.6" stroke-dasharray="4 4" />`
    )
    .join("\n    ");

  const nodesSvg = nodes
    .map(
      (n) => `
    <g>
      <circle class="halo" cx="${n.x}" cy="${n.y}" r="8" fill="${n.color}" style="animation-delay:${n.delay}" />
      <circle cx="${n.x}" cy="${n.y}" r="7.5" fill="${n.color}" stroke="#ffffff" stroke-width="2" />
    </g>`
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="g-graph">
  <title id="g-graph">${escapeXml(repo.name)}</title>
  <defs>
    <linearGradient id="emeraldStage" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#059669" />
      <stop offset="100%" stop-color="#10b981" />
    </linearGradient>
    <radialGradient id="emeraldGlow" cx="76%" cy="22%" r="60%">
      <stop offset="0%" stop-color="#a7f3d0" stop-opacity="0.28" />
      <stop offset="100%" stop-color="#a7f3d0" stop-opacity="0" />
    </radialGradient>
    <filter id="nodeShadow" x="-10%" y="-15%" width="120%" height="145%">
      <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#064e3b" flood-opacity="0.26" />
    </filter>
    <clipPath id="clipGraph">
      <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="16" />
    </clipPath>
  </defs>
  <style><![CDATA[
    .num { font-variant-numeric: tabular-nums; }
    .netLink { animation: dashFlow 2s linear infinite; }
    .halo {
      transform-box: fill-box;
      transform-origin: center;
      animation: nodePing 2.7s ease-out infinite;
    }
    @keyframes dashFlow {
      to { stroke-dashoffset: -16; }
    }
    @keyframes nodePing {
      0% { transform: scale(1); opacity: 0.65; }
      75%, 100% { transform: scale(2.35); opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      .netLink, .halo { animation: none; }
      .halo { opacity: 0; }
    }
  ]]></style>
  <g clip-path="url(#clipGraph)">
    <rect width="${width}" height="${stageHeight}" fill="url(#emeraldStage)" />
    <rect width="${width}" height="${stageHeight}" fill="url(#emeraldGlow)" />
    <g transform="translate(14, 14)">
      <rect width="${badgeW}" height="24" rx="7" fill="#fde047" />
      <text x="${badgeW / 2}" y="16" text-anchor="middle" font-family="${FONT_SANS}" font-size="11" font-weight="700" fill="#0f172a">${escapeXml(badgeText)}</text>
    </g>
    ${linksSvg}
    ${nodesSvg}
    <g transform="translate(${(cx - centerPillW / 2).toFixed(1)}, ${cy - 17})">
      <rect width="${centerPillW}" height="34" rx="17" fill="#ffffff" filter="url(#nodeShadow)" />
      <text x="${(centerPillW / 2).toFixed(1)}" y="21.5" text-anchor="middle" font-family="${FONT_SANS}" font-size="12.5" font-weight="700" fill="#0f172a">${escapeXml(centerText)}</text>
    </g>
    ${renderCardFooter(repo, config.icon || "graph", "#10b981", t, width, stageHeight)}
  </g>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="16" fill="none" stroke="${t.border}" stroke-width="1" />
</svg>`;
}

export function renderMoreProjectRow(repo, config, mode) {
  const t = THEMES[mode];
  const width = 840;
  const height = 66;
  const accent = config.accent || "#38bdf8";
  const langLabel = shortLanguageLabel(repo.language);
  const langColor = LANGUAGE_COLORS[repo.language] || accent;
  const langPillW = Math.ceil(estimateTextWidth(langLabel, 11.5, 500) + 28);
  const nameW = estimateTextWidth(repo.name, 14, 700);
  const slugX = 64 + Math.ceil(nameW) + 10;
  const desc = truncateText(repo.description, 590, 12.5, 400);

  const rightOffset = repo.stars > 0 ? 58 : 26;
  const pillX = width - 18 - rightOffset - langPillW;

  const trailingSvg =
    repo.stars > 0
      ? `${renderIcon("star", t.starColor, 13, width - 58, 26)}
         <text x="${width - 18}" y="37" text-anchor="end" font-family="${FONT_SANS}" font-size="12.5" font-weight="600" class="num" fill="${t.textSecondary}">${formatCount(repo.stars)}</text>`
      : renderIcon("arrowUpRight", t.textMuted, 15, width - 33, 25.5);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="more-title">
  <title id="more-title">${escapeXml(repo.fullName)}</title>
  <style><![CDATA[.num { font-variant-numeric: tabular-nums; }]]></style>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="12" fill="${t.rowSurface}" stroke="${t.border}" stroke-width="1" />
  <rect x="16" y="15" width="36" height="36" rx="9" fill="${accent}" fill-opacity="${t.iconBgOpacity}" />
  ${renderIcon(config.icon || "layers", accent, 18, 25, 24)}
  <text x="64" y="29" font-family="${FONT_SANS}" font-size="14" font-weight="700" fill="${t.textPrimary}">${escapeXml(repo.name)}</text>
  <text x="${slugX}" y="29" font-family="${FONT_MONO}" font-size="11.5" font-weight="400" fill="${t.textMuted}">${escapeXml(repo.fullName)}</text>
  <text x="64" y="48" font-family="${FONT_SANS}" font-size="12.5" font-weight="400" fill="${t.textSecondary}">${escapeXml(desc)}</text>
  <g transform="translate(${pillX}, 20.5)">
    <rect width="${langPillW}" height="25" rx="12.5" fill="${t.badgeBg}" />
    <circle cx="11" cy="12.5" r="3.5" fill="${langColor}" />
    <text x="19.5" y="16.5" font-family="${FONT_SANS}" font-size="11.5" font-weight="500" fill="${t.badgeText}">${escapeXml(langLabel)}</text>
  </g>
  ${trailingSvg}
</svg>`;
}

export function renderSocialButton(social, mode) {
  const t = THEMES[mode];
  const width = 148;
  const height = 42;
  const labelW = estimateTextWidth(social.label, 13.5, 600);
  const contentW = 16 + 9 + labelW;
  const startX = Math.round((width - contentW) / 2) - 1;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="soc-title">
  <title id="soc-title">${escapeXml(social.label)}</title>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="11" fill="${t.pillBg}" stroke="${t.pillBorder}" stroke-width="1" />
  ${renderIcon(social.id, t.pillText, 16, startX, 13)}
  <text x="${startX + 25}" y="25.5" font-family="${FONT_SANS}" font-size="13.5" font-weight="600" fill="${t.pillText}">${escapeXml(social.label)}</text>
</svg>`;
}
