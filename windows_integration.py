import os
import sys
import shutil
import ctypes
import base64
import subprocess
import winreg
from pathlib import Path

IS_FROZEN = getattr(sys, "frozen", False)
BASE_DIR = Path(sys._MEIPASS) if IS_FROZEN else Path(__file__).resolve().parent
MAIN_SCRIPT = BASE_DIR / "main.py"
ICON_PATH = BASE_DIR / "assets" / "pynot.ico"

INSTALL_DIR = Path(os.environ.get("LOCALAPPDATA", os.path.expanduser("~"))) / "Pynot"
INSTALLED_EXE = INSTALL_DIR / "Pynot.exe"

PROG_ID = "Pynot.Document"
APP_NAME = "Pynot - Modern Markdown & Not Uygulaması"

SUPPORTED_EXTENSIONS = [
    ".md", ".markdown", ".mdx", ".mdown", ".mkd",
    ".txt", ".log", ".ini", ".cfg", ".conf", ".env",
    ".csv", ".tsv",
    ".json", ".yaml", ".yml", ".toml", ".xml",
    ".py", ".js", ".ts", ".jsx", ".tsx", ".html", ".htm", ".css", ".scss",
    ".sql", ".sh", ".bat", ".ps1", ".c", ".cpp", ".h", ".cs", ".java", ".go", ".rs"
]


def get_pythonw_executable() -> str:
    """Returns pythonw.exe path so Pynot launches without a console window (source mode)."""
    exe = Path(sys.executable)
    pythonw = exe.with_name("pythonw.exe")
    if pythonw.exists():
        return str(pythonw)
    return str(exe)


def get_target_executable(prefer_installed: bool = True) -> Path | None:
    """Returns the Pynot.exe path when running frozen, or None in source mode."""
    if not IS_FROZEN:
        return None
    if prefer_installed and INSTALLED_EXE.exists():
        return INSTALLED_EXE.resolve()
    return Path(sys.executable).resolve()


def is_running_from_install_dir() -> bool:
    if not IS_FROZEN:
        return False
    try:
        return Path(sys.executable).resolve() == INSTALLED_EXE.resolve()
    except Exception:
        return False


def get_open_command(target_exe: Path | None = None) -> str:
    if IS_FROZEN:
        exe = target_exe or get_target_executable()
        return f'"{exe}" "%1"'
    pythonw = get_pythonw_executable()
    return f'"{pythonw}" "{MAIN_SCRIPT}" "%1"'


def get_icon_location(target_exe: Path | None = None) -> str:
    if IS_FROZEN:
        exe = target_exe or get_target_executable()
        return f'"{exe}",0'
    return f'"{ICON_PATH}",0' if ICON_PATH.exists() else f'"{get_pythonw_executable()}",0'


def notify_shell_assoc_changed():
    """Notifies Windows Explorer that file associations/icons have changed."""
    try:
        SHCNE_ASSOCCHANGED = 0x08000000
        SHCNF_IDLIST = 0x0000
        ctypes.windll.shell32.SHChangeNotify(SHCNE_ASSOCCHANGED, SHCNF_IDLIST, None, None)
    except Exception:
        pass


def install_executable() -> dict:
    """Copies the running Pynot.exe to %LOCALAPPDATA%\\Pynot\\Pynot.exe for permanent installation."""
    if not IS_FROZEN:
        return {
            "success": True,
            "installed_path": str(MAIN_SCRIPT),
            "message": "Kaynak kod modunda çalışıyor, kopyalama gerekmiyor."
        }
    try:
        current_exe = Path(sys.executable).resolve()
        INSTALL_DIR.mkdir(parents=True, exist_ok=True)
        dest_exe = INSTALLED_EXE.resolve()
        if current_exe != dest_exe:
            shutil.copy2(current_exe, dest_exe)
        return {
            "success": True,
            "installed_path": str(dest_exe),
            "message": f"Pynot kalıcı olarak kuruldu: {dest_exe}"
        }
    except Exception as e:
        return {
            "success": False,
            "installed_path": str(Path(sys.executable).resolve()),
            "message": f"Kalıcı kopyalama başarısız: {e}"
        }


