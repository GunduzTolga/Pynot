/* ==========================================================================
   Pynot Studio v2 — Application Logic & Smart Markdown/HTML Paste Engine
   ========================================================================== */

const state = {
  tabs: [],
  activeTabId: null,
  nextTabNum: 1,
  config: {
    theme: "dark",
    font_size: 15.5,
    default_md_mode: "read",
    word_wrap: true,
    sidebar_open: true,
    sidebar_tab: "toc",
    recent_files: [],
    last_folder: "",
  },
  explorerData: {
    current_dir: "",
    parent_dir: null,
    items: [],
    filter: "",
  },
  desktopPath: "",
  winStatus: {},
  isSyncingScroll: false,
};

const SVG_ICONS = {
  markdown: `<svg class="ico" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
  table: `<svg class="ico" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>`,
  json: `<svg class="ico" viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  code: `<svg class="ico" viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  folder: `<svg class="ico" viewBox="0 0 24 24"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
  file: `<svg class="ico" viewBox="0 0 24 24"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>`,
  pr: `<svg class="ico" style="width:13px;height:13px;" viewBox="0 0 24 24"><circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/><line x1="6" y1="9" x2="6" y2="21"/></svg>`,
};

const els = {
  tabsList: document.getElementById("tabs-list"),
  btnTabAdd: document.getElementById("btn-tab-add"),
  btnToggleSidebar: document.getElementById("btn-toggle-sidebar"),
  btnNewFile: document.getElementById("btn-new-file"),
  btnPasteMd: document.getElementById("btn-paste-md"),
  btnOpenFile: document.getElementById("btn-open-file"),
  btnSaveFile: document.getElementById("btn-save-file"),
  btnSaveAs: document.getElementById("btn-save-as"),
  modeBtns: document.querySelectorAll(".mode-tab-btn"),
  btnFind: document.getElementById("btn-find"),
  btnExportHtml: document.getElementById("btn-export-html"),
  btnPrint: document.getElementById("btn-print"),
  btnFontDec: document.getElementById("btn-font-dec"),
  btnFontInc: document.getElementById("btn-font-inc"),
  btnTheme: document.getElementById("btn-theme"),
  btnWinIntegration: document.getElementById("btn-win-integration"),
  winStatusDot: document.getElementById("win-status-dot"),
  headerStatsMini: document.getElementById("header-stats-mini"),

  formatToolbar: document.getElementById("format-toolbar"),
  mdTools: document.getElementById("md-tools"),
  btnJsonPrettify: document.getElementById("btn-json-prettify"),
  btnWordWrap: document.getElementById("btn-word-wrap"),

  findBar: document.getElementById("find-bar"),
  findInput: document.getElementById("find-input"),
  btnFindNext: document.getElementById("btn-find-next"),
  btnFindClose: document.getElementById("btn-find-close"),
  findStatus: document.getElementById("find-status"),

  sidebar: document.getElementById("sidebar"),
  sidebarTabs: document.querySelectorAll(".snav-btn"),
  panelToc: document.getElementById("panel-toc"),
  panelExplorer: document.getElementById("panel-explorer"),
  panelRecents: document.getElementById("panel-recents"),
  tocList: document.getElementById("toc-list"),
  statWords: document.getElementById("stat-words"),
  statReadtime: document.getElementById("stat-readtime"),
  statLines: document.getElementById("stat-lines"),
  statTasks: document.getElementById("stat-tasks"),

  explorerPathLabel: document.getElementById("explorer-path-label"),
  btnExpUp: document.getElementById("btn-exp-up"),
  btnExpDesktop: document.getElementById("btn-exp-desktop"),
  btnExpChoose: document.getElementById("btn-exp-choose"),
  btnExpNew: document.getElementById("btn-exp-new"),
  explorerFilter: document.getElementById("explorer-filter"),
  explorerList: document.getElementById("explorer-list"),

  recentsList: document.getElementById("recents-list"),
  btnClearRecents: document.getElementById("btn-clear-recents"),

  workspaceArea: document.getElementById("workspace-area"),
  editorPane: document.getElementById("editor-pane"),
  lineNumbers: document.getElementById("line-numbers"),
  codeEditor: document.getElementById("code-editor"),
  splitResizer: document.getElementById("split-resizer"),
  previewPane: document.getElementById("preview-pane"),
  previewContainer: document.getElementById("preview-container"),

  statusPath: document.getElementById("status-path"),
  statusCategory: document.getElementById("status-category"),
  statusEncoding: document.getElementById("status-encoding"),
  statusCursor: document.getElementById("status-cursor"),
  statusChars: document.getElementById("status-chars"),
  statusMode: document.getElementById("status-mode"),

  contextMenu: document.getElementById("context-menu"),
  ctxPasteHere: document.getElementById("ctx-paste-here"),
  ctxPasteNewtab: document.getElementById("ctx-paste-newtab"),
  ctxCopySel: document.getElementById("ctx-copy-sel"),
  ctxCopyAllMd: document.getElementById("ctx-copy-all-md"),
  ctxModeRead: document.getElementById("ctx-mode-read"),
  ctxModeSplit: document.getElementById("ctx-mode-split"),
  ctxModeEdit: document.getElementById("ctx-mode-edit"),
  ctxSave: document.getElementById("ctx-save"),

  winModal: document.getElementById("win-modal"),
  btnCloseWinModal: document.getElementById("btn-close-win-modal"),
  btnOkWinModal: document.getElementById("btn-ok-win-modal"),
  btnDoWinEnable: document.getElementById("btn-do-win-enable"),
  btnDoWinDisable: document.getElementById("btn-do-win-disable"),
  btnDoShortcut: document.getElementById("btn-do-shortcut"),
  btnOpenWinSettings: document.getElementById("btn-open-win-settings"),

  setupModal: document.getElementById("setup-modal"),
  setupRowInstall: document.getElementById("setup-row-install"),
  setupChkInstall: document.getElementById("setup-chk-install"),
  setupChkIntegration: document.getElementById("setup-chk-integration"),
  setupChkDesktop: document.getElementById("setup-chk-desktop"),
  setupChkStartmenu: document.getElementById("setup-chk-startmenu"),
  btnSetupSkip: document.getElementById("btn-setup-skip"),
  btnSetupInstall: document.getElementById("btn-setup-install"),

  newfileModal: document.getElementById("newfile-modal"),
  newfileNameInput: document.getElementById("newfile-name-input"),
  btnCloseNewfileModal: document.getElementById("btn-close-newfile-modal"),
  btnCancelNewfile: document.getElementById("btn-cancel-newfile"),
  btnConfirmNewfile: document.getElementById("btn-confirm-newfile"),

  dropOverlay: document.getElementById("drop-overlay"),
  toastContainer: document.getElementById("toast-container"),
};

if (window.marked) {
  marked.setOptions({
    gfm: true,
    breaks: true,
  });
}

