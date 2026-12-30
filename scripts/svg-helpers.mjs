export const FONT_SANS =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
export const FONT_MONO =
  "'SFMono-Regular', ui-monospace, Consolas, 'Liberation Mono', Menlo, monospace";

export const THEMES = {
  dark: {
    canvas: "#0d1117",
    heroBgStart: "#0f141c",
    heroBgEnd: "#131a26",
    cardSurface: "#121721",
    elevatedSurface: "#161c26",
    rowSurface: "#11161f",
    border: "#283140",
    borderSubtle: "#202733",
    textPrimary: "#f0f6fc",
    textSecondary: "#8b949e",
    textMuted: "#6e7681",
    pillBg: "#161b22",
    pillBorder: "#30363d",
    pillText: "#e6edf3",
    badgeBg: "#1b2230",
    badgeText: "#c9d1d9",
    dotColor: "#ffffff",
    dotMaxOpacity: 0.44,
    heroGlow: "rgba(148, 163, 184, 0.10)",
    iconBgOpacity: 0.16,
    starColor: "#e3b341",
    linkColor: "#93a3b8",
  },
  light: {
    canvas: "#ffffff",
    heroBgStart: "#ffffff",
    heroBgEnd: "#f4f7fb",
    cardSurface: "#ffffff",
    elevatedSurface: "#f6f8fa",
    rowSurface: "#ffffff",
    border: "#d0d7de",
    borderSubtle: "#e5eaf0",
    textPrimary: "#1f2328",
    textSecondary: "#59636e",
    textMuted: "#6e7781",
    pillBg: "#f6f8fa",
    pillBorder: "#d0d7de",
    pillText: "#1f2328",
    badgeBg: "#f1f4f8",
    badgeText: "#3b434b",
    dotColor: "#1f2328",
    dotMaxOpacity: 0.24,
    heroGlow: "rgba(79, 70, 229, 0.06)",
    iconBgOpacity: 0.12,
    starColor: "#d97706",
    linkColor: "#57606a",
  },
};

export const LANGUAGE_COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572a5",
  Rust: "#dea584",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Vue: "#41b883",
  Dart: "#00b4ab",
  PHP: "#4f5d95",
  Java: "#b07219",
  Shell: "#89e051",
  "Jupyter Notebook": "#da5b0b",
  C: "#555555",
  "C++": "#f34b7d",
  Go: "#00add8",
};

export function escapeXml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function normalizeCopy(text) {
  return String(text ?? "")
    .replace(/\s+/g, " ")
    .replace(/\s-\s/g, " \u2014 ")
    .replace(/\.\.\./g, "\u2026")
    .trim();
}

export function estimateTextWidth(text, fontSize = 14, weight = 400, mono = false) {
  const str = String(text ?? "");
  if (mono) {
    return str.length * fontSize * 0.6;
  }
  const weightScale = weight >= 700 ? 1.04 : weight >= 600 ? 1.02 : 1;
  let units = 0;
  for (const ch of str) {
    if ("ilI1.,:;'|![]() ".includes(ch)) {
      units += 0.27;
    } else if ("fjrt-/\\".includes(ch)) {
      units += 0.36;
    } else if ("mwMW@#%&".includes(ch)) {
      units += 0.78;
    } else if (ch >= "A" && ch <= "Z") {
      units += 0.63;
    } else if (ch === "\u2014" || ch === "\u2026") {
      units += 0.84;
    } else {
      units += 0.5;
    }
  }
  return units * fontSize * weightScale;
}

export function truncateText(text, maxWidth, fontSize = 14, weight = 400, mono = false) {
  const clean = normalizeCopy(text);
  if (estimateTextWidth(clean, fontSize, weight, mono) <= maxWidth) {
    return clean;
  }
  const ellipsis = "\u2026";
  const ellipsisWidth = estimateTextWidth(ellipsis, fontSize, weight, mono);
  let out = "";
  for (const ch of clean) {
    if (estimateTextWidth(out + ch, fontSize, weight, mono) + ellipsisWidth > maxWidth) {
      break;
    }
    out += ch;
  }
  return out.trimEnd() + ellipsis;
}

