#!/usr/bin/env python3
"""Wire the Free AI Hub page into the LiteLLM dashboard nav (LiteLLM v1.106.12 layout)."""
import pathlib, sys

ui = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "ui/litellm-dashboard")

def edit(rel, anchor, insert, after=True):
    p = ui / rel
    s = p.read_text()
    if insert.strip() in s:
        print("already patched:", rel); return
    if anchor not in s:
        sys.exit(f"anchor not found in {rel}: {anchor!r}")
    s = s.replace(anchor, anchor + insert if after else insert + anchor, 1)
    p.write_text(s)
    print("patched:", rel)

edit("src/components/leftnav.tsx",
     '{ key: "home", page: "home", label: "Home", icon: <House {...ICON} /> },',
     '\n      { key: "free-ai-hub", page: "free-ai-hub", route: "free-ai-hub", label: "Free AI Hub", icon: <Network {...ICON} /> },')
edit("src/components/page_metadata.ts",
     '  home: "Usage at a glance, recent launches and blog updates",',
     '\n  "free-ai-hub": "Free AI Hub: free-auto models, live globe and test chat",')
edit("src/app/(dashboard)/legacyPageRoutes.ts",
     '    home: "home",',
     '\n    "free-ai-hub": "free-ai-hub",')
