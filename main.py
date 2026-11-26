import os
import sys
import json
import base64
import ctypes
import ctypes.wintypes
import mimetypes
import subprocess
from datetime import datetime
from pathlib import Path
import webview

from windows_integration import (
    IS_FROZEN,
    INSTALL_DIR,
    check_integration_status,
    enable_windows_integration,
    disable_windows_integration,
    create_desktop_shortcut,
    run_setup_wizard,
)

BASE_DIR = Path(sys._MEIPASS) if IS_FROZEN else Path(__file__).resolve().parent
DATA_DIR = INSTALL_DIR if IS_FROZEN else (BASE_DIR / "data")
DATA_DIR.mkdir(parents=True, exist_ok=True)
CONFIG_FILE = DATA_DIR / "config.json"
WELCOME_FILE = BASE_DIR / "docs" / "Hosgeldiniz.md"

MARKDOWN_EXTS = {".md", ".markdown", ".mdx", ".mdown", ".mkd"}
TABLE_EXTS = {".csv", ".tsv"}
JSON_EXTS = {".json", ".geojson", ".jsonl"}
HTML_EXTS = {".html", ".htm", ".svg"}
LOG_EXTS = {".log"}
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp", ".ico"}

EXT_TO_HLJS_LANG = {
    ".md": "markdown",
    ".markdown": "markdown",
    ".mdx": "markdown",
    ".py": "python",
    ".pyw": "python",
    ".js": "javascript",
    ".mjs": "javascript",
    ".cjs": "javascript",
    ".ts": "typescript",
    ".jsx": "javascript",
    ".tsx": "typescript",
    ".json": "json",
    ".geojson": "json",
    ".jsonl": "json",
    ".html": "xml",
    ".htm": "xml",
    ".xml": "xml",
    ".svg": "xml",
    ".css": "css",
    ".scss": "scss",
    ".less": "less",
    ".yaml": "yaml",
    ".yml": "yaml",
    ".toml": "ini",
    ".ini": "ini",
    ".cfg": "ini",
    ".conf": "ini",
    ".env": "ini",
    ".sql": "sql",
    ".sh": "bash",
    ".bash": "bash",
    ".zsh": "bash",
    ".bat": "dos",
    ".cmd": "dos",
    ".ps1": "powershell",
    ".c": "c",
    ".h": "c",
    ".cpp": "cpp",
    ".hpp": "cpp",
    ".cs": "csharp",
    ".java": "java",
    ".go": "go",
    ".rs": "rust",
    ".php": "php",
    ".rb": "ruby",
    ".kt": "kotlin",
    ".swift": "swift",
    ".r": "r",
    ".lua": "lua",
    ".csv": "plaintext",
    ".tsv": "plaintext",
    ".log": "accesslog",
    ".txt": "plaintext",
}

DEFAULT_CONFIG = {
    "theme": "dark",
    "font_size": 16,
    "default_md_mode": "read",
    "word_wrap": True,
    "sidebar_open": True,
    "sidebar_tab": "toc",
    "recent_files": [],
    "last_folder": str(Path(os.path.expanduser("~")) / "Desktop"),
    "auto_integrated": False,
    "setup_completed": False,
}


def detect_category(path: Path) -> str:
    ext = path.suffix.lower()
    if ext in MARKDOWN_EXTS:
        return "markdown"
    if ext in TABLE_EXTS:
        return "table"
    if ext in JSON_EXTS:
        return "json"
    if ext in HTML_EXTS:
        return "html"
    if ext in LOG_EXTS:
        return "log"
    if ext in IMAGE_EXTS:
        return "image"
    if ext in EXT_TO_HLJS_LANG and ext != ".txt":
        return "code"
    return "text"


