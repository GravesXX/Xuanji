# 玄机先生 (Master Xuanji)

Chinese fortune-telling master for [OpenClaw](https://github.com/openclaw/openclaw).

## What It Does

玄机先生 is an AI agent that performs accurate Chinese fortune-telling based on traditional metaphysical systems:

- **八字 (Bazi)** — Four Pillars of Destiny: personality, career, relationships, timing
- **紫微斗数 (Zi Wei Dou Shu)** — Purple Star Astrology: 12 palaces, 100+ stars, life periods
- **风水 (Feng Shui)** — Flying Star charts, Eight Mansions, Kua numbers
- **易经 (Yi Jing)** — I Ching divination: coin method, Plum Blossom numerology

## Architecture

```
Xuanji (OpenClaw Plugin)
├── TypeScript tools (registered with OpenClaw)
│   └── xuanji_bazi, xuanji_ziwei, xuanji_fengshui, xuanji_yijing, ...
├── Python-TS bridge (calls computation engine via child_process)
├── Python computation engine (~/suanming-agent/)
│   └── Deterministic chart calculations (no LLM needed)
└── Knowledge base (~/suanming-kb/)
    └── 7 reference files for interpretation context
```

**Key design:** Chart computation is deterministic Python code — the LLM interprets charts, not calculates them. This ensures mathematical accuracy.

## Installation

```bash
cd ~/Desktop/Xuanji
bash install.sh
```

Then add to `~/.openclaw/openclaw.json`:
```json
{
  "plugins": {
    "allow": ["hermes", "sophon", "athena", "artemis", "absolute", "xuanji"],
    "load": {
      "paths": ["~/Desktop/Xuanji/plugin/src/index.ts"]
    },
    "entries": {
      "xuanji": { "enabled": true }
    }
  }
}
```

## Tools

| Tool | Description |
|------|-------------|
| `xuanji_bazi` | Bazi chart from birth date/time |
| `xuanji_ziwei` | Zi Wei Dou Shu chart (requires lunar date) |
| `xuanji_fengshui` | Kua number + optional Flying Star chart |
| `xuanji_yijing` | Yi Jing divination (coins/time/numbers) |
| `xuanji_full_reading` | Combined Bazi + ZWDS + Kua reading |
| `xuanji_knowledge` | Load knowledge base for interpretation |

## Dependencies

- [OpenClaw](https://github.com/openclaw/openclaw) (host framework)
- Python 3.9+ (computation engine)
- Node.js 18+ (plugin runtime)