function showToast(msg) {
  const t = document.createElement("div");
  t.className = "toast";
  t.innerHTML = `<svg class="ico" style="stroke:var(--accent-emerald);" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg><span>${escapeHtml(msg)}</span>`;
  els.toastContainer.appendChild(t);
  setTimeout(() => {
    t.style.opacity = "0";
    t.style.transition = "opacity 0.2s";
    setTimeout(() => t.remove(), 220);
  }, 2400);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatBytes(bytes) {
  if (!bytes || bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

function getSvgForCategory(cat) {
  if (cat === "markdown") return SVG_ICONS.markdown;
  if (cat === "table") return SVG_ICONS.table;
  if (cat === "json" || cat === "code" || cat === "html") return SVG_ICONS.code;
  if (cat === "folder") return SVG_ICONS.folder;
  return SVG_ICONS.file;
}

/* ==========================================================================
   Smart Paste Engine: HTML -> Markdown & Tabular/Markdown Normalizer
   ========================================================================== */
function htmlToMarkdown(htmlStr) {
  if (!htmlStr) return "";
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlStr, "text/html");

  function walk(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.nodeValue;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return "";

    const tag = node.tagName.toLowerCase();
    if (["script", "style", "meta", "head"].includes(tag)) return "";

    if (tag === "br") return "\n";
    if (tag === "hr") return "\n\n---\n\n";

    if (tag === "table") {
      const rows = Array.from(node.querySelectorAll("tr"));
      if (rows.length === 0) return "";
      const matrix = rows.map((tr) =>
        Array.from(tr.querySelectorAll("th, td")).map((cell) =>
          walkChildren(cell).replace(/\r?\n+/g, " ").trim().replace(/\|/g, "\\|")
        )
      );
      const colCount = Math.max(...matrix.map((r) => r.length), 1);
      const normRows = matrix.map((r) => {
        while (r.length < colCount) r.push("");
        return `| ${r.join(" | ")} |`;
      });
      const sep = `| ${Array(colCount).fill(":---").join(" | ")} |`;
      normRows.splice(1, 0, sep);
      return `\n\n${normRows.join("\n")}\n\n`;
    }

    const inner = walkChildren(node);

    if (/^h[1-6]$/.test(tag)) {
      const lvl = parseInt(tag[1], 10);
      return `\n\n${"#".repeat(lvl)} ${inner.trim()}\n\n`;
    }
    if (tag === "p" || tag === "div" || tag === "section" || tag === "article") {
      return `\n\n${inner.trim()}\n\n`;
    }
    if (tag === "strong" || tag === "b") {
      return inner.trim() ? `**${inner.trim()}**` : "";
    }
    if (tag === "em" || tag === "i") {
      return inner.trim() ? `*${inner.trim()}*` : "";
    }
    if (tag === "code" && node.parentElement?.tagName.toLowerCase() !== "pre") {
      return `\`${inner.trim()}\``;
    }
    if (tag === "pre") {
      const codeNode = node.querySelector("code");
      const rawCode = codeNode ? codeNode.textContent : node.textContent;
      return `\n\n\`\`\`\n${(rawCode || "").trim()}\n\`\`\`\n\n`;
    }
    if (tag === "a") {
      const href = node.getAttribute("href") || "";
      return href ? `[${inner.trim() || href}](${href})` : inner;
    }
    if (tag === "ul") {
      const items = Array.from(node.children)
        .filter((c) => c.tagName.toLowerCase() === "li")
        .map((li) => `* ${walkChildren(li).trim()}`);
      return `\n\n${items.join("\n")}\n\n`;
    }
    if (tag === "ol") {
      const items = Array.from(node.children)
        .filter((c) => c.tagName.toLowerCase() === "li")
        .map((li, i) => `${i + 1}. ${walkChildren(li).trim()}`);
      return `\n\n${items.join("\n")}\n\n`;
    }
    if (tag === "blockquote") {
      const lines = inner.trim().split("\n").map((l) => `> ${l}`);
      return `\n\n${lines.join("\n")}\n\n`;
    }
    return inner;
  }

  function walkChildren(el) {
    return Array.from(el.childNodes).map(walk).join("");
  }

  return smartNormalizeMarkdown(walk(doc.body));
}

function smartNormalizeMarkdown(rawText) {
  if (!rawText) return "";
  let text = rawText.replace(/\r\n/g, "\n");

  // Convert consecutive tab-separated lines (copied from web tables) into GFM Markdown tables
  const lines = text.split("\n");
  const outLines = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (line.includes("\t") && !line.trim().startsWith("|") && !line.trim().startsWith("```")) {
      const tsvBlock = [];
      while (i < lines.length && lines[i].includes("\t")) {
        tsvBlock.push(lines[i].split("\t").map((c) => c.trim()));
        i++;
      }
      if (tsvBlock.length >= 2) {
        const cols = Math.max(...tsvBlock.map((r) => r.length));
        outLines.push("");
        tsvBlock.forEach((row, rIdx) => {
          while (row.length < cols) row.push("");
          outLines.push(`| ${row.join(" | ")} |`);
          if (rIdx === 0) {
            outLines.push(`| ${Array(cols).fill(":---").join(" | ")} |`);
          }
        });
        outLines.push("");
        continue;
      } else {
        outLines.push(tsvBlock[0].join("    "));
        continue;
      }
    }
    outLines.push(line);
    i++;
  }

  text = outLines.join("\n");

  // Ensure blank line before GFM table header if preceded by non-table text
  text = text.replace(/([^\n|])\n(\|[^\n]+\|\n\|[\s:|-]+\|)/g, "$1\n\n$2");

  // Collapse excessive 3+ blank lines to 2
  text = text.replace(/\n{3,}/g, "\n\n");
  return text.trim() + "\n";
}

function extractSmartClipboardPayload(clipboardData) {
  if (!clipboardData) return "";
  const plain = clipboardData.getData("text/plain") || "";
  const html = clipboardData.getData("text/html") || "";

  // Check if plain text already contains Markdown markers
  const looksLikeMarkdown =
    /(?:^|\n)\s*#{1,6}\s+|\|[^\n]+\|\s*\n\s*\|[\s:|-]+\||\*\*[^*]+\*\*|```/m.test(plain);

  if (looksLikeMarkdown) {
    return smartNormalizeMarkdown(plain);
  }

  // If HTML contains structured tags like <table>, <ul>, <ol>, <strong>, <h1>..<h4>, convert HTML to Markdown!
  if (html && /<(table|tr|td|th|ul|ol|li|strong|b|h[1-6]|pre|code|a)\b/i.test(html)) {
    const converted = htmlToMarkdown(html);
    if (converted && converted.trim().length > 0) {
      return converted;
    }
  }

  return smartNormalizeMarkdown(plain);
}

async function pasteMarkdownIntoApp(markdownText, forceNewTab = false) {
  if (!markdownText || !markdownText.trim()) {
    showToast("Panoda yapıştırılacak metin bulunamadı.");
    return;
  }

  const normalized = smartNormalizeMarkdown(markdownText);
  let tab = getActiveTab();

  // Extract a smart title from first heading or first line
  const firstLine = (normalized.split("\n").find((l) => l.trim().length > 0) || "Yapıştırılan Not")
    .replace(/^#+\s*/, "")
    .replace(/[*`|]/g, "")
    .trim()
    .slice(0, 32);

  // If forceNewTab or current tab is a saved file on disk (like Hosgeldiniz.md), open in a new tab or replace if unsaved default note
  const isDefaultFreshNote = !tab || (!tab.path && tab.content === tab.savedContent);

  if (forceNewTab || (tab && tab.path && tab.mode === "read")) {
    const newTab = createTabObject(null);
    newTab.name = `${firstLine || "Not"}.md`;
    newTab.content = normalized;
    newTab.mode = "read";
    state.tabs.push(newTab);
    setActiveTab(newTab.id);
    showToast("Panodaki içerik derlenmiş görünümde açıldı");
    return;
  }

  if (isDefaultFreshNote || tab.mode === "read") {
    tab.content = normalized;
    if (!tab.path && firstLine) {
      tab.name = `${firstLine}.md`;
    }
    els.codeEditor.value = tab.content;
    updateLineNumbers();
    applyViewMode("read");
    renderCompiledPreview(tab);
    renderTabsBar();
    updateStatusBar(tab);
    showToast("Panodaki içerik yapıştırıldı ve derlendi");
  } else {
    // In Split or Edit mode: insert at cursor
    const ed = els.codeEditor;
    const start = ed.selectionStart || 0;
    const end = ed.selectionEnd || 0;
    ed.setRangeText(normalized, start, end, "end");
    tab.content = ed.value;
    updateLineNumbers();
    renderCompiledPreview(tab);
    renderTabsBar();
    updateStatusBar(tab);
    showToast("İçerik editöre yapıştırıldı");
  }
}

async function triggerClipboardPasteButton(forceNewTab = false) {
  // First try Python Win32 backend clipboard (instant, zero permission prompts)
  if (window.pywebview?.api?.get_clipboard_text) {
    const res = await window.pywebview.api.get_clipboard_text();
    if (res && res.success && res.text) {
      await pasteMarkdownIntoApp(res.text, forceNewTab);
      return;
    }
  }
  // Fallback to navigator.clipboard
  try {
    const text = await navigator.clipboard.readText();
    await pasteMarkdownIntoApp(text, forceNewTab);
  } catch (e) {
    showToast("Panoya erişilemedi, Ctrl+V tuşlarını kullanabilirsiniz.");
  }
}

/* ==========================================================================
   Tab Management
   ========================================================================== */
function getActiveTab() {
  return state.tabs.find((t) => t.id === state.activeTabId) || null;
}

function createTabObject(filePayload = null) {
  const id = "tab_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
  if (filePayload && filePayload.success) {
    return {
      id,
      path: filePayload.path,
      name: filePayload.name,
      ext: filePayload.ext || ".md",
      dir: filePayload.dir || "",
      category: filePayload.category || "markdown",
      language: filePayload.language || "markdown",
      content: filePayload.content || "",
      savedContent: filePayload.content || "",
      encoding: filePayload.encoding || "utf-8",
      size: filePayload.size || 0,
      modified: filePayload.modified || "",
      mode: "read",
      tableState: { filter: "", sortCol: -1, sortAsc: true },
      jsonView: "tree",
      htmlView: "live",
      logFilter: "all",
    };
  } else {
    const num = state.nextTabNum++;
    const initialMd = `# Yeni Not ${num}\n\nKopyaladığınız bir **Markdown** veya metni doğrudan \`Ctrl + V\` ile yapıştırabilir ya da sağ üstteki **Panodan Yapıştır** butonuna tıklayabilirsiniz.\n`;
    return {
      id,
      path: null,
      name: `Yeni Not ${num}.md`,
      ext: ".md",
      dir: state.explorerData.current_dir || state.desktopPath || "",
      category: "markdown",
      language: "markdown",
      content: initialMd,
      savedContent: initialMd,
      encoding: "utf-8",
      size: initialMd.length,
      modified: "Kaydedilmedi",
      mode: "split",
      tableState: { filter: "", sortCol: -1, sortAsc: true },
      jsonView: "tree",
      htmlView: "live",
      logFilter: "all",
    };
  }
}

function openFileInTab(filePayload) {
  if (!filePayload || !filePayload.success) {
    if (filePayload && filePayload.error) showToast(filePayload.error);
    return;
  }
  const existing = state.tabs.find(
    (t) => t.path && filePayload.path && t.path.toLowerCase() === filePayload.path.toLowerCase()
  );
  if (existing) {
    existing.content = filePayload.content;
    existing.savedContent = filePayload.content;
    setActiveTab(existing.id);
    return;
  }

  const newTab = createTabObject(filePayload);
  state.tabs.push(newTab);
  if (filePayload.recent_files) {
    state.config.recent_files = filePayload.recent_files;
    renderRecentsList();
  }
  setActiveTab(newTab.id);
  if (newTab.dir) {
    loadExplorerDirectory(newTab.dir);
  }
}

function setActiveTab(tabId) {
  state.activeTabId = tabId;
  const tab = getActiveTab();
  renderTabsBar();
  if (!tab) return;

  els.codeEditor.value = tab.content;
  updateLineNumbers();
  applyViewMode(tab.mode, false);
  renderCompiledPreview(tab);
  updateStatusBar(tab);
}

function closeTab(tabId, evt) {
  if (evt) evt.stopPropagation();
  const idx = state.tabs.findIndex((t) => t.id === tabId);
  if (idx === -1) return;

  const tab = state.tabs[idx];
  const isDirty = tab.content !== tab.savedContent;
  if (isDirty) {
    const ok = confirm(`'${tab.name}' dosyasında kaydedilmemiş değişiklikler var. Kapatılsın mı?`);
    if (!ok) return;
  }

  state.tabs.splice(idx, 1);
  if (state.tabs.length === 0) {
    const fresh = createTabObject(null);
    state.tabs.push(fresh);
    setActiveTab(fresh.id);
  } else if (state.activeTabId === tabId) {
    const nextIdx = Math.min(idx, state.tabs.length - 1);
    setActiveTab(state.tabs[nextIdx].id);
  } else {
    renderTabsBar();
  }
}

function renderTabsBar() {
  els.tabsList.innerHTML = "";
  state.tabs.forEach((tab) => {
    const isDirty = tab.content !== tab.savedContent;
    const item = document.createElement("div");
    item.className = "doc-tab" + (tab.id === state.activeTabId ? " active" : "");
    item.title = tab.path || tab.name;

    item.innerHTML = `
      ${getSvgForCategory(tab.category)}
      <span class="doc-tab-title">${escapeHtml(tab.name)}</span>
      ${isDirty ? '<span class="doc-tab-dirty" title="Kaydedilmemiş değişiklik"></span>' : ""}
      <button class="doc-tab-close" title="Kapat (Ctrl+W)">✕</button>
    `;

    item.addEventListener("click", () => setActiveTab(tab.id));
    item.addEventListener("auxclick", (e) => {
      if (e.button === 1) closeTab(tab.id, e);
    });
    item.querySelector(".doc-tab-close").addEventListener("click", (e) => closeTab(tab.id, e));
    els.tabsList.appendChild(item);
  });
}

/* ==========================================================================
   3-Mode Switching: Read (Derlenmiş) | Split (Bölünmüş) | Edit (Düzenle)
   ========================================================================== */
function applyViewMode(mode, saveToTab = true) {
  const tab = getActiveTab();
  if (tab && saveToTab) {
    tab.mode = mode;
  }

  els.modeBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === mode);
  });

  if (mode === "read") {
    els.editorPane.classList.add("hidden");
    els.splitResizer.classList.add("hidden");
    els.previewPane.classList.remove("hidden");
    els.editorPane.style.flex = "";
    els.previewPane.style.flex = "1";
    els.statusMode.textContent = "Derlenmiş Görünüm";
  } else if (mode === "split") {
    els.editorPane.classList.remove("hidden");
    els.splitResizer.classList.remove("hidden");
    els.previewPane.classList.remove("hidden");
    els.editorPane.style.flex = "1";
    els.previewPane.style.flex = "1";
    els.statusMode.textContent = "Bölünmüş Canlı Önizleme";
  } else if (mode === "edit") {
    els.editorPane.classList.remove("hidden");
    els.splitResizer.classList.add("hidden");
    els.previewPane.classList.add("hidden");
    els.editorPane.style.flex = "1";
    els.statusMode.textContent = "Kaynak Düzenleme";
  }

  if (tab) {
    els.btnJsonPrettify.style.display = tab.category === "json" ? "inline-flex" : "none";
  }
}

