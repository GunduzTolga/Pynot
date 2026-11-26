"""Build standalone single-file Pynot.exe using PyInstaller."""
import subprocess
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent


def main():
    cmd = [
        sys.executable,
        "-m",
        "PyInstaller",
        "--noconfirm",
        "--clean",
        "--onefile",
        "--noconsole",
        "--name", "Pynot",
        "--icon", str(BASE_DIR / "assets" / "pynot.ico"),
        "--add-data", f"{BASE_DIR / 'ui'};ui",
        "--add-data", f"{BASE_DIR / 'assets'};assets",
        "--add-data", f"{BASE_DIR / 'docs'};docs",
        str(BASE_DIR / "main.py"),
    ]
    print("Building Pynot.exe...")
    subprocess.run(cmd, cwd=str(BASE_DIR), check=True)
    exe_path = BASE_DIR / "dist" / "Pynot.exe"
    if exe_path.exists():
        size_mb = exe_path.stat().st_size / (1024 * 1024)
        print(f"\nBuild successful: {exe_path} ({size_mb:.1f} MB)")


if __name__ == "__main__":
    main()
