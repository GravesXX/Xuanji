/**
 * Bridge between TypeScript (OpenClaw) and the Python computation engine.
 *
 * Calls Python scripts via child_process and returns parsed JSON results.
 * The Python engine at ~/suanming-agent/suanming/ handles all deterministic
 * chart calculations (Bazi, ZWDS, Feng Shui, Yi Jing).
 */
import { execFileSync } from 'child_process';
import path from 'path';
import os from 'os';
import fs from 'fs';

const ENGINE_DIR = path.join(os.homedir(), 'suanming-agent');
const KB_DIR = path.join(os.homedir(), 'suanming-kb');

export interface BaziInput {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute?: number;
  gender?: string;
  longitude?: number;
}

export interface ZiweiInput {
  year_stem: number;
  year_branch: number;
  lunar_month: number;
  lunar_day: number;
  hour_branch: number;
  gender?: string;
}

export interface FengShuiInput {
  birth_year: number;
  gender: string;
  facing_degrees?: number;
  period?: number;
}

export interface YijingInput {
  method: 'coins' | 'time' | 'numbers';
  year_branch?: number;
  lunar_month?: number;
  lunar_day?: number;
  hour_branch?: number;
  num1?: number;
  num2?: number;
}

function runPython(script: string): string {
  try {
    const result = execFileSync('python3', ['-c', script], {
      cwd: ENGINE_DIR,
      encoding: 'utf-8',
      timeout: 30000,
      env: { ...process.env, PYTHONPATH: ENGINE_DIR },
    });
    return result.trim();
  } catch (err: any) {
    throw new Error(`Python engine error: ${err.stderr || err.message}`);
  }
}

export function computeBazi(input: BaziInput): string {
  const script = `
import json, sys
sys.path.insert(0, '${ENGINE_DIR}')
from suanming.bazi import generate_bazi_chart
from suanming.calendar.constants import ELEMENT_NAMES_CN, STEMS_CN, BRANCHES_CN

chart = generate_bazi_chart(
    ${input.year}, ${input.month}, ${input.day}, ${input.hour},
    ${input.minute ?? 0}, gender="${input.gender ?? 'male'}",
    ${input.longitude != null ? `longitude=${input.longitude}` : 'longitude=None'}
)
print(str(chart))
`;
  return runPython(script);
}

export function computeZiwei(input: ZiweiInput): string {
  const script = `
import json, sys
sys.path.insert(0, '${ENGINE_DIR}')
from suanming.ziwei import generate_ziwei_chart

chart = generate_ziwei_chart(
    year_stem=${input.year_stem}, year_branch=${input.year_branch},
    lunar_month=${input.lunar_month}, lunar_day=${input.lunar_day},
    hour_branch=${input.hour_branch}, gender="${input.gender ?? 'male'}"
)
print(str(chart))
`;
  return runPython(script);
}

export function computeFengShui(input: FengShuiInput): string {
  const parts: string[] = [];
  const script = `
import json, sys
sys.path.insert(0, '${ENGINE_DIR}')
from suanming.fengshui import calculate_kua${input.facing_degrees != null ? ', generate_flying_star_chart' : ''}

kua = calculate_kua(${input.birth_year}, "${input.gender}")
print(f"=== Personal Kua (命卦) ===")
print(f"Kua Number: {kua.kua}")
print(f"Group: {kua.group_cn} ({kua.group})")
print(f"Best Direction (生气): {kua.best_direction}")
print(f"Health Direction (天医): {kua.health_direction}")
print(f"Romance Direction (延年): {kua.romance_direction}")
print(f"Stability Direction (伏位): {kua.stability_direction}")
print(f"Worst Direction (绝命): {kua.worst_direction}")
print(f"Favorable: {', '.join(kua.favorable)}")
print(f"Unfavorable: {', '.join(kua.unfavorable)}")
${input.facing_degrees != null ? `
fs = generate_flying_star_chart(facing_degrees=${input.facing_degrees}, period=${input.period ?? 9})
print()
print(str(fs))
` : ''}
`;
  return runPython(script);
}

export function computeYijing(input: YijingInput): string {
  let method_call: string;
  if (input.method === 'coins') {
    method_call = `
from suanming.yijing import cast_coins
result = cast_coins()
`;
  } else if (input.method === 'time') {
    method_call = `
from suanming.yijing import cast_time_hexagram
result = cast_time_hexagram(
    year_branch=${input.year_branch ?? 1},
    lunar_month=${input.lunar_month ?? 1},
    lunar_day=${input.lunar_day ?? 1},
    hour_branch=${input.hour_branch ?? 1}
)
`;
  } else {
    method_call = `
from suanming.yijing.divination import cast_number_hexagram
result = cast_number_hexagram(${input.num1 ?? 1}, ${input.num2 ?? 1})
`;
  }

  const script = `
import sys
sys.path.insert(0, '${ENGINE_DIR}')
${method_call}
print(str(result))
`;
  return runPython(script);
}

export function computeFullReading(input: BaziInput): string {
  const script = `
import sys
sys.path.insert(0, '${ENGINE_DIR}')
from suanming.bazi import generate_bazi_chart
from suanming.ziwei import generate_ziwei_chart
from suanming.fengshui import calculate_kua

# Bazi
chart = generate_bazi_chart(
    ${input.year}, ${input.month}, ${input.day}, ${input.hour},
    ${input.minute ?? 0}, gender="${input.gender ?? 'male'}",
    ${input.longitude != null ? `longitude=${input.longitude}` : 'longitude=None'}
)
print("=== 八字命盘 (BAZI CHART) ===")
print(str(chart))

# Zi Wei Dou Shu
yr_stem = chart.pillars.year.stem
yr_branch = chart.pillars.year.branch
hour = ${input.hour}
hour_branch = 0 if hour in (23, 0) else ((hour + 1) // 2) % 12
zw = generate_ziwei_chart(yr_stem, yr_branch, ${input.month}, ${input.day}, hour_branch, "${input.gender ?? 'male'}")
print()
print("=== 紫微斗数命盘 (ZWDS CHART) ===")
print(str(zw))

# Kua
kua = calculate_kua(${input.year}, "${input.gender ?? 'male'}")
print()
print(f"=== 命卦 (KUA) === Kua {kua.kua} ({kua.group_cn}), Best: {kua.best_direction}, Worst: {kua.worst_direction}")
`;
  return runPython(script);
}

export function loadKnowledgeBase(system: string): string {
  const fileMap: Record<string, string> = {
    foundations: '01_foundations.md',
    bazi: '02_bazi.md',
    ziwei: '03_ziwei_doushu.md',
    fengshui: '04_fengshui.md',
    yijing: '05_yijing_divination.md',
    face_palm: '06_face_palm_reading.md',
    name_zodiac: '07_name_zodiac_history.md',
  };

  const filename = fileMap[system];
  if (!filename) return '';

  const filepath = path.join(KB_DIR, filename);
  try {
    return fs.readFileSync(filepath, 'utf-8');
  } catch {
    return '';
  }
}