def check_integration_status() -> dict:
    """Checks current Windows Registry integration, shortcut, and install status for Pynot."""
    progid_registered = False
    context_menu_registered = False
    md_associated = False

    match_token = "pynot.exe" if IS_FROZEN else str(MAIN_SCRIPT).lower()

    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, rf"Software\Classes\{PROG_ID}\shell\open\command") as key:
            val, _ = winreg.QueryValueEx(key, "")
            if match_token in val.lower():
                progid_registered = True
    except Exception:
        pass

    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Classes\*\shell\Pynot\command") as key:
            val, _ = winreg.QueryValueEx(key, "")
            if match_token in val.lower():
                context_menu_registered = True
    except Exception:
        pass

    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Classes\.md\OpenWithProgids") as key:
            winreg.QueryValueEx(key, PROG_ID)
            md_associated = True
    except Exception:
        pass

    desktop_dir = Path(os.path.expanduser("~")) / "Desktop"
    start_menu_dir = Path(os.environ.get("APPDATA", os.path.expanduser("~"))) / "Microsoft" / "Windows" / "Start Menu" / "Programs"
    desktop_shortcut_exists = (desktop_dir / "Pynot.lnk").exists() or (desktop_dir / "Pynot Uygulaması.lnk").exists()
    start_menu_shortcut_exists = (start_menu_dir / "Pynot.lnk").exists()

    return {
        "progid_registered": progid_registered,
        "context_menu_registered": context_menu_registered,
        "md_associated": md_associated,
        "shortcut_exists": desktop_shortcut_exists,
        "start_menu_exists": start_menu_shortcut_exists,
        "is_frozen": IS_FROZEN,
        "is_installed": INSTALLED_EXE.exists() if IS_FROZEN else False,
        "running_from_install_dir": is_running_from_install_dir(),
        "install_dir": str(INSTALL_DIR),
        "fully_enabled": progid_registered and context_menu_registered and md_associated,
    }