def read_text_with_fallback(path: Path) -> tuple[str, str, bool]:
    """
    Reads file bytes and decodes using UTF-8-SIG, UTF-8, UTF-16, CP1254 (Turkish), or Latin-1.
    Returns (content, encoding_used, is_binary).
    """
    raw = path.read_bytes()
    if not raw:
        return ("", "utf-8", False)

    # Check if binary (null bytes outside UTF-16 BOM)
    if b"\x00" in raw[:8192] and not raw.startswith((b"\xff\xfe", b"\xfe\xff")):
        # Format safe hex + ASCII preview for binary files
        preview_bytes = raw[:2048]
        lines = []
        for i in range(0, len(preview_bytes), 16):
            chunk = preview_bytes[i:i + 16]
            hex_part = " ".join(f"{b:02X}" for b in chunk)
            ascii_part = "".join(chr(b) if 32 <= b < 127 else "." for b in chunk)
            lines.append(f"{i:08X}  {hex_part:<48}  |{ascii_part}|")
        header = (
            f"# İkili (Binary) Dosya Önizlemesi ({len(raw):,} bayt)\n"
            f"# İlk {len(preview_bytes)} bayt Hex/ASCII dökümü:\n\n"
        )
        return (header + "\n".join(lines), "binary", True)

    encodings = ["utf-8-sig", "utf-8", "utf-16", "cp1254", "iso-8859-9", "latin-1"]
    for enc in encodings:
        try:
            text = raw.decode(enc)
            return (text, "utf-8" if enc == "utf-8-sig" else enc, False)
        except UnicodeDecodeError:
            continue

    return (raw.decode("utf-8", errors="replace"), "utf-8", False)


