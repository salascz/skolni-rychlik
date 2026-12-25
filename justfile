# Shortcuts; every recipe is a plain command you can also run by hand.

port := "8000"

# List the recipes
default:
    @just --list --unsorted

# Run the game at http://localhost:8000 (Ctrl+C stops it)
serve:
    @echo "Open http://localhost:{{port}}/ (add ?sw to test offline mode)"
    python3 -m http.server {{port}} --bind 127.0.0.1

# Run before every push: marks the release so phones pick up the changes
stamp:
    node tools/stamp.mjs

# Tests (no network)
test:
    node --test test/*.test.mjs