def enable_windows_integration(target_exe: Path | None = None) -> dict:
    """
    Registers Pynot in HKEY_CURRENT_USER\\Software\\Classes:
    1. Pynot.Document ProgID with icon and command
    2. 'Pynot ile Aç' right-click context menu on all files (*)
    3. OpenWithProgids for .md and all supported text/code/table extensions
    4. Default association for .md/.markdown when no conflicting lock exists
    """
    cmd = get_open_command(target_exe)
    icon_str = get_icon_location(target_exe)

    try:
        # 1. Register ProgID: HKCU\Software\Classes\Pynot.Document
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"Software\Classes\{PROG_ID}") as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, APP_NAME)
            winreg.SetValueEx(key, "FriendlyTypeName", 0, winreg.REG_SZ, APP_NAME)

        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"Software\Classes\{PROG_ID}\DefaultIcon") as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, icon_str)

        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"Software\Classes\{PROG_ID}\Application") as key:
            winreg.SetValueEx(key, "ApplicationName", 0, winreg.REG_SZ, "Pynot")
            winreg.SetValueEx(key, "ApplicationDescription", 0, winreg.REG_SZ, APP_NAME)
            winreg.SetValueEx(key, "ApplicationIcon", 0, winreg.REG_SZ, icon_str)

        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"Software\Classes\{PROG_ID}\shell\open") as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, "Pynot ile Aç")
            winreg.SetValueEx(key, "Icon", 0, winreg.REG_SZ, icon_str)

        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"Software\Classes\{PROG_ID}\shell\open\command") as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, cmd)

        # 2. Register Right-Click Context Menu on ALL files: HKCU\Software\Classes\*\shell\Pynot
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, r"Software\Classes\*\shell\Pynot") as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, "Pynot ile Aç")
            winreg.SetValueEx(key, "Icon", 0, winreg.REG_SZ, icon_str)

        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, r"Software\Classes\*\shell\Pynot\command") as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, cmd)

        # 3. Register OpenWithProgids for all supported extensions + set default on .md/.markdown
        for ext in SUPPORTED_EXTENSIONS:
            with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"Software\Classes\{ext}\OpenWithProgids") as key:
                winreg.SetValueEx(key, PROG_ID, 0, winreg.REG_NONE, b"")

            if ext in (".md", ".markdown", ".mdx", ".mdown", ".mkd"):
                with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"Software\Classes\{ext}") as key:
                    winreg.SetValueEx(key, "", 0, winreg.REG_SZ, PROG_ID)

        # 4. Register in RegisteredApplications
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, r"Software\Pynot\Capabilities") as key:
            winreg.SetValueEx(key, "ApplicationName", 0, winreg.REG_SZ, "Pynot")
            winreg.SetValueEx(key, "ApplicationDescription", 0, winreg.REG_SZ, APP_NAME)

        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, r"Software\Pynot\Capabilities\FileAssociations") as key:
            for ext in SUPPORTED_EXTENSIONS:
                winreg.SetValueEx(key, ext, 0, winreg.REG_SZ, PROG_ID)

        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, r"Software\RegisteredApplications") as key:
            winreg.SetValueEx(key, "Pynot", 0, winreg.REG_SZ, r"Software\Pynot\Capabilities")

        notify_shell_assoc_changed()
        return {
            "success": True,
            "message": "Windows 'Birlikte Aç' ve sağ tık 'Pynot ile Aç' entegrasyonu başarıyla etkinleştirildi!",
            "status": check_integration_status()
        }
    except Exception as e:
        return {
            "success": False,
            "message": f"Windows entegrasyonu sırasında hata oluştu: {e}",
            "status": check_integration_status()
        }


def disable_windows_integration() -> dict:
    """Removes Pynot registry entries from HKEY_CURRENT_USER."""
    def delete_key_tree(root, subkey):
        try:
            with winreg.OpenKey(root, subkey, 0, winreg.KEY_ALL_ACCESS) as key:
                while True:
                    try:
                        child = winreg.EnumKey(key, 0)
                        delete_key_tree(root, f"{subkey}\\{child}")
                    except OSError:
                        break
            winreg.DeleteKey(root, subkey)
        except Exception:
            pass

    try:
        delete_key_tree(winreg.HKEY_CURRENT_USER, rf"Software\Classes\{PROG_ID}")
        delete_key_tree(winreg.HKEY_CURRENT_USER, r"Software\Classes\*\shell\Pynot")
        delete_key_tree(winreg.HKEY_CURRENT_USER, r"Software\Pynot")
        for ext in SUPPORTED_EXTENSIONS:
            try:
                with winreg.OpenKey(winreg.HKEY_CURRENT_USER, rf"Software\Classes\{ext}\OpenWithProgids", 0, winreg.KEY_SET_VALUE) as key:
                    winreg.DeleteValue(key, PROG_ID)
            except Exception:
                pass
        notify_shell_assoc_changed()
        return {
            "success": True,
            "message": "Windows entegrasyonu kaldırıldı.",
            "status": check_integration_status()
        }
    except Exception as e:
        return {
            "success": False,
            "message": f"Hata: {e}",
            "status": check_integration_status()
        }