export function wrapText(text, maxWidth, maxLines, fontSize = 14, weight = 400) {
  const clean = normalizeCopy(text);
  if (!clean) return [];
  const words = clean.split(" ");
  const lines = [];
  let current = "";

  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (estimateTextWidth(candidate, fontSize, weight) <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
      } else {
        lines.push(truncateText(word, maxWidth, fontSize, weight));
      }
      if (lines.length === maxLines) {
        const remaining = [current ? word : "", ...words.slice(i + 1)]
          .filter(Boolean)
          .join(" ");
        if (remaining) {
          lines[maxLines - 1] = truncateText(
            `${lines[maxLines - 1]} ${remaining}`,
            maxWidth,
            fontSize,
            weight
          );
        }
        return lines;
      }
      current = current ? word : "";
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function formatShortDate(iso) {
  if (!iso) return "Recently";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Recently";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function shortLanguageLabel(lang) {
  if (!lang) return "Code";
  if (lang === "Jupyter Notebook") return "Jupyter";
  return lang;
}

export function formatCount(count) {
  const n = Number(count) || 0;
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(n);
}

export function renderIcon(name, color, size = 16, x = 0, y = 0) {
  const scale = size / 24;
  const stroke = `stroke="${color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
  const fill = `fill="${color}"`;

  const paths = {
    globe: `<circle cx="12" cy="12" r="9.5" ${stroke}/><path d="M2.8 12h18.4M12 2.5a14.5 14.5 0 0 1 0 19M12 2.5a14.5 14.5 0 0 0 0 19" ${stroke}/>`,
    layers: `<path d="M12 3 3 7.5 12 12l9-4.5L12 3Z" ${stroke}/><path d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5" ${stroke}/>`,
    shield: `<path d="M12 2.8 4.5 6v5.7c0 4.6 3.2 8.6 7.5 9.8 4.3-1.2 7.5-5.2 7.5-9.8V6L12 2.8Z" ${stroke}/><path d="m9.2 12.2 1.9 1.9 3.8-4" ${stroke}/>`,
    search: `<circle cx="10.8" cy="10.8" r="6.8" ${stroke}/><path d="m16 16 4.5 4.5" ${stroke}/>`,
    terminal: `<rect x="3" y="4.5" width="18" height="15" rx="3" ${stroke}/><path d="m7.5 9.5 3 2.5-3 2.5M12.8 14.5h3.7" ${stroke}/>`,
    graph: `<circle cx="12" cy="12" r="2.6" ${stroke}/><circle cx="5.2" cy="6.5" r="2" ${stroke}/><circle cx="18.8" cy="6.5" r="2" ${stroke}/><circle cx="5.2" cy="17.5" r="2" ${stroke}/><circle cx="18.8" cy="17.5" r="2" ${stroke}/><path d="m6.9 7.8 3.2 2.6M17.1 7.8l-3.2 2.6M6.9 16.2l3.2-2.6M17.1 16.2l-3.2-2.6" ${stroke}/>`,
    desktop: `<rect x="3" y="4" width="18" height="12.5" rx="2.5" ${stroke}/><path d="M8.5 20h7M12 16.5V20" ${stroke}/>`,
    spark: `<path d="M12 3.2 14.4 9.6 20.8 12l-6.4 2.4L12 20.8l-2.4-6.4L3.2 12l6.4-2.4L12 3.2Z" ${stroke}/>`,
    route: `<circle cx="6" cy="18" r="2.5" ${stroke}/><circle cx="18" cy="6" r="2.5" ${stroke}/><path d="M8.5 18H13a3 3 0 0 0 3-3V8.5" ${stroke}/>`,
    star: `<path d="m12 2.8 2.85 5.77 6.37.93-4.61 4.49 1.09 6.34L12 17.34 6.3 20.33l1.09-6.34-4.61-4.49 6.37-.93L12 2.8Z" ${fill}/>`,
    fork: `<circle cx="6.5" cy="5.5" r="2.3" ${stroke}/><circle cx="17.5" cy="5.5" r="2.3" ${stroke}/><circle cx="12" cy="18.5" r="2.3" ${stroke}/><path d="M6.5 7.8v2.4a2.8 2.8 0 0 0 2.8 2.8h5.4a2.8 2.8 0 0 0 2.8-2.8V7.8M12 13v3.2" ${stroke}/>`,
    clock: `<circle cx="12" cy="12" r="9" ${stroke}/><path d="M12 7.2V12l3.4 2.2" ${stroke}/>`,
    arrowUpRight: `<path d="M7.5 16.5 16.5 7.5M9.5 7.5h7v7" ${stroke}/>`,
    github: `<path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-1.04-.01-1.89-2.78.62-3.37-1.21-3.37-1.21-.45-1.19-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.9 1.56 2.35 1.11 2.92.85.09-.66.35-1.11.63-1.37-2.22-.26-4.55-1.14-4.55-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.36 9.36 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" ${fill}/>`,
    linkedin: `<path d="M5.5 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM3.8 9.2h3.4V20H3.8V9.2Zm5.6 0h3.3v1.5h.05c.46-.87 1.58-1.78 3.25-1.78 3.48 0 4.12 2.29 4.12 5.26V20h-3.4v-5.15c0-1.23-.02-2.81-1.71-2.81-1.72 0-1.98 1.34-1.98 2.72V20H9.4V9.2Z" ${fill}/>`,
    instagram: `<rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" ${stroke}/><circle cx="12" cy="12" r="4.2" ${stroke}/><circle cx="17.4" cy="6.6" r="1.15" ${fill}/>`,
    facebook: `<path d="M14.2 21v-8.1h2.7l.4-3.2h-3.1V7.7c0-.92.26-1.55 1.58-1.55h1.68V3.3c-.29-.04-1.29-.12-2.46-.12-2.43 0-4.1 1.49-4.1 4.21v2.31H8.2v3.2h2.7V21h3.3Z" ${fill}/>`,
    x: `<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" ${fill}/>`,
  };

  return `<g transform="translate(${x}, ${y}) scale(${scale.toFixed(4)})">${paths[name] ?? paths.layers}</g>`;
}
