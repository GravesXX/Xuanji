#!/bin/bash
set -e

XUANJI_DIR="$(cd "$(dirname "$0")" && pwd)"
OPENCLAW_WORKSPACE="${HOME}/.openclaw/workspace"
OPENCLAW_EXTENSIONS="${HOME}/.openclaw/extensions"
XUANJI_DATA="${HOME}/.xuanji"
ENGINE_DIR="${HOME}/suanming-agent"
KB_DIR="${HOME}/suanming-kb"

echo "=== 玄机先生 (Xuanji) Installer ==="

# Check OpenClaw is installed
if ! command -v openclaw &> /dev/null; then
  echo "Error: OpenClaw is not installed. Run: curl -fsSL https://get.openclaw.ai | bash"
  exit 1
fi

# Check Python engine exists
if [ ! -d "$ENGINE_DIR/suanming" ]; then
  echo "Error: Python computation engine not found at $ENGINE_DIR/suanming"
  echo "The Suanming engine must be installed first."
  exit 1
fi

# Check knowledge base exists
if [ ! -d "$KB_DIR" ]; then
  echo "Error: Knowledge base not found at $KB_DIR"
  exit 1
fi

# Verify Python engine works
echo "Verifying Python engine..."
python3 -c "
import sys; sys.path.insert(0, '$ENGINE_DIR')
from suanming.bazi import generate_bazi_chart
chart = generate_bazi_chart(1990, 6, 28, 14)
print(f'  Engine OK: Day Master = {chart.day_master_cn}')
" || { echo "Error: Python engine verification failed"; exit 1; }

# Create data directory
mkdir -p "$XUANJI_DATA"
echo "Created data directory: $XUANJI_DATA"

# Install plugin
mkdir -p "$OPENCLAW_EXTENSIONS/xuanji"
cd "$XUANJI_DIR/plugin"
npm install
cp -r src/ "$OPENCLAW_EXTENSIONS/xuanji/src/"
cp package.json "$OPENCLAW_EXTENSIONS/xuanji/"
cp tsconfig.json "$OPENCLAW_EXTENSIONS/xuanji/"
cp -r node_modules/ "$OPENCLAW_EXTENSIONS/xuanji/node_modules/" 2>/dev/null || true
echo "Installed plugin to: $OPENCLAW_EXTENSIONS/xuanji"

# Copy workspace files (backup existing first)
mkdir -p "$OPENCLAW_WORKSPACE"
for file in SOUL.md AGENTS.md IDENTITY.md USER.md; do
  if [ -f "$OPENCLAW_WORKSPACE/$file" ]; then
    cp "$OPENCLAW_WORKSPACE/$file" "$OPENCLAW_WORKSPACE/${file}.backup"
    echo "Backed up existing $file"
  fi
  cp "$XUANJI_DIR/workspace/$file" "$OPENCLAW_WORKSPACE/$file"
done
echo "Installed workspace files"

echo ""
echo "=== 玄机先生 installed successfully ==="
echo ""
echo "Data: $XUANJI_DATA"
echo "Engine: $ENGINE_DIR"
echo "Knowledge Base: $KB_DIR"
echo ""
echo "Add to ~/.openclaw/openclaw.json:"
echo '  "plugins": {'
echo '    "allow": [..., "xuanji"],'
echo '    "load": {'
echo '      "paths": [..., "'$HOME'/Desktop/Xuanji/plugin/src/index.ts"]'
echo '    },'
echo '    "entries": {'
echo '      "xuanji": { "enabled": true }'
echo '    }'
echo '  }'
echo ""
echo "Then start with: openclaw"