def create_shortcuts(desktop: bool = True, start_menu: bool = False, target_exe: Path | None = None) -> dict:
    """Creates Desktop and/or Start Menu shortcuts pointing to Pynot.exe (or main.py in source mode)."""
    try:
        shortcut_paths = []
        if desktop:
            desktop_dir = Path(os.path.expanduser("~")) / "Desktop"
            shortcut_paths.append(desktop_dir / "Pynot.lnk")
        if start_menu:
            start_menu_dir = Path(os.environ.get("APPDATA", os.path.expanduser("~"))) / "Microsoft" / "Windows" / "Start Menu" / "Programs"
            start_menu_dir.mkdir(parents=True, exist_ok=True)
            shortcut_paths.append(start_menu_dir / "Pynot.lnk")

        if not shortcut_paths:
            return {"success": True, "message": "Kısayol seçilmedi.", "status": check_integration_status()}

        if IS_FROZEN:
            exe = target_exe or get_target_executable()
            target_path = str(exe)
            arguments = ""
            working_dir = str(exe.parent)
            icon_loc = f"{exe},0"
        else:
            target_path = get_pythonw_executable()
            arguments = f'"{MAIN_SCRIPT}"'
            working_dir = str(BASE_DIR)
            icon_loc = f"{ICON_PATH},0"

        lines = ['$ws = New-Object -ComObject WScript.Shell']
        for sp in shortcut_paths:
            lines.append(
                f'try {{ '
                f'$s = $ws.CreateShortcut("{sp}"); '
                f'$s.TargetPath = "{target_path}"; '
                f'$s.Arguments = \'{arguments}\'; '
                f'$s.WorkingDirectory = "{working_dir}"; '
                f'$s.IconLocation = "{icon_loc}"; '
                f'$s.Description = "{APP_NAME}"; '
                f'$s.Save() '
                f'}} catch {{}}'
            )
        ps_script = "; ".join(lines)
        encoded_cmd = base64.b64encode(ps_script.encode("utf-16le")).decode("ascii")
        subprocess.run(
            ["powershell", "-NoProfile", "-EncodedCommand", encoded_cmd],
            check=True,
            capture_output=True,
            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
        )
        notify_shell_assoc_changed()
        return {
            "success": True,
            "message": "Kısayollar başarıyla oluşturuldu!",
            "status": check_integration_status()
        }
    except Exception as e:
        return {
            "success": False,
            "message": f"Kısayol oluşturulamadı: {e}",
            "status": check_integration_status()
        }


def create_desktop_shortcut() -> dict:
    """Creates Pynot shortcut on the user's Desktop."""
    return create_shortcuts(desktop=True, start_menu=False)


def run_setup_wizard(options: dict) -> dict:
    """Runs selected installation steps from the first-run setup wizard."""
    errors = []
    done_steps = []
    target_exe = None

    if IS_FROZEN and options.get("install_local"):
        res = install_executable()
        if res.get("success"):
            target_exe = Path(res["installed_path"])
            done_steps.append("Kalıcı kurulum tamamlandı")
        else:
            errors.append(res.get("message", "Kurulum hatası"))

    if options.get("enable_integration"):
        res = enable_windows_integration(target_exe=target_exe)
        if res.get("success"):
            done_steps.append("Windows sağ tık ve .md entegrasyonu eklendi")
        else:
            errors.append(res.get("message", "Entegrasyon hatası"))

    want_desktop = bool(options.get("create_desktop_shortcut"))
    want_start = bool(options.get("create_start_menu"))
    if want_desktop or want_start:
        res = create_shortcuts(desktop=want_desktop, start_menu=want_start, target_exe=target_exe)
        if res.get("success"):
            done_steps.append("Kısayollar oluşturuldu")
        else:
            errors.append(res.get("message", "Kısayol hatası"))

    if errors:
        return {
            "success": False,
            "message": " | ".join(errors),
            "steps": done_steps,
            "status": check_integration_status(),
        }

    summary = ", ".join(done_steps) if done_steps else "Ayarlar kaydedildi"
    return {
        "success": True,
        "message": f"Kurulum tamamlandı: {summary}.",
        "steps": done_steps,
        "status": check_integration_status(),
    }


if __name__ == "__main__":
    res = enable_windows_integration()
    print(res["message"])