/* ==========================================================================
   Compiled Preview Renderer
   ========================================================================== */
function renderCompiledPreview(tab) {
  if (!tab) return;

  els.previewContainer.className = "preview-container markdown-body";

  if (tab.category === "markdown") {
    renderMarkdownCompiled(tab);
  } else if (tab.category === "table") {
    els.previewContainer.classList.add("wide");
    renderTableCompiled(tab);
  } else if (tab.category === "json") {
    els.previewContainer.classList.add("wide");
    renderJsonCompiled(tab);
  } else if (tab.category === "html") {
    els.previewContainer.classList.add("wide");
    renderHtmlCompiled(tab);
  } else if (tab.category === "log") {
    els.previewContainer.classList.add("wide");
    renderLogCompiled(tab);
  } else if (tab.category === "image") {
    renderImageCompiled(tab);
  } else {
    els.previewContainer.classList.add("wide");
    renderCodeOrTextCompiled(tab);
  }

  updateStatsAndTOC(tab);
}

function slugifyHeading(text) {
  return String(text || "")
    .trim()
    .toLowerCase()
    .replace(/[^\w\sğüşıöçĞÜŞİÖÇ-]/g, "")
    .replace(/\s+/g, "-");
}

function renderMarkdownCompiled(tab) {
  const rawMd = tab.content || "";
  let html = "";
  if (window.marked && typeof window.marked.parse === "function") {
    html = window.marked.parse(rawMd, { gfm: true, breaks: true });
  } else if (typeof window.marked === "function") {
    html = window.marked(rawMd, { gfm: true, breaks: true });
  } else {
    html = `<pre>${escapeHtml(rawMd)}</pre>`;
  }
  els.previewContainer.innerHTML = html;

  // Transform GitHub-style Alerts
  const alertMap = {
    NOTE: { cls: "md-alert-note", title: "Not" },
    TIP: { cls: "md-alert-tip", title: "İpucu" },
    IMPORTANT: { cls: "md-alert-important", title: "Önemli" },
    WARNING: { cls: "md-alert-warning", title: "Uyarı" },
    CAUTION: { cls: "md-alert-caution", title: "Dikkat" },
  };

  els.previewContainer.querySelectorAll("blockquote").forEach((bq) => {
    const firstP = bq.querySelector("p");
    if (!firstP) return;
    const match = firstP.innerHTML.match(/^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(?:<br\s*\/?>|\n)?/i);
    if (match) {
      const type = match[1].toUpperCase();
      const info = alertMap[type];
      firstP.innerHTML = firstP.innerHTML.replace(match[0], "");
      const alertDiv = document.createElement("div");
      alertDiv.className = `md-alert ${info.cls}`;
      alertDiv.innerHTML = `<div class="md-alert-title"><span>${info.title}</span></div>` + bq.innerHTML;
      bq.replaceWith(alertDiv);
    }
  });

  // Heading Anchor IDs & Slugs (Supports Turkish headings like #Başlık, #Maddeleme-ve-Sıralama)
  const headings = Array.from(els.previewContainer.querySelectorAll("h1, h2, h3, h4, h5, h6"));
  headings.forEach((h, i) => {
    const slug = slugifyHeading(h.textContent);
    h.id = slug || "heading-anchor-" + i;
    h.dataset.rawSlug = (h.textContent || "").trim().replace(/\s+/g, "-").toLowerCase();
  });

  // Handle all links in compiled Markdown (Internal #anchors + External http links + PR badges)
  els.previewContainer.querySelectorAll("a").forEach((a) => {
    const txt = a.textContent || "";
    const href = a.getAttribute("href") || "";

    if (/#\d+/.test(txt) || /\/pull\/\d+|\/issues\/\d+/.test(href)) {
      a.classList.add("pr-badge");
      a.innerHTML = `${SVG_ICONS.pr}<span>${escapeHtml(txt)}</span>`;
    }

    a.addEventListener("click", (e) => {
      e.preventDefault();
      if (href.startsWith("#")) {
        const targetRaw = decodeURIComponent(href.slice(1)).toLowerCase();
        const targetSlug = slugifyHeading(targetRaw);
        const found =
          headings.find((h) => h.id === targetSlug || h.dataset.rawSlug === targetRaw) ||
          headings.find((h) => h.id.startsWith(targetSlug) || (h.dataset.rawSlug && h.dataset.rawSlug.startsWith(targetRaw)));
        if (found) {
          found.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      } else if (href.startsWith("http://") || href.startsWith("https://") || href.startsWith("mailto:")) {
        window.pywebview?.api?.open_external_url(href);
      }
    });
  });

  // Interactive Task Checkboxes
  const checkboxes = els.previewContainer.querySelectorAll('input[type="checkbox"]');
  checkboxes.forEach((cb, index) => {
    cb.removeAttribute("disabled");
    cb.addEventListener("change", () => {
      toggleMarkdownTaskByIndex(tab, index, cb.checked);
    });
  });

  // Syntax highlight code blocks & wrap with header + Copy button
  els.previewContainer.querySelectorAll("pre > code").forEach((codeEl) => {
    const pre = codeEl.parentElement;
    let lang = "kod";
    codeEl.classList.forEach((cls) => {
      if (cls.startsWith("language-")) lang = cls.replace("language-", "");
    });

    if (window.hljs) {
      try {
        hljs.highlightElement(codeEl);
      } catch (e) {}
    }

    const wrapper = document.createElement("div");
    wrapper.className = "code-block-wrapper";

    const header = document.createElement("div");
    header.className = "code-block-header";
    header.innerHTML = `
      <span>${escapeHtml(lang.toUpperCase())}</span>
      <button class="copy-code-btn">Kopyala</button>
    `;

    header.querySelector(".copy-code-btn").addEventListener("click", (e) => {
      navigator.clipboard.writeText(codeEl.textContent || "");
      const btn = e.currentTarget;
      btn.textContent = "✓ Kopyalandı";
      setTimeout(() => (btn.textContent = "Kopyala"), 1500);
    });

    pre.replaceWith(wrapper);
    wrapper.appendChild(header);
    wrapper.appendChild(pre);
  });

  // Resolve local relative images (Markdown ![]() and HTML <img src="...">)
  if (tab.dir && window.pywebview?.api) {
    els.previewContainer.querySelectorAll("img").forEach(async (img) => {
      const rawSrc = img.getAttribute("src");
      if (rawSrc && !rawSrc.startsWith("http") && !rawSrc.startsWith("data:")) {
        const res = await window.pywebview.api.resolve_local_media(tab.dir, rawSrc);
        if (res && res.success && res.data_url) {
          img.src = res.data_url;
        }
      }
    });
  }
}

function toggleMarkdownTaskByIndex(tab, targetIndex, isChecked) {
  let currentIdx = 0;
  const lines = tab.content.split("\n");
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*[-*+]\s+\[([ xX])\]\s+/.test(lines[i])) {
      if (currentIdx === targetIndex) {
        lines[i] = lines[i].replace(/^(\s*[-*+]\s+\[)([ xX])(\]\s+)/, `$1${isChecked ? "x" : " "}$3`);
        break;
      }
      currentIdx++;
    }
  }
  tab.content = lines.join("\n");
  els.codeEditor.value = tab.content;
  renderTabsBar();
  updateStatsAndTOC(tab);
}

