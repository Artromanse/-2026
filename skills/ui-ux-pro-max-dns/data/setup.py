#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
UI/UX Pro Max DNS - Data Setup Script
Downloads all required CSV data files from the GitHub repository.

Run once before using the --design-system and domain search features (from repo root):
  python skills/ui-ux-pro-max-dns/data/setup.py
"""

import urllib.request
import os
import sys
from pathlib import Path

BASE_URL = "https://raw.githubusercontent.com/nextlevelbuilder/ui-ux-pro-max-skill/main/.claude/skills/ui-ux-pro-max/data"
DATA_DIR = Path(__file__).parent

FILES = [
    "styles.csv",
    "colors.csv",
    "charts.csv",
    "landing.csv",
    "products.csv",
    "ux-guidelines.csv",
    "typography.csv",
    "icons.csv",
    "react-performance.csv",
    "app-interface.csv",
    "google-fonts.csv",
    "ui-reasoning.csv",
]

STACK_FILES = [
    "stacks/react.csv",
    "stacks/nextjs.csv",
    "stacks/vue.csv",
    "stacks/svelte.csv",
    "stacks/astro.csv",
    "stacks/swiftui.csv",
    "stacks/react-native.csv",
    "stacks/flutter.csv",
    "stacks/nuxtjs.csv",
    "stacks/nuxt-ui.csv",
    "stacks/html-tailwind.csv",
    "stacks/shadcn.csv",
    "stacks/jetpack-compose.csv",
    "stacks/threejs.csv",
    "stacks/angular.csv",
    "stacks/laravel.csv",
]

def download_file(url: str, dest: Path, name: str) -> bool:
    """Download a single file with progress indicator."""
    try:
        dest.parent.mkdir(parents=True, exist_ok=True)
        print(f"  Downloading {name}...", end=" ", flush=True)
        urllib.request.urlretrieve(url, dest)
        size_kb = dest.stat().st_size / 1024
        print(f"OK ({size_kb:.0f} KB)")
        return True
    except Exception as e:
        print(f"FAILED: {e}")
        return False

def main():
    print("=" * 60)
    print("UI/UX Pro Max DNS — Data Setup")
    print("=" * 60)
    print(f"Target directory: {DATA_DIR}")
    print()

    success = 0
    failed = 0
    skipped = 0

    all_files = FILES + STACK_FILES

    for filename in all_files:
        dest = DATA_DIR / filename
        if dest.exists():
            print(f"  Skipping {filename} (already exists)")
            skipped += 1
            continue

        url = f"{BASE_URL}/{filename}"
        if download_file(url, dest, filename):
            success += 1
        else:
            failed += 1

    print()
    print("=" * 60)
    print(f"Done: {success} downloaded, {skipped} skipped, {failed} failed")

    if failed > 0:
        print(f"\nWarning: {failed} files failed to download.")
        print("Check your internet connection and try again.")
        sys.exit(1)
    else:
        print("\nAll data files ready. You can now use --design-system and domain searches.")
        print()
        print("Test:")
        print('  python skills/ui-ux-pro-max-dns/scripts/search.py "SaaS dashboard" --design-system -p "My App"')

if __name__ == "__main__":
    main()