class PynotApi:
    def __init__(self, startup_paths: list[str]):
        self._window = None
        self.startup_paths = startup_paths
        self.config = self._load_config()

    def set_window(self, window):
        self._window = window

    def _load_config(self) -> dict:
        cfg = dict(DEFAULT_CONFIG)
        if CONFIG_FILE.exists():
            try:
                loaded = json.loads(CONFIG_FILE.read_text(encoding="utf-8"))
                if isinstance(loaded, dict):
                    cfg.update(loaded)
            except Exception:
                pass
        # Clean up recent files that no longer exist
        cfg["recent_files"] = [
            p for p in cfg.get("recent_files", [])
            if isinstance(p, str) and Path(p).exists()
        ][:20]
        return cfg

    def _save_config(self):
        try:
            CONFIG_FILE.write_text(
                json.dumps(self.config, ensure_ascii=False, indent=2),
                encoding="utf-8"
            )
        except Exception:
            pass

    def _add_recent_file(self, path_str: str):
        norm = str(Path(path_str).resolve())
        recents = [p for p in self.config.get("recent_files", []) if p.lower() != norm.lower()]
        recents.insert(0, norm)
        self.config["recent_files"] = recents[:20]
        self.config["last_folder"] = str(Path(norm).parent)
        self._save_config()

    def get_initial_state(self) -> dict:
        """Called by frontend on startup to load initial files, config, and integration status."""
        startup_files = []
        opened_from_cli = False

        for p_str in self.startup_paths:
            p = Path(p_str)
            if p.exists() and p.is_file():
                res = self.read_file_path(str(p.resolve()))
                if res.get("success"):
                    startup_files.append(res)
                    opened_from_cli = True
            elif p.exists() and p.is_dir():
                self.config["last_folder"] = str(p.resolve())
                self._save_config()

        if not startup_files and WELCOME_FILE.exists():
            welcome_res = self.read_file_path(str(WELCOME_FILE.resolve()))
            if welcome_res.get("success"):
                startup_files.append(welcome_res)

        desktop_dir = str(Path(os.path.expanduser("~")) / "Desktop")
        win_status = check_integration_status()
        return {
            "startup_files": startup_files,
            "opened_from_cli": opened_from_cli,
            "config": self.config,
            "windows_integration": win_status,
            "needs_setup": not self.config.get("setup_completed", False),
            "is_frozen": IS_FROZEN,
            "install_dir": str(INSTALL_DIR),
            "desktop_path": desktop_dir,
            "app_dir": str(BASE_DIR),
        }

    def read_file_path(self, path_str: str) -> dict:
        """Reads any file from disk and returns metadata + content."""
        try:
            path = Path(path_str).resolve()
            if not path.exists() or not path.is_file():
                return {"success": False, "error": f"Dosya bulunamadı: {path_str}"}

            stat = path.stat()
            ext = path.suffix.lower()
            category = detect_category(path)
            lang = EXT_TO_HLJS_LANG.get(ext, "plaintext")
            modified = datetime.fromtimestamp(stat.st_mtime).strftime("%d.%m.%Y %H:%M")

            if category == "image":
                mime, _ = mimetypes.guess_type(str(path))
                mime = mime or "image/png"
                b64 = base64.b64encode(path.read_bytes()).decode("ascii")
                content = f"data:{mime};base64,{b64}"
                encoding = "binary"
                line_count = 1
            else:
                content, encoding, is_binary = read_text_with_fallback(path)
                if is_binary:
                    category = "binary"
                    lang = "plaintext"
                line_count = content.count("\n") + 1 if content else 1

            self._add_recent_file(str(path))

            return {
                "success": True,
                "path": str(path),
                "name": path.name,
                "ext": ext,
                "dir": str(path.parent),
                "category": category,
                "language": lang,
                "content": content,
                "encoding": encoding,
                "size": stat.st_size,
                "modified": modified,
                "line_count": line_count,
                "recent_files": self.config["recent_files"],
            }
        except Exception as e:
            return {"success": False, "error": f"Dosya okunamadı: {e}"}

    def save_file(self, path_str: str, content: str, encoding: str = "utf-8") -> dict:
        """Saves content to an existing path on disk."""
        try:
            path = Path(path_str).resolve()
            enc = encoding if encoding and encoding not in ("binary",) else "utf-8"
            path.write_text(content, encoding=enc)
            stat = path.stat()
            ext = path.suffix.lower()
            category = detect_category(path)
            lang = EXT_TO_HLJS_LANG.get(ext, "plaintext")
            modified = datetime.fromtimestamp(stat.st_mtime).strftime("%d.%m.%Y %H:%M")
            self._add_recent_file(str(path))
            return {
                "success": True,
                "path": str(path),
                "name": path.name,
                "ext": ext,
                "dir": str(path.parent),
                "category": category,
                "language": lang,
                "size": stat.st_size,
                "modified": modified,
                "line_count": content.count("\n") + 1 if content else 1,
                "recent_files": self.config["recent_files"],
            }
        except Exception as e:
            return {"success": False, "error": f"Kaydetme hatası: {e}"}

    def save_file_as(self, content: str, suggested_name: str = "Not.md") -> dict:
        """Opens native Save As dialog and saves the content."""
        if not self._window:
            return {"success": False, "error": "Pencere hazır değil."}
        try:
            file_types = (
                "Markdown Dosyası (*.md;*.markdown)",
                "Metin Dosyası (*.txt)",
                "CSV Tablo (*.csv)",
                "JSON Dosyası (*.json)",
                "Python Dosyası (*.py)",
                "HTML Dosyası (*.html)",
                "Tüm Dosyalar (*.*)",
            )
            init_dir = self.config.get("last_folder") or str(Path(os.path.expanduser("~")) / "Desktop")
            result = self._window.create_file_dialog(
                webview.FileDialog.SAVE,
                directory=init_dir,
                save_filename=suggested_name,
                file_types=file_types,
            )
            if not result:
                return {"cancelled": True}

            save_path = result[0] if isinstance(result, (list, tuple)) else str(result)
            return self.save_file(save_path, content)
        except Exception as e:
            return {"success": False, "error": f"Farklı kaydetme hatası: {e}"}

    def open_file_dialog(self, initial_dir: str = None) -> dict:
        """Opens native Open File dialog and returns loaded files."""
        if not self._window:
            return {"success": False, "error": "Pencere hazır değil."}
        try:
            file_types = (
                "Desteklenen Tüm Dosyalar (*.md;*.markdown;*.mdx;*.txt;*.csv;*.tsv;*.json;*.yaml;*.yml;*.py;*.js;*.ts;*.html;*.css;*.sql;*.xml;*.log;*.ini;*.env;*.sh;*.bat;*.ps1;*.c;*.cpp;*.cs;*.java;*.go;*.rs)",
                "Markdown Dosyaları (*.md;*.markdown;*.mdx)",
                "Tablo Verileri (*.csv;*.tsv)",
                "Kod & Yapılandırma (*.py;*.js;*.ts;*.json;*.yaml;*.yml;*.html;*.css;*.xml;*.sql;*.ini)",
                "Metin & Log Dosyaları (*.txt;*.log)",
                "Tüm Dosyalar (*.*)",
            )
            init_dir = initial_dir or self.config.get("last_folder") or str(Path(os.path.expanduser("~")) / "Desktop")
            result = self._window.create_file_dialog(
                webview.FileDialog.OPEN,
                directory=init_dir,
                allow_multiple=True,
                file_types=file_types,
            )
            if not result:
                return {"cancelled": True}

            paths = result if isinstance(result, (list, tuple)) else [str(result)]
            files = []
            for p in paths:
                res = self.read_file_path(p)
                if res.get("success"):
                    files.append(res)
            return {"success": True, "files": files, "recent_files": self.config["recent_files"]}
        except Exception as e:
            return {"success": False, "error": f"Dosya açma hatası: {e}"}

    def open_folder_dialog(self) -> dict:
        """Lets the user pick a folder to browse in the sidebar explorer."""
        if not self._window:
            return {"success": False, "error": "Pencere hazır değil."}
        try:
            init_dir = self.config.get("last_folder") or str(Path(os.path.expanduser("~")) / "Desktop")
            result = self._window.create_file_dialog(
                webview.FileDialog.FOLDER,
                directory=init_dir,
            )
            if not result:
                return {"cancelled": True}
            folder_path = result[0] if isinstance(result, (list, tuple)) else str(result)
            self.config["last_folder"] = folder_path
            self._save_config()
            return self.list_directory(folder_path)
        except Exception as e:
            return {"success": False, "error": f"Klasör seçme hatası: {e}"}

    def list_directory(self, dir_path: str = None) -> dict:
        """Lists files and subdirectories inside dir_path for the Sidebar Folder Explorer."""
        try:
            target = Path(dir_path) if dir_path else Path(self.config.get("last_folder", os.path.expanduser("~/Desktop")))
            if not target.exists() or not target.is_dir():
                target = Path(os.path.expanduser("~")) / "Desktop"

            target = target.resolve()
            self.config["last_folder"] = str(target)
            self._save_config()

            items = []
            for entry in target.iterdir():
                if entry.name.startswith(".") and entry.name not in (".env", ".gitignore"):
                    continue
                try:
                    stat = entry.stat()
                    is_dir = entry.is_dir()
                    ext = entry.suffix.lower() if not is_dir else ""
                    cat = "folder" if is_dir else detect_category(entry)
                    items.append({
                        "name": entry.name,
                        "path": str(entry),
                        "is_dir": is_dir,
                        "ext": ext,
                        "category": cat,
                        "size": 0 if is_dir else stat.st_size,
                        "modified": datetime.fromtimestamp(stat.st_mtime).strftime("%d.%m.%Y %H:%M"),
                    })
                except Exception:
                    continue

            # Sort: folders first, then .md files, then alphabetically
            items.sort(key=lambda x: (
                0 if x["is_dir"] else (1 if x["category"] == "markdown" else 2),
                x["name"].lower()
            ))

            parent_dir = str(target.parent) if target.parent != target else None
            return {
                "success": True,
                "current_dir": str(target),
                "dir_name": target.name or str(target),
                "parent_dir": parent_dir,
                "items": items[:300],
            }
        except Exception as e:
            return {"success": False, "error": f"Klasör listelenemedi: {e}"}

    def create_new_file_on_disk(self, dir_path: str, filename: str, initial_content: str = "") -> dict:
        """Creates a new file in the specified directory and opens it."""
        try:
            folder = Path(dir_path).resolve()
            if "." not in filename:
                filename += ".md"
            target = folder / filename
            if target.exists():
                return {"success": False, "error": f"'{filename}' zaten bu klasörde mevcut."}
            target.write_text(initial_content, encoding="utf-8")
            return self.read_file_path(str(target))
        except Exception as e:
            return {"success": False, "error": f"Dosya oluşturulamadı: {e}"}

    def resolve_local_media(self, base_dir: str, rel_path: str) -> dict:
        """Resolves relative image paths inside Markdown files to data URIs so local images render cleanly."""
        try:
            if not rel_path or rel_path.startswith(("http://", "https://", "data:")):
                return {"success": False}
            cleaned = rel_path.replace("file:///", "").replace("file://", "")
            candidate = Path(cleaned)
            if not candidate.is_absolute() and base_dir:
                candidate = (Path(base_dir) / cleaned).resolve()
            if candidate.exists() and candidate.is_file():
                mime, _ = mimetypes.guess_type(str(candidate))
                mime = mime or "image/png"
                b64 = base64.b64encode(candidate.read_bytes()).decode("ascii")
                return {"success": True, "data_url": f"data:{mime};base64,{b64}"}
            return {"success": False}
        except Exception:
            return {"success": False}

    def export_html(self, html_body: str, title: str = "Belge", suggested_name: str = "Not.html") -> dict:
        """Exports compiled Markdown/view as a standalone styled HTML file."""
        if not self._window:
            return {"success": False, "error": "Pencere hazır değil."}
        try:
            init_dir = self.config.get("last_folder") or str(Path(os.path.expanduser("~")) / "Desktop")
            result = self._window.create_file_dialog(
                webview.FileDialog.SAVE,
                directory=init_dir,
                save_filename=suggested_name,
                file_types=("HTML Belgesi (*.html)", "Tüm Dosyalar (*.*)"),
            )
            if not result:
                return {"cancelled": True}

            out_path = Path(result[0] if isinstance(result, (list, tuple)) else str(result))
            standalone_html = f"""<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title} — Pynot</title>
<style>
  body {{
    font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif;
    line-height: 1.7;
    color: #1e293b;
    background: #f8fafc;
    margin: 0;
    padding: 40px 20px;
  }}
  .container {{
    max-width: 880px;
    margin: 0 auto;
    background: #ffffff;
    padding: 48px 56px;
    border-radius: 16px;
    box-shadow: 0 4px 24px rgba(15, 23, 42, 0.06);
    border: 1px solid #e2e8f0;
  }}
  h1, h2, h3, h4 {{ color: #0f172a; margin-top: 1.5em; margin-bottom: 0.6em; font-weight: 700; }}
  h1 {{ font-size: 2.1rem; border-bottom: 2px solid #e2e8f0; padding-bottom: 0.35em; margin-top: 0; }}
  h2 {{ font-size: 1.55rem; border-bottom: 1px solid #f1f5f9; padding-bottom: 0.25em; }}
  code {{ background: #f1f5f9; padding: 2px 6px; border-radius: 5px; font-family: 'Cascadia Code', Consolas, monospace; font-size: 0.9em; color: #4f46e5; }}
  pre {{ background: #0f172a; color: #f8fafc; padding: 18px 20px; border-radius: 10px; overflow-x: auto; }}
  pre code {{ background: transparent; color: inherit; padding: 0; }}
  blockquote {{ border-left: 4px solid #6366f1; margin: 1.2em 0; padding: 10px 18px; background: #f8fafc; border-radius: 0 8px 8px 0; color: #334155; }}
  table {{ width: 100%; border-collapse: collapse; margin: 1.4em 0; }}
  th, td {{ border: 1px solid #cbd5e1; padding: 10px 14px; text-align: left; }}
  th {{ background: #f1f5f9; font-weight: 600; }}
  tr:nth-child(even) {{ background: #f8fafc; }}
  img {{ max-width: 100%; border-radius: 8px; }}
  hr {{ border: none; border-top: 1px solid #e2e8f0; margin: 2em 0; }}
  .md-alert {{ padding: 14px 18px; border-radius: 10px; margin: 1.2em 0; border-left: 4px solid #6366f1; background: #f1f5f9; }}
  .md-alert-title {{ font-weight: 700; margin-bottom: 6px; display: flex; align-items: center; gap: 8px; }}
  .copy-code-btn {{ display: none; }}
</style>
</head>
<body>
  <div class="container">
    {html_body}
  </div>
</body>
</html>"""
            out_path.write_text(standalone_html, encoding="utf-8")
            return {"success": True, "path": str(out_path)}
        except Exception as e:
            return {"success": False, "error": f"HTML dışa aktarma hatası: {e}"}

    def reveal_in_explorer(self, path_str: str) -> dict:
        """Opens Windows Explorer and highlights the specified file."""
        try:
            path = Path(path_str).resolve()
            if path.exists():
                if path.is_file():
                    subprocess.Popen(["explorer.exe", f'/select,{path}'])
                else:
                    subprocess.Popen(["explorer.exe", str(path)])
                return {"success": True}
            return {"success": False, "error": "Dosya bulunamadı."}
        except Exception as e:
            return {"success": False, "error": str(e)}

    def save_config(self, updates: dict) -> dict:
        """Updates and persists user configuration."""
        if isinstance(updates, dict):
            self.config.update(updates)
            self._save_config()
        return {"success": True, "config": self.config}

    def clear_recent_files(self) -> dict:
        self.config["recent_files"] = []
        self._save_config()
        return {"success": True, "recent_files": []}

    # Windows Integration API endpoints
    def get_windows_integration(self) -> dict:
        return check_integration_status()

    def enable_windows_integration_api(self) -> dict:
        return enable_windows_integration()

    def disable_windows_integration_api(self) -> dict:
        return disable_windows_integration()

    def create_desktop_shortcut_api(self) -> dict:
        return create_desktop_shortcut()

    def complete_setup(self, options: dict) -> dict:
        """Runs the selected first-run installation steps and persists setup completion."""
        opts = options if isinstance(options, dict) else {}
        res = run_setup_wizard(opts)
        if opts.get("theme") in ("dark", "light", "sepia"):
            self.config["theme"] = opts["theme"]
        self.config["setup_completed"] = True
        if opts.get("enable_integration"):
            self.config["auto_integrated"] = True
        self._save_config()
        res["config"] = self.config
        return res

    def skip_setup(self) -> dict:
        """Marks first-run setup as completed without changing Windows settings."""
        self.config["setup_completed"] = True
        self._save_config()
        return {"success": True, "config": self.config}

    def open_windows_default_apps(self) -> dict:
        try:
            os.startfile("ms-settings:defaultapps")
            return {"success": True}
        except Exception as e:
            return {"success": False, "error": str(e)}

    def open_external_url(self, url: str) -> dict:
        try:
            import webbrowser
            if url and url.startswith(("http://", "https://", "mailto:")):
                webbrowser.open(url)
                return {"success": True}
            return {"success": False}
        except Exception as e:
            return {"success": False, "error": str(e)}

    def get_clipboard_text(self) -> dict:
        """Reads Unicode text directly from the Windows Clipboard via Win32 API."""
        try:
            CF_UNICODETEXT = 13
            user32 = ctypes.windll.user32
            kernel32 = ctypes.windll.kernel32
            user32.OpenClipboard.argtypes = [ctypes.wintypes.HWND]
            user32.OpenClipboard.restype = ctypes.wintypes.BOOL
            user32.GetClipboardData.argtypes = [ctypes.wintypes.UINT]
            user32.GetClipboardData.restype = ctypes.wintypes.HANDLE
            user32.CloseClipboard.argtypes = []
            user32.CloseClipboard.restype = ctypes.wintypes.BOOL
            kernel32.GlobalLock.argtypes = [ctypes.wintypes.HGLOBAL]
            kernel32.GlobalLock.restype = ctypes.c_void_p
            kernel32.GlobalUnlock.argtypes = [ctypes.wintypes.HGLOBAL]
            kernel32.GlobalUnlock.restype = ctypes.wintypes.BOOL

            if not user32.OpenClipboard(None):
                return {"success": False, "text": ""}
            try:
                handle = user32.GetClipboardData(CF_UNICODETEXT)
                if not handle:
                    return {"success": False, "text": ""}
                ptr = kernel32.GlobalLock(handle)
                if not ptr:
                    return {"success": False, "text": ""}
                try:
                    text = ctypes.wstring_at(ptr)
                    return {"success": True, "text": text}
                finally:
                    kernel32.GlobalUnlock(handle)
            finally:
                user32.CloseClipboard()
        except Exception as e:
            return {"success": False, "text": "", "error": str(e)}


def main():
    startup_paths = [arg for arg in sys.argv[1:] if not arg.startswith("--")]
    api = PynotApi(startup_paths=startup_paths)

    ui_path = BASE_DIR / "ui" / "index.html"
    icon_path = BASE_DIR / "assets" / "pynot.ico"

    title = "Pynot"
    if startup_paths:
        first_name = Path(startup_paths[0]).name
        title = f"{first_name} — Pynot"

    window = webview.create_window(
        title=title,
        url=str(ui_path),
        js_api=api,
        width=1360,
        height=880,
        min_size=(900, 600),
        background_color="#1b1c1e",
        text_select=True,
    )
    api.set_window(window)

    start_kwargs = {"debug": False}
    if icon_path.exists():
        start_kwargs["icon"] = str(icon_path)

    try:
        webview.start(**start_kwargs)
    except TypeError:
        webview.start(debug=False)


if __name__ == "__main__":
    main()