/* CSV / TSV Table View */
function parseDelimitedText(text, ext) {
  if (!text || !text.trim()) return { rows: [], delimiterName: "CSV" };
  const firstLine = text.split(/\r?\n/)[0] || "";
  let delim = ",";
  let delimiterName = "CSV (Virgül)";
  if (ext === ".tsv" || (firstLine.includes("\t") && !firstLine.includes(","))) {
    delim = "\t";
    delimiterName = "TSV (Sekme)";
  } else if (firstLine.split(";").length > firstLine.split(",").length) {
    delim = ";";
    delimiterName = "CSV (Noktalı Virgül)";
  }

  const rows = [];
  let curRow = [];
  let curVal = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        curVal += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        curVal += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === delim) {
        curRow.push(curVal);
        curVal = "";
      } else if (ch === "\r" && next === "\n") {
        curRow.push(curVal);
        rows.push(curRow);
        curRow = [];
        curVal = "";
        i++;
      } else if (ch === "\n") {
        curRow.push(curVal);
        rows.push(curRow);
        curRow = [];
        curVal = "";
      } else {
        curVal += ch;
      }
    }
  }
  if (curVal.length > 0 || curRow.length > 0) {
    curRow.push(curVal);
    rows.push(curRow);
  }
  return { rows, delimiterName };
}

function renderTableCompiled(tab) {
  const { rows, delimiterName } = parseDelimitedText(tab.content, tab.ext);
  if (rows.length === 0) {
    els.previewContainer.innerHTML = `<div class="viewer-card-header"><span>Boş Tablo Dosyası</span></div>`;
    return;
  }

  const headers = rows[0];
  let bodyRows = rows.slice(1);
  const filterText = (tab.tableState.filter || "").toLowerCase();

  if (filterText) {
    bodyRows = bodyRows.filter((r) => r.some((cell) => String(cell).toLowerCase().includes(filterText)));
  }

  const sortCol = tab.tableState.sortCol;
  const sortAsc = tab.tableState.sortAsc;
  if (sortCol >= 0) {
    bodyRows.sort((a, b) => {
      const va = (a[sortCol] ?? "").trim();
      const vb = (b[sortCol] ?? "").trim();
      const na = parseFloat(va.replace(",", "."));
      const nb = parseFloat(vb.replace(",", "."));
      if (!isNaN(na) && !isNaN(nb)) {
        return sortAsc ? na - nb : nb - na;
      }
      return sortAsc ? va.localeCompare(vb, "tr") : vb.localeCompare(va, "tr");
    });
  }

  els.previewContainer.innerHTML = `
    <div class="viewer-card-header">
      <div style="display:flex; align-items:center; gap:8px;">
        <span class="badge">${escapeHtml(delimiterName)}</span>
        <span class="badge emerald">${bodyRows.length} Satır</span>
        <span class="badge">${headers.length} Sütun</span>
      </div>
      <div>
        <input type="text" id="table-filter-input" class="studio-input" placeholder="Tabloda filtrele..." value="${escapeHtml(tab.tableState.filter)}" style="width:240px;">
      </div>
    </div>
    <div style="overflow-x:auto;">
      <table class="data-table">
        <thead>
          <tr>
            ${headers
              .map((h, idx) => {
                const arrow = sortCol === idx ? (sortAsc ? " ↑" : " ↓") : "";
                return `<th class="sortable" data-col="${idx}">${escapeHtml(h || `Sütun ${idx + 1}`)}${arrow}</th>`;
              })
              .join("")}
          </tr>
        </thead>
        <tbody>
          ${bodyRows
            .slice(0, 500)
            .map(
              (row) => `
            <tr>
              ${headers.map((_, cIdx) => `<td>${escapeHtml(row[cIdx] ?? "")}</td>`).join("")}
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;

  const filterInput = document.getElementById("table-filter-input");
  if (filterInput) {
    filterInput.addEventListener("input", (e) => {
      tab.tableState.filter = e.target.value;
      const pos = e.target.selectionStart;
      renderTableCompiled(tab);
      const nextInput = document.getElementById("table-filter-input");
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(pos, pos);
      }
    });
  }

  els.previewContainer.querySelectorAll("th.sortable").forEach((th) => {
    th.addEventListener("click", () => {
      const col = parseInt(th.dataset.col, 10);
      if (tab.tableState.sortCol === col) {
        tab.tableState.sortAsc = !tab.tableState.sortAsc;
      } else {
        tab.tableState.sortCol = col;
        tab.tableState.sortAsc = true;
      }
      renderTableCompiled(tab);
    });
  });
}

/* JSON Tree & Code View */
function buildJsonTreeHtml(val, keyName = null, depth = 0) {
  const keyPrefix = keyName !== null ? `<span class="json-key">"${escapeHtml(keyName)}"</span>: ` : "";
  if (val === null) return `<div>${keyPrefix}<span class="json-null">null</span></div>`;
  if (typeof val === "boolean") return `<div>${keyPrefix}<span class="json-boolean">${val}</span></div>`;
  if (typeof val === "number") return `<div>${keyPrefix}<span class="json-number">${val}</span></div>`;
  if (typeof val === "string") return `<div>${keyPrefix}<span class="json-string">"${escapeHtml(val)}"</span></div>`;
  if (Array.isArray(val)) {
    if (val.length === 0) return `<div>${keyPrefix}[]</div>`;
    const openAttr = depth < 2 ? "open" : "";
    return `
      <details class="json-node" ${openAttr}>
        <summary>${keyPrefix}<span style="color:var(--text-muted);">[${val.length} öğe]</span></summary>
        <div class="json-children">
          ${val.slice(0, 200).map((item, idx) => buildJsonTreeHtml(item, idx, depth + 1)).join("")}
        </div>
      </details>
    `;
  }
  if (typeof val === "object") {
    const keys = Object.keys(val);
    if (keys.length === 0) return `<div>${keyPrefix}{}</div>`;
    const openAttr = depth < 2 ? "open" : "";
    return `
      <details class="json-node" ${openAttr}>
        <summary>${keyPrefix}<span style="color:var(--text-muted);">{ ${keys.length} alan }</span></summary>
        <div class="json-children">
          ${keys.slice(0, 200).map((k) => buildJsonTreeHtml(val[k], k, depth + 1)).join("")}
        </div>
      </details>
    `;
  }
  return `<div>${keyPrefix}${escapeHtml(String(val))}</div>`;
}

function renderJsonCompiled(tab) {
  let parsed = null;
  let parseError = null;
  try {
    parsed = JSON.parse(tab.content);
  } catch (e) {
    parseError = e.message;
  }

  const headerHtml = `
    <div class="viewer-card-header">
      <div style="display:flex; align-items:center; gap:8px;">
        <span class="badge">JSON</span>
        ${
          parseError
            ? `<span class="badge rose">Hata: ${escapeHtml(parseError)}</span>`
            : `<span class="badge emerald">✓ Geçerli JSON</span>`
        }
      </div>
      <div style="display:flex; align-items:center; gap:6px;">
        <button class="studio-btn ${tab.jsonView === "tree" ? "primary" : ""}" id="json-btn-tree">Ağaç Görünümü</button>
        <button class="studio-btn ${tab.jsonView === "code" ? "primary" : ""}" id="json-btn-code">Renkli Kod</button>
        <button class="studio-btn" id="json-btn-format">Formatla (Prettify)</button>
      </div>
    </div>
  `;

  if (parseError || tab.jsonView === "code") {
    els.previewContainer.innerHTML = headerHtml + buildHighlightedCodeTable(tab.content, "json");
  } else {
    els.previewContainer.innerHTML = headerHtml + `<div class="json-tree">${buildJsonTreeHtml(parsed)}</div>`;
  }

  document.getElementById("json-btn-tree")?.addEventListener("click", () => {
    tab.jsonView = "tree";
    renderJsonCompiled(tab);
  });
  document.getElementById("json-btn-code")?.addEventListener("click", () => {
    tab.jsonView = "code";
    renderJsonCompiled(tab);
  });
  document.getElementById("json-btn-format")?.addEventListener("click", () => {
    prettifyCurrentJson(tab);
  });
}

function prettifyCurrentJson(tab) {
  try {
    const obj = JSON.parse(tab.content);
    tab.content = JSON.stringify(obj, null, 2);
    els.codeEditor.value = tab.content;
    updateLineNumbers();
    renderCompiledPreview(tab);
    renderTabsBar();
    showToast("JSON biçimlendirildi");
  } catch (e) {
    showToast("Geçersiz JSON: " + e.message);
  }
}

function renderHtmlCompiled(tab) {
  const headerHtml = `
    <div class="viewer-card-header">
      <div style="display:flex; align-items:center; gap:8px;">
        <span class="badge">${escapeHtml(tab.ext.toUpperCase().replace(".", ""))}</span>
      </div>
      <div style="display:flex; align-items:center; gap:6px;">
        <button class="studio-btn ${tab.htmlView === "live" ? "primary" : ""}" id="html-btn-live">Canlı Önizleme</button>
        <button class="studio-btn ${tab.htmlView === "code" ? "primary" : ""}" id="html-btn-code">Kaynak Kod</button>
      </div>
    </div>
  `;

  if (tab.htmlView === "code") {
    els.previewContainer.innerHTML = headerHtml + buildHighlightedCodeTable(tab.content, "xml");
  } else {
    els.previewContainer.innerHTML =
      headerHtml +
      `<iframe id="html-sandbox" style="width:100%; height:640px; border:1px solid var(--border-strong); border-radius:9px; background:#fff;" sandbox="allow-same-origin"></iframe>`;
    const iframe = document.getElementById("html-sandbox");
    if (iframe) iframe.srcdoc = tab.content;
  }

  document.getElementById("html-btn-live")?.addEventListener("click", () => {
    tab.htmlView = "live";
    renderHtmlCompiled(tab);
  });
  document.getElementById("html-btn-code")?.addEventListener("click", () => {
    tab.htmlView = "code";
    renderHtmlCompiled(tab);
  });
}

function renderLogCompiled(tab) {
  const lines = (tab.content || "").split(/\r?\n/);
  let errCount = 0;
  let warnCount = 0;

  const classified = lines.map((line, idx) => {
    let type = "info";
    if (/\b(ERROR|FATAL|EXCEPTION|CRITICAL|FAIL)\b/i.test(line)) {
      type = "error";
      errCount++;
    } else if (/\b(WARN|WARNING)\b/i.test(line)) {
      type = "warn";
      warnCount++;
    }
    return { idx: idx + 1, line, type };
  });

  const filtered = classified.filter((item) => {
    if (tab.logFilter === "error") return item.type === "error";
    if (tab.logFilter === "warn") return item.type === "warn";
    return true;
  });

  els.previewContainer.innerHTML = `
    <div class="viewer-card-header">
      <div style="display:flex; align-items:center; gap:8px;">
        <span class="badge">LOG</span>
        <span class="badge rose">${errCount} Hata</span>
        <span class="badge amber">${warnCount} Uyarı</span>
        <span class="badge emerald">${lines.length} Satır</span>
      </div>
      <div style="display:flex; gap:6px;">
        <button class="studio-btn ${tab.logFilter === "all" ? "primary" : ""}" data-lfilter="all">Tümü</button>
        <button class="studio-btn ${tab.logFilter === "error" ? "primary" : ""}" data-lfilter="error">Hatalar</button>
        <button class="studio-btn ${tab.logFilter === "warn" ? "primary" : ""}" data-lfilter="warn">Uyarılar</button>
      </div>
    </div>
    <table class="compiled-code-table">
      <tbody>
        ${filtered
          .slice(0, 1000)
          .map(
            (item) => `
          <tr style="${item.type === "error" ? "background:rgba(251,113,133,0.12); color:#fda4af;" : item.type === "warn" ? "background:rgba(251,191,36,0.12); color:#fde68a;" : ""}">
            <td class="ln">${item.idx}</td>
            <td class="code-line">${escapeHtml(item.line)}</td>
          </tr>
        `
          )
          .join("")}
      </tbody>
    </table>
  `;

  els.previewContainer.querySelectorAll("[data-lfilter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      tab.logFilter = btn.dataset.lfilter;
      renderLogCompiled(tab);
    });
  });
}

function renderImageCompiled(tab) {
  els.previewContainer.innerHTML = `
    <div class="viewer-card-header">
      <div style="display:flex; align-items:center; gap:8px;">
        <span class="badge">GÖRSEL (${escapeHtml(tab.ext.toUpperCase())})</span>
        <span class="badge emerald">${formatBytes(tab.size)}</span>
      </div>
    </div>
    <div style="display:flex; justify-content:center; align-items:center; padding:24px; background:var(--bg-surface); border-radius:10px; border:1px solid var(--border-hairline);">
      <img src="${tab.content}" alt="${escapeHtml(tab.name)}" style="max-width:100%; max-height:72vh; object-fit:contain; border-radius:6px;">
    </div>
  `;
}

function buildHighlightedCodeTable(content, language) {
  let highlighted = escapeHtml(content || "");
  if (window.hljs && language && language !== "plaintext") {
    try {
      if (hljs.getLanguage(language)) {
        highlighted = hljs.highlight(content || "", { language }).value;
      } else {
        highlighted = hljs.highlightAuto(content || "").value;
      }
    } catch (e) {}
  }

  const lines = highlighted.split(/\r?\n/);
  return `
    <table class="compiled-code-table">
      <tbody>
        ${lines
          .map(
            (lineHtml, i) => `
          <tr>
            <td class="ln">${i + 1}</td>
            <td class="code-line">${lineHtml || " "}</td>
          </tr>
        `
          )
          .join("")}
      </tbody>
    </table>
  `;
}

function renderCodeOrTextCompiled(tab) {
  const linesCount = (tab.content || "").split(/\r?\n/).length;
  const headerHtml = `
    <div class="viewer-card-header">
      <div style="display:flex; align-items:center; gap:8px;">
        <span class="badge">${escapeHtml((tab.language || tab.ext || "METİN").toUpperCase())}</span>
        <span class="badge emerald">${linesCount} Satır</span>
        <span class="badge">${(tab.content || "").length.toLocaleString("tr-TR")} Karakter</span>
      </div>
      <div>
        <button class="studio-btn" id="btn-copy-all-code">Tümünü Kopyala</button>
      </div>
    </div>
  `;

  els.previewContainer.innerHTML = headerHtml + buildHighlightedCodeTable(tab.content, tab.language);
  document.getElementById("btn-copy-all-code")?.addEventListener("click", (e) => {
    navigator.clipboard.writeText(tab.content || "");
    e.currentTarget.textContent = "✓ Kopyalandı";
  });
}

/* ==========================================================================
   Outline (TOC) & Statistics
   ========================================================================== */
function updateStatsAndTOC(tab) {
  const text = tab.category === "image" ? "" : tab.content || "";
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const lines = text ? text.split(/\r?\n/).length : 1;
  const readMins = Math.max(1, Math.round(words / 200));

  const totalTasks = (text.match(/^\s*[-*+]\s+\[[ xX]\]/gm) || []).length;
  const doneTasks = (text.match(/^\s*[-*+]\s+\[[xX]\]/gm) || []).length;

  els.statWords.textContent = words.toLocaleString("tr-TR");
  els.statReadtime.textContent = `${readMins} dk`;
  els.statLines.textContent = lines.toLocaleString("tr-TR");
  els.statTasks.textContent = totalTasks > 0 ? `${doneTasks}/${totalTasks}` : "-";

  els.tocList.innerHTML = "";
  if (tab.category === "markdown") {
    const headings = els.previewContainer.querySelectorAll("h1, h2, h3, h4");
    if (headings.length === 0) {
      els.tocList.innerHTML = `<div style="color:var(--text-muted); font-size:12px; padding:8px;">Belgede alt başlık bulunmuyor.</div>`;
      return;
    }
    headings.forEach((h) => {
      const level = parseInt(h.tagName.replace("H", ""), 10) || 1;
      const item = document.createElement("div");
      item.className = `toc-item toc-level-${level}`;
      item.textContent = h.textContent;
      item.title = h.textContent;
      item.addEventListener("click", () => {
        if (tab.mode === "edit") applyViewMode("split");
        h.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      els.tocList.appendChild(item);
    });
  } else {
    els.tocList.innerHTML = `
      <div style="color:var(--text-muted); font-size:12px; padding:8px; line-height:1.6;">
        <b style="color:var(--text-heading);">${escapeHtml(tab.name)}</b><br>
        Tür: ${escapeHtml(tab.category.toUpperCase())}<br>
        Boyut: ${formatBytes(tab.size)}
      </div>
    `;
  }
}

/* ==========================================================================
   Editor Gutter, Formatting & Status
   ========================================================================== */
function updateLineNumbers() {
  const lines = (els.codeEditor.value || "").split("\n").length;
  let nums = "";
  for (let i = 1; i <= lines; i++) {
    nums += i + "\n";
  }
  els.lineNumbers.textContent = nums;
}

function updateCursorStatus() {
  const val = els.codeEditor.value || "";
  const selStart = els.codeEditor.selectionStart || 0;
  const upToCursor = val.slice(0, selStart).split("\n");
  const line = upToCursor.length;
  const col = upToCursor[upToCursor.length - 1].length + 1;
  const totalLines = val ? val.split("\n").length : 1;
  const words = val.trim() ? val.trim().split(/\s+/).length : 0;
  els.statusCursor.textContent = `Satır: ${line}  Sütun: ${col}`;
  els.statusChars.textContent = `Uzunluk: ${val.length.toLocaleString("tr-TR")}   Satır: ${totalLines.toLocaleString("tr-TR")}   Kelime: ${words.toLocaleString("tr-TR")}`;
  if (els.headerStatsMini) {
    els.headerStatsMini.textContent = `${words} kelime · ${totalLines} satır`;
  }
}

function updateStatusBar(tab) {
  if (!tab) return;
  els.statusPath.textContent = tab.path ? tab.path : `${tab.name} (Kaydedilmedi)`;
  const typeLabels = {
    markdown: "Markdown Belgesi",
    table: "Tablo Verisi",
    json: "JSON Verisi",
    html: "HTML Belgesi",
    log: "Log Kayıt Dosyası",
    code: "Kaynak Kod",
    text: "Metin Belgesi",
    image: "Görsel Dosyası",
  };
  els.statusCategory.textContent = `${typeLabels[tab.category] || "Belge"} (${tab.ext || ".md"})`;
  els.statusEncoding.textContent = (tab.encoding || "UTF-8").toUpperCase();
  updateCursorStatus();
}

function applyMarkdownFormat(fmt) {
  const tab = getActiveTab();
  if (!tab) return;
  if (tab.mode === "read") applyViewMode("split");

  const ed = els.codeEditor;
  const start = ed.selectionStart;
  const end = ed.selectionEnd;
  const selected = ed.value.slice(start, end);
  let replacement = "";

  switch (fmt) {
    case "bold": replacement = `**${selected || "kalın metin"}**`; break;
    case "italic": replacement = `*${selected || "italik metin"}*`; break;
    case "strike": replacement = `~~${selected || "üstü çizili"}~~`; break;
    case "h1": replacement = `\n# ${selected || "Başlık 1"}\n`; break;
    case "h2": replacement = `\n## ${selected || "Başlık 2"}\n`; break;
    case "h3": replacement = `\n### ${selected || "Başlık 3"}\n`; break;
    case "ul": replacement = `\n* ${selected || "Liste öğesi"}`; break;
    case "ol": replacement = `\n1. ${selected || "Numaralı öğe"}`; break;
    case "task": replacement = `\n- [ ] ${selected || "Görev maddesi"}`; break;
    case "quote": replacement = `\n> ${selected || "Alıntı metni"}`; break;
    case "alert-tip": replacement = `\n> [!TIP]\n> ${selected || "Önemli ipucu veya bilgi."}\n`; break;
    case "code-inline": replacement = `\`${selected || "kod"}\``; break;
    case "code-block": replacement = `\n\`\`\`python\n${selected || "# Kodunuzu buraya yazın"}\n\`\`\`\n`; break;
    case "table": replacement = `\n| Yer | Görsel |\n| :--- | :--- |\n| Örnek Alan | Açıklama |\n`; break;
    case "link": replacement = `[${selected || "Bağlantı"}](https://ornek.com)`; break;
  }

  ed.setRangeText(replacement, start, end, "end");
  ed.focus();
  tab.content = ed.value;
  updateLineNumbers();
  renderCompiledPreview(tab);
  renderTabsBar();
}

/* ==========================================================================
   File Operations & Explorer
   ========================================================================== */
async function handleOpenFileDialog() {
  if (!window.pywebview?.api) return;
  const res = await window.pywebview.api.open_file_dialog(state.explorerData.current_dir || null);
  if (res && res.success && Array.isArray(res.files)) {
    res.files.forEach((f) => openFileInTab(f));
  }
}

async function handleSaveCurrentTab(saveAs = false) {
  const tab = getActiveTab();
  if (!tab || !window.pywebview?.api) return;

  if (tab.category === "image" || tab.category === "binary") {
    showToast("Görsel ve ikili dosyalar salt okunurdur.");
    return;
  }

  let res;
  if (!tab.path || saveAs) {
    res = await window.pywebview.api.save_file_as(tab.content, tab.name);
  } else {
    res = await window.pywebview.api.save_file(tab.path, tab.content, tab.encoding);
  }

  if (res && res.cancelled) return;
  if (res && res.success) {
    tab.path = res.path;
    tab.name = res.name;
    tab.ext = res.ext;
    tab.dir = res.dir;
    tab.category = res.category;
    tab.language = res.language;
    tab.size = res.size;
    tab.modified = res.modified;
    tab.savedContent = tab.content;
    if (res.recent_files) {
      state.config.recent_files = res.recent_files;
      renderRecentsList();
    }
    renderTabsBar();
    renderCompiledPreview(tab);
    updateStatusBar(tab);
    if (tab.dir) loadExplorerDirectory(tab.dir);
    showToast(`Kaydedildi: ${tab.name}`);
  } else if (res && res.error) {
    showToast(res.error);
  }
}

async function handleExportHtml() {
  const tab = getActiveTab();
  if (!tab || !window.pywebview?.api) return;
  const baseName = tab.name.replace(/\.[^.]+$/, "") + ".html";
  const res = await window.pywebview.api.export_html(els.previewContainer.innerHTML, tab.name, baseName);
  if (res && res.success) {
    showToast(`HTML dışa aktarıldı: ${res.path}`);
  }
}

async function loadExplorerDirectory(dirPath = null) {
  if (!window.pywebview?.api) return;
  const res = await window.pywebview.api.list_directory(dirPath);
  if (res && res.success) {
    state.explorerData.current_dir = res.current_dir;
    state.explorerData.parent_dir = res.parent_dir;
    state.explorerData.items = res.items || [];
    els.explorerPathLabel.textContent = res.current_dir;
    els.explorerPathLabel.title = res.current_dir;
    renderExplorerItems();
  }
}

function renderExplorerItems() {
  els.explorerList.innerHTML = "";
  const q = (state.explorerData.filter || "").toLowerCase();
  const filtered = state.explorerData.items.filter((item) => item.name.toLowerCase().includes(q));

  if (filtered.length === 0) {
    els.explorerList.innerHTML = `<div style="color:var(--text-muted); font-size:12px; padding:8px;">Dosya bulunamadı.</div>`;
    return;
  }

  filtered.forEach((item) => {
    const row = document.createElement("div");
    row.className = "explorer-row" + (item.category === "markdown" ? " is-md" : "");
    row.title = `${item.path}\n${item.modified}`;
    row.innerHTML = `
      ${getSvgForCategory(item.category)}
      <span class="explorer-row-name">${escapeHtml(item.name)}</span>
      <span class="explorer-row-size">${item.is_dir ? "" : formatBytes(item.size)}</span>
    `;
    row.addEventListener("click", async () => {
      if (item.is_dir) {
        loadExplorerDirectory(item.path);
      } else {
        const res = await window.pywebview.api.read_file_path(item.path);
        openFileInTab(res);
      }
    });
    els.explorerList.appendChild(row);
  });
}

function renderRecentsList() {
  els.recentsList.innerHTML = "";
  const recents = state.config.recent_files || [];
  if (recents.length === 0) {
    els.recentsList.innerHTML = `<div style="color:var(--text-muted); font-size:12px; padding:8px;">Geçmiş boş.</div>`;
    return;
  }

  recents.forEach((fullPath) => {
    const parts = fullPath.split(/[\\/]/);
    const name = parts[parts.length - 1];
    const folder = parts.slice(0, -1).join("\\");
    const row = document.createElement("div");
    row.className = "explorer-row";
    row.style.flexDirection = "column";
    row.style.alignItems = "flex-start";
    row.style.gap = "2px";
    row.title = fullPath;
    row.innerHTML = `
      <div style="font-weight:600; color:var(--text-heading); font-size:12px;">${escapeHtml(name)}</div>
      <div style="font-size:10.5px; color:var(--text-muted); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; width:100%;">${escapeHtml(folder)}</div>
    `;
    row.addEventListener("click", async () => {
      const res = await window.pywebview.api.read_file_path(fullPath);
      openFileInTab(res);
    });
    els.recentsList.appendChild(row);
  });
}

function applyTheme(theme) {
  state.config.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  const themeSel = document.getElementById("set-theme-select");
  if (themeSel) themeSel.value = theme;
  window.pywebview?.api?.save_config({ theme });
}

function cycleTheme() {
  const order = ["dark", "light", "sepia"];
  const next = order[(order.indexOf(state.config.theme) + 1) % order.length];
  applyTheme(next);
  const names = { dark: "Yumuşak Grafit (Koyu)", light: "Sıcak Kağıt (Açık)", sepia: "Sepya Okuma Teması" };
  showToast(names[next]);
}

function changeFontSize(delta) {
  const nextSize = Math.min(24, Math.max(12, Math.round((state.config.font_size || 15) + delta)));
  state.config.font_size = nextSize;
  document.documentElement.style.setProperty("--doc-font-size", nextSize + "px");
  const fontVal = document.getElementById("set-font-val");
  if (fontVal) fontVal.textContent = nextSize + " px";
  window.pywebview?.api?.save_config({ font_size: nextSize });
}

function toggleFindBar(show = true) {
  els.findBar.classList.toggle("hidden", !show);
  if (show) {
    els.findInput.focus();
    els.findInput.select();
  }
}

function findNextInDocument() {
  const query = els.findInput.value;
  if (!query) return;
  const tab = getActiveTab();
  if (!tab) return;

  if (tab.mode !== "read") {
    const text = els.codeEditor.value;
    const lowerText = text.toLowerCase();
    const lowerQ = query.toLowerCase();
    let startPos = els.codeEditor.selectionEnd || 0;
    let idx = lowerText.indexOf(lowerQ, startPos);
    if (idx === -1) idx = lowerText.indexOf(lowerQ, 0);
    if (idx !== -1) {
      els.codeEditor.focus();
      els.codeEditor.setSelectionRange(idx, idx + query.length);
      els.findStatus.textContent = "Bulundu";
    } else {
      els.findStatus.textContent = "Eşleşme yok";
    }
  } else {
    const found = window.find(query, false, false, true, false, false, false);
    els.findStatus.textContent = found ? "Bulundu" : "Eşleşme yok";
  }
}

/* ==========================================================================
   Events, Global Smart Paste & Custom Context Menu
   ========================================================================== */
function bindEvents() {
  els.btnToggleSidebar.addEventListener("click", () => {
    els.sidebar.classList.toggle("collapsed");
  });

  els.sidebarTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.stab;
      els.sidebarTabs.forEach((b) => b.classList.toggle("active", b === btn));
      els.panelToc.classList.toggle("active", target === "toc");
      els.panelExplorer.classList.toggle("active", target === "explorer");
      els.panelRecents.classList.toggle("active", target === "recents");
    });
  });

  const addNewNote = () => {
    const t = createTabObject(null);
    state.tabs.push(t);
    setActiveTab(t.id);
    els.codeEditor.focus();
  };
  els.btnNewFile.addEventListener("click", addNewNote);
  els.btnTabAdd?.addEventListener("click", addNewNote);
  els.btnPasteMd.addEventListener("click", () => triggerClipboardPasteButton(false));
  els.btnOpenFile.addEventListener("click", handleOpenFileDialog);
  els.btnSaveFile.addEventListener("click", () => handleSaveCurrentTab(false));
  els.btnSaveAs.addEventListener("click", () => handleSaveCurrentTab(true));

  // Desktop Menu Bar interactions
  const menuItems = document.querySelectorAll(".desktop-menubar .menu-item");
  menuItems.forEach((mi) => {
    mi.addEventListener("click", (e) => {
      e.stopPropagation();
      const wasOpen = mi.classList.contains("open");
      menuItems.forEach((m) => m.classList.remove("open"));
      if (!wasOpen) mi.classList.add("open");
    });
    mi.addEventListener("mouseenter", () => {
      const anyOpen = Array.from(menuItems).some((m) => m.classList.contains("open"));
      if (anyOpen) {
        menuItems.forEach((m) => m.classList.remove("open"));
        mi.classList.add("open");
      }
    });
  });

  document.querySelectorAll(".menu-dropdown [data-cmd]").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      e.stopPropagation();
      menuItems.forEach((m) => m.classList.remove("open"));
      const cmd = btn.dataset.cmd;
      if (cmd === "new-file") addNewNote();
      else if (cmd === "open-file") handleOpenFileDialog();
      else if (cmd === "open-folder") els.btnExpChoose.click();
      else if (cmd === "save-file") handleSaveCurrentTab(false);
      else if (cmd === "save-as") handleSaveCurrentTab(true);
      else if (cmd === "export-html") handleExportHtml();
      else if (cmd === "print-doc") els.btnPrint.click();
      else if (cmd === "close-tab" && state.activeTabId) closeTab(state.activeTabId);
      else if (cmd === "paste-here") triggerClipboardPasteButton(false);
      else if (cmd === "paste-newtab") triggerClipboardPasteButton(true);
      else if (cmd === "copy-sel") els.ctxCopySel.click();
      else if (cmd === "copy-all") els.ctxCopyAllMd.click();
      else if (cmd === "find") toggleFindBar(true);
      else if (cmd === "mode-read") applyViewMode("read");
      else if (cmd === "mode-split") applyViewMode("split");
      else if (cmd === "mode-edit") applyViewMode("edit");
      else if (cmd === "toggle-sidebar") els.sidebar.classList.toggle("collapsed");
      else if (cmd === "word-wrap") els.codeEditor.classList.toggle("nowrap");
      else if (cmd === "font-inc") changeFontSize(1);
      else if (cmd === "font-dec") changeFontSize(-1);
      else if (cmd === "json-prettify") {
        const tab = getActiveTab();
        if (tab) prettifyCurrentJson(tab);
      } else if (cmd === "win-settings") els.winModal.classList.remove("hidden");
      else if (cmd === "create-shortcut") els.btnDoShortcut.click();
      else if (cmd === "open-setup") openSetupWizard();
    });
  });

  document.querySelectorAll(".menu-dropdown [data-fmt]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      menuItems.forEach((m) => m.classList.remove("open"));
      applyMarkdownFormat(btn.dataset.fmt);
    });
  });

  document.querySelectorAll(".menu-dropdown [data-theme-pick]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      menuItems.forEach((m) => m.classList.remove("open"));
      applyTheme(btn.dataset.themePick);
    });
  });

  window.addEventListener("click", () => {
    menuItems.forEach((m) => m.classList.remove("open"));
  });

  els.modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => applyViewMode(btn.dataset.mode));
  });

  els.mdTools.querySelectorAll("[data-fmt]").forEach((btn) => {
    btn.addEventListener("click", () => applyMarkdownFormat(btn.dataset.fmt));
  });

  els.btnJsonPrettify.addEventListener("click", () => {
    const tab = getActiveTab();
    if (tab) prettifyCurrentJson(tab);
  });

  els.btnWordWrap.addEventListener("click", () => {
    els.codeEditor.classList.toggle("nowrap");
  });

  els.btnExportHtml.addEventListener("click", handleExportHtml);
  els.btnPrint.addEventListener("click", () => {
    applyViewMode("read");
    setTimeout(() => window.print(), 150);
  });
  els.btnTheme.addEventListener("click", cycleTheme);
  els.btnFontDec.addEventListener("click", () => changeFontSize(-1));
  els.btnFontInc.addEventListener("click", () => changeFontSize(1));

  // Find Bar
  els.btnFind.addEventListener("click", () => toggleFindBar(els.findBar.classList.contains("hidden")));
  els.btnFindClose.addEventListener("click", () => toggleFindBar(false));
  els.btnFindNext.addEventListener("click", findNextInDocument);
  els.findInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") findNextInDocument();
    if (e.key === "Escape") toggleFindBar(false);
  });

  // Global Paste Handler (Works in ALL Modes including Derlenmiş/Read Mode!)
  window.addEventListener("paste", (e) => {
    const activeEl = document.activeElement;
    // Allow normal paste in small search/filter inputs
    if (activeEl && activeEl.tagName === "INPUT") return;

    const smartMd = extractSmartClipboardPayload(e.clipboardData);
    if (!smartMd) return;

    const tab = getActiveTab();
    if (!tab) return;

    // If user is in Read mode or pasting rich HTML/tables, handle via smart paste engine
    const htmlData = e.clipboardData?.getData("text/html") || "";
    const hasRichHtmlTableOrList = /<(table|ul|ol|h[1-6])\b/i.test(htmlData);

    if (tab.mode === "read" || activeEl !== els.codeEditor || hasRichHtmlTableOrList) {
      e.preventDefault();
      pasteMarkdownIntoApp(smartMd, false);
    }
  });

  // Custom Studio Right-Click Context Menu
  window.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    const menu = els.contextMenu;
    menu.classList.remove("hidden");
    const x = Math.min(e.clientX, window.innerWidth - 245);
    const y = Math.min(e.clientY, window.innerHeight - 280);
    menu.style.left = x + "px";
    menu.style.top = y + "px";
  });

  window.addEventListener("click", () => {
    els.contextMenu.classList.add("hidden");
  });

  els.ctxPasteHere.addEventListener("click", () => triggerClipboardPasteButton(false));
  els.ctxPasteNewtab.addEventListener("click", () => triggerClipboardPasteButton(true));
  els.ctxCopySel.addEventListener("click", () => {
    const sel = window.getSelection()?.toString() || "";
    if (sel) {
      navigator.clipboard.writeText(sel);
      showToast("Seçili metin kopyalandı");
    }
  });
  els.ctxCopyAllMd.addEventListener("click", () => {
    const tab = getActiveTab();
    if (tab) {
      navigator.clipboard.writeText(tab.content || "");
      showToast("Tüm Markdown kaynak kodu kopyalandı");
    }
  });
  els.ctxModeRead.addEventListener("click", () => applyViewMode("read"));
  els.ctxModeSplit.addEventListener("click", () => applyViewMode("split"));
  els.ctxModeEdit.addEventListener("click", () => applyViewMode("edit"));
  els.ctxSave.addEventListener("click", () => handleSaveCurrentTab(false));

  // Editor Events
  els.codeEditor.addEventListener("input", () => {
    const tab = getActiveTab();
    if (!tab) return;
    tab.content = els.codeEditor.value;
    updateLineNumbers();
    updateCursorStatus();
    renderTabsBar();
    if (tab.mode === "split") {
      renderCompiledPreview(tab);
    }
  });

  els.codeEditor.addEventListener("click", updateCursorStatus);
  els.codeEditor.addEventListener("keyup", updateCursorStatus);

  els.codeEditor.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const start = els.codeEditor.selectionStart;
      const end = els.codeEditor.selectionEnd;
      els.codeEditor.setRangeText("  ", start, end, "end");
      els.codeEditor.dispatchEvent(new Event("input"));
    }
  });

  els.codeEditor.addEventListener("scroll", () => {
    els.lineNumbers.scrollTop = els.codeEditor.scrollTop;
    const tab = getActiveTab();
    if (tab && tab.mode === "split" && !state.isSyncingScroll) {
      state.isSyncingScroll = true;
      const maxEd = els.codeEditor.scrollHeight - els.codeEditor.clientHeight;
      const ratio = maxEd > 0 ? els.codeEditor.scrollTop / maxEd : 0;
      const maxPrev = els.previewPane.scrollHeight - els.previewPane.clientHeight;
      els.previewPane.scrollTop = ratio * maxPrev;
      setTimeout(() => (state.isSyncingScroll = false), 40);
    }
  });

  // Split Resizer
  let isResizing = false;
  els.splitResizer.addEventListener("mousedown", () => {
    isResizing = true;
    els.splitResizer.classList.add("dragging");
  });
  window.addEventListener("mousemove", (e) => {
    if (!isResizing) return;
    const rect = els.workspaceArea.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const pct = Math.min(80, Math.max(20, (relX / rect.width) * 100));
    els.editorPane.style.flex = `0 0 ${pct}%`;
    els.previewPane.style.flex = "1";
  });
  window.addEventListener("mouseup", () => {
    if (isResizing) {
      isResizing = false;
      els.splitResizer.classList.remove("dragging");
    }
  });

  // Explorer Controls
  els.btnExpUp.addEventListener("click", () => {
    if (state.explorerData.parent_dir) loadExplorerDirectory(state.explorerData.parent_dir);
  });
  els.btnExpDesktop.addEventListener("click", () => {
    if (state.desktopPath) loadExplorerDirectory(state.desktopPath);
  });
  els.btnExpChoose.addEventListener("click", async () => {
    if (!window.pywebview?.api) return;
    const res = await window.pywebview.api.open_folder_dialog();
    if (res && res.success) {
      state.explorerData.current_dir = res.current_dir;
      state.explorerData.parent_dir = res.parent_dir;
      state.explorerData.items = res.items || [];
      els.explorerPathLabel.textContent = res.current_dir;
      renderExplorerItems();
    }
  });
  els.explorerFilter.addEventListener("input", (e) => {
    state.explorerData.filter = e.target.value;
    renderExplorerItems();
  });

  // New File Modal
  els.btnExpNew.addEventListener("click", () => {
    els.newfileModal.classList.remove("hidden");
    els.newfileNameInput.value = "YeniNot.md";
    els.newfileNameInput.focus();
    els.newfileNameInput.select();
  });
  const closeNewFileModal = () => els.newfileModal.classList.add("hidden");
  els.btnCloseNewfileModal.addEventListener("click", closeNewFileModal);
  els.btnCancelNewfile.addEventListener("click", closeNewFileModal);
  els.btnConfirmNewfile.addEventListener("click", async () => {
    const name = els.newfileNameInput.value.trim();
    if (!name || !window.pywebview?.api) return;
    const dir = state.explorerData.current_dir || state.desktopPath;
    const res = await window.pywebview.api.create_new_file_on_disk(
      dir,
      name,
      `# ${name.replace(/\.[^.]+$/, "")}\n\n`
    );
    closeNewFileModal();
    if (res && res.success) {
      openFileInTab(res);
      applyViewMode("split");
      loadExplorerDirectory(dir);
      showToast(`Oluşturuldu: ${res.name}`);
    } else if (res && res.error) {
      showToast(res.error);
    }
  });

  els.btnClearRecents.addEventListener("click", async () => {
    await window.pywebview?.api?.clear_recent_files();
    state.config.recent_files = [];
    renderRecentsList();
  });

  els.statusPath.addEventListener("click", () => {
    const tab = getActiveTab();
    if (tab && tab.path) {
      window.pywebview?.api?.reveal_in_explorer(tab.path);
    }
  });

  // Windows Integration & Settings Modal
  els.btnWinIntegration.addEventListener("click", () => {
    els.winModal.classList.remove("hidden");
  });
  const closeWinModal = () => els.winModal.classList.add("hidden");
  els.btnCloseWinModal.addEventListener("click", closeWinModal);
  els.btnOkWinModal.addEventListener("click", closeWinModal);

  document.getElementById("set-theme-select")?.addEventListener("change", (e) => {
    applyTheme(e.target.value);
  });
  document.getElementById("set-font-dec")?.addEventListener("click", () => changeFontSize(-1));
  document.getElementById("set-font-inc")?.addEventListener("click", () => changeFontSize(1));
  document.getElementById("set-wrap-select")?.addEventListener("change", (e) => {
    const wrapOn = e.target.value === "on";
    els.codeEditor.classList.toggle("nowrap", !wrapOn);
    window.pywebview?.api?.save_config({ word_wrap: wrapOn });
  });

  els.btnDoWinEnable.addEventListener("click", async () => {
    const res = await window.pywebview?.api?.enable_windows_integration_api();
    if (res) {
      showToast(res.message);
      updateWinStatusUI(res.status);
    }
  });
  els.btnDoWinDisable.addEventListener("click", async () => {
    const res = await window.pywebview?.api?.disable_windows_integration_api();
    if (res) {
      showToast(res.message);
      updateWinStatusUI(res.status);
    }
  });
  els.btnDoShortcut.addEventListener("click", async () => {
    const res = await window.pywebview?.api?.create_desktop_shortcut_api();
    if (res) showToast(res.message);
  });
  els.btnOpenWinSettings.addEventListener("click", () => {
    window.pywebview?.api?.open_windows_default_apps();
  });

  // First-Run Setup Wizard
  document.querySelectorAll("[data-setup-theme]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const theme = btn.getAttribute("data-setup-theme");
      document.querySelectorAll("[data-setup-theme]").forEach((b) => b.classList.toggle("active", b === btn));
      applyTheme(theme);
    });
  });

  els.btnSetupSkip?.addEventListener("click", async () => {
    els.setupModal.classList.add("hidden");
    await window.pywebview?.api?.skip_setup();
  });

  els.btnSetupInstall?.addEventListener("click", async () => {
    if (!window.pywebview?.api) {
      els.setupModal.classList.add("hidden");
      return;
    }
    const origText = els.btnSetupInstall.textContent;
    els.btnSetupInstall.disabled = true;
    els.btnSetupInstall.textContent = "Kuruluyor...";
    try {
      const activeThemeBtn = document.querySelector("[data-setup-theme].active");
      const theme = activeThemeBtn ? activeThemeBtn.getAttribute("data-setup-theme") : (state.config.theme || "dark");
      const res = await window.pywebview.api.complete_setup({
        install_local: !els.setupRowInstall.classList.contains("hidden") && els.setupChkInstall.checked,
        enable_integration: els.setupChkIntegration.checked,
        create_desktop_shortcut: els.setupChkDesktop.checked,
        create_start_menu: els.setupChkStartmenu.checked,
        theme,
      });
      if (res) {
        if (res.status) updateWinStatusUI(res.status);
        showToast(res.message || "Kurulum tamamlandı!");
      }
      els.setupModal.classList.add("hidden");
    } finally {
      els.btnSetupInstall.disabled = false;
      els.btnSetupInstall.textContent = origText;
    }
  });

  // Drag & Drop Files OR Selected Text/HTML!
  window.addEventListener("dragover", (e) => {
    e.preventDefault();
    els.dropOverlay.classList.remove("hidden");
  });
  window.addEventListener("dragleave", (e) => {
    if (e.relatedTarget === null) {
      els.dropOverlay.classList.add("hidden");
    }
  });
  window.addEventListener("drop", async (e) => {
    e.preventDefault();
    els.dropOverlay.classList.add("hidden");

    const files = Array.from(e.dataTransfer?.files || []);
    if (files.length > 0) {
      for (const file of files) {
        const reader = new FileReader();
        const ext = file.name.includes(".") ? "." + file.name.split(".").pop().toLowerCase() : ".txt";
        const isImg = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp", ".ico"].includes(ext);
        reader.onload = () => {
          const catMap = {
            ".md": "markdown", ".markdown": "markdown", ".mdx": "markdown",
            ".csv": "table", ".tsv": "table",
            ".json": "json", ".html": "html", ".htm": "html", ".svg": "html",
            ".log": "log"
          };
          const category = isImg ? "image" : (catMap[ext] || "code");
          openFileInTab({
            success: true,
            path: file.path || null,
            name: file.name,
            ext,
            dir: state.explorerData.current_dir || state.desktopPath,
            category,
            language: ext.replace(".", ""),
            content: reader.result,
            encoding: "utf-8",
            size: file.size,
            modified: new Date(file.lastModified).toLocaleString("tr-TR"),
          });
        };
        if (isImg) reader.readAsDataURL(file);
        else reader.readAsText(file, "utf-8");
      }
      return;
    }

    // Dropped text or HTML selection from another window
    const droppedMd = extractSmartClipboardPayload(e.dataTransfer);
    if (droppedMd && droppedMd.trim()) {
      pasteMarkdownIntoApp(droppedMd, false);
    }
  });

  // Keyboard Shortcuts
  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.key === "1") {
      e.preventDefault();
      applyViewMode("read");
      const tab = getActiveTab();
      if (tab) renderCompiledPreview(tab);
    } else if (e.ctrlKey && e.key === "2") {
      e.preventDefault();
      applyViewMode("split");
      const tab = getActiveTab();
      if (tab) renderCompiledPreview(tab);
    } else if (e.ctrlKey && e.key === "3") {
      e.preventDefault();
      applyViewMode("edit");
    } else if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "v") {
      e.preventDefault();
      triggerClipboardPasteButton(true);
    } else if (e.ctrlKey && e.key.toLowerCase() === "e") {
      e.preventDefault();
      const tab = getActiveTab();
      if (tab) {
        const nextMode = tab.mode === "read" ? "split" : "read";
        applyViewMode(nextMode);
        renderCompiledPreview(tab);
      }
    } else if (e.ctrlKey && e.key.toLowerCase() === "s") {
      e.preventDefault();
      handleSaveCurrentTab(e.shiftKey);
    } else if (e.ctrlKey && e.key.toLowerCase() === "o") {
      e.preventDefault();
      handleOpenFileDialog();
    } else if (e.ctrlKey && e.key.toLowerCase() === "n") {
      e.preventDefault();
      addNewNote();
    } else if (e.ctrlKey && e.key.toLowerCase() === "f") {
      e.preventDefault();
      toggleFindBar(true);
    } else if (e.ctrlKey && e.key.toLowerCase() === "w") {
      e.preventDefault();
      if (state.activeTabId) closeTab(state.activeTabId);
    } else if (e.ctrlKey && e.key.toLowerCase() === "b" && document.activeElement === els.codeEditor) {
      e.preventDefault();
      applyMarkdownFormat("bold");
    } else if (e.ctrlKey && e.key.toLowerCase() === "i" && document.activeElement === els.codeEditor) {
      e.preventDefault();
      applyMarkdownFormat("italic");
    }
  });
}

function openSetupWizard(winStatus) {
  if (!els.setupModal) return;
  const st = winStatus || state.winStatus || {};
  const showInstallRow = Boolean(st.is_frozen && !st.running_from_install_dir);
  els.setupRowInstall?.classList.toggle("hidden", !showInstallRow);
  const currentTheme = state.config.theme || "dark";
  document.querySelectorAll("[data-setup-theme]").forEach((b) => {
    b.classList.toggle("active", b.getAttribute("data-setup-theme") === currentTheme);
  });
  els.setupModal.classList.remove("hidden");
}

function updateWinStatusUI(status) {
  if (!status) return;
  state.winStatus = status;
  const active = status.progid_registered && status.context_menu_registered;
  els.winStatusDot.style.background = active ? "var(--accent-emerald)" : "var(--accent-amber)";
}

async function initApp() {
  bindEvents();

  if (window.pywebview && window.pywebview.api) {
    const init = await window.pywebview.api.get_initial_state();
    if (init) {
      state.config = { ...state.config, ...(init.config || {}) };
      state.desktopPath = init.desktop_path || "";
      applyTheme(state.config.theme || "dark");
      changeFontSize(0);
      updateWinStatusUI(init.windows_integration);
      renderRecentsList();

      if (Array.isArray(init.startup_files) && init.startup_files.length > 0) {
        init.startup_files.forEach((f) => openFileInTab(f));
      } else {
        const fresh = createTabObject(null);
        state.tabs.push(fresh);
        setActiveTab(fresh.id);
      }

      loadExplorerDirectory(state.config.last_folder || state.desktopPath);

      if (init.needs_setup && !init.opened_from_cli) {
        openSetupWizard(init.windows_integration);
      }
    }
  } else {
    const fresh = createTabObject(null);
    state.tabs.push(fresh);
    setActiveTab(fresh.id);
  }
}

window.addEventListener("pywebviewready", initApp);
setTimeout(() => {
  if (state.tabs.length === 0 && window.pywebview?.api) {
    initApp();
  }
}, 400);
