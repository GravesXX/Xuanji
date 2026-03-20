import { text } from './helpers.js';
import {
  computeBazi, computeZiwei, computeFengShui,
  computeYijing, computeFullReading, loadKnowledgeBase,
} from '../engine/bridge.js';
import type { PluginAPI } from '../types.js';

export function registerAllTools(api: PluginAPI): void {

  // ── Bazi Tools ──────────────────────────────────────────────────────────

  api.registerTool({
    name: 'xuanji_bazi',
    description: 'Generate a complete Bazi (八字 / Four Pillars of Destiny) chart from birth data. Returns the full chart with Day Master, Ten Gods, strength analysis, useful god, branch interactions, symbolic stars, and major luck cycles.',
    parameters: {
      year: { type: 'number', description: 'Birth year (Gregorian)', required: true },
      month: { type: 'number', description: 'Birth month (1-12)', required: true },
      day: { type: 'number', description: 'Birth day (1-31)', required: true },
      hour: { type: 'number', description: 'Birth hour (0-23)', required: true },
      gender: { type: 'string', description: 'Gender: "male" or "female"', required: false },
      longitude: { type: 'number', description: 'Birth location longitude for True Solar Time adjustment', required: false },
    },
    execute: async (_id, params) => {
      try {
        const result = computeBazi({
          year: params.year as number,
          month: params.month as number,
          day: params.day as number,
          hour: params.hour as number,
          gender: (params.gender as string) ?? 'male',
          longitude: params.longitude as number | undefined,
        });
        return text({ content: result });
      } catch (err: any) {
        return text({ content: '', error: err.message });
      }
    },
  });

  // ── Zi Wei Dou Shu Tools ────────────────────────────────────────────────

  api.registerTool({
    name: 'xuanji_ziwei',
    description: 'Generate a Zi Wei Dou Shu (紫微斗数 / Purple Star Astrology) chart. Returns 12 palaces with star placements, brightness levels, Four Transformations, and Da Xian periods. Requires LUNAR date.',
    parameters: {
      year_stem: { type: 'number', description: 'Year Heavenly Stem index (0-9: 甲=0 through 癸=9)', required: true },
      year_branch: { type: 'number', description: 'Year Earthly Branch index (0-11: 子=0 through 亥=11)', required: true },
      lunar_month: { type: 'number', description: 'Lunar month (1-12)', required: true },
      lunar_day: { type: 'number', description: 'Lunar day (1-30)', required: true },
      hour_branch: { type: 'number', description: 'Birth hour branch index (0-11: 子=0 through 亥=11)', required: true },
      gender: { type: 'string', description: 'Gender: "male" or "female"', required: false },
    },
    execute: async (_id, params) => {
      try {
        const result = computeZiwei({
          year_stem: params.year_stem as number,
          year_branch: params.year_branch as number,
          lunar_month: params.lunar_month as number,
          lunar_day: params.lunar_day as number,
          hour_branch: params.hour_branch as number,
          gender: (params.gender as string) ?? 'male',
        });
        return text({ content: result });
      } catch (err: any) {
        return text({ content: '', error: err.message });
      }
    },
  });

  // ── Feng Shui Tools ─────────────────────────────────────────────────────

  api.registerTool({
    name: 'xuanji_fengshui',
    description: 'Calculate personal Kua number (命卦) and optionally generate a Flying Star (玄空飞星) chart for a building. Returns East/West group, favorable/unfavorable directions, and building analysis.',
    parameters: {
      birth_year: { type: 'number', description: 'Birth year for Kua calculation', required: true },
      gender: { type: 'string', description: 'Gender: "male" or "female"', required: true },
      facing_degrees: { type: 'number', description: 'Building facing direction in compass degrees (0-360). If provided, generates Flying Star chart.', required: false },
      period: { type: 'number', description: 'Feng Shui period (1-9, default 9 for current 2024-2043)', required: false },
    },
    execute: async (_id, params) => {
      try {
        const result = computeFengShui({
          birth_year: params.birth_year as number,
          gender: params.gender as string,
          facing_degrees: params.facing_degrees as number | undefined,
          period: params.period as number | undefined,
        });
        return text({ content: result });
      } catch (err: any) {
        return text({ content: '', error: err.message });
      }
    },
  });

  // ── Yi Jing Divination Tools ─────────────────────────────────────────────

  api.registerTool({
    name: 'xuanji_yijing',
    description: 'Perform Yi Jing (易经) divination. Supports three methods: "coins" (铜钱法 random coin toss), "time" (梅花易数 time-based), or "numbers" (数字起卦 number-based). Returns hexagram, changing lines, and interpretation guidance.',
    parameters: {
      method: { type: 'string', description: 'Divination method: "coins", "time", or "numbers"', required: true, enum: ['coins', 'time', 'numbers'] },
      num1: { type: 'number', description: 'First number (for "numbers" method only)', required: false },
      num2: { type: 'number', description: 'Second number (for "numbers" method only)', required: false },
    },
    execute: async (_id, params) => {
      try {
        const result = computeYijing({
          method: params.method as 'coins' | 'time' | 'numbers',
          num1: params.num1 as number | undefined,
          num2: params.num2 as number | undefined,
        });
        return text({ content: result });
      } catch (err: any) {
        return text({ content: '', error: err.message });
      }
    },
  });

  // ── Full Reading Tool ────────────────────────────────────────────────────

  api.registerTool({
    name: 'xuanji_full_reading',
    description: 'Generate a comprehensive fortune reading combining Bazi (八字), Zi Wei Dou Shu (紫微斗数), and personal Kua (命卦). This is the most complete analysis tool.',
    parameters: {
      year: { type: 'number', description: 'Birth year (Gregorian)', required: true },
      month: { type: 'number', description: 'Birth month (1-12)', required: true },
      day: { type: 'number', description: 'Birth day (1-31)', required: true },
      hour: { type: 'number', description: 'Birth hour (0-23)', required: true },
      gender: { type: 'string', description: 'Gender: "male" or "female"', required: false },
    },
    execute: async (_id, params) => {
      try {
        const result = computeFullReading({
          year: params.year as number,
          month: params.month as number,
          day: params.day as number,
          hour: params.hour as number,
          gender: (params.gender as string) ?? 'male',
        });
        return text({ content: result });
      } catch (err: any) {
        return text({ content: '', error: err.message });
      }
    },
  });

  // ── Knowledge Base Tool ──────────────────────────────────────────────────

  api.registerTool({
    name: 'xuanji_knowledge',
    description: 'Load reference knowledge from the Chinese metaphysics knowledge base. Use this to get detailed interpretation guidance for a specific system.',
    parameters: {
      system: {
        type: 'string',
        description: 'Which knowledge base to load',
        required: true,
        enum: ['foundations', 'bazi', 'ziwei', 'fengshui', 'yijing', 'face_palm', 'name_zodiac'],
      },
    },
    execute: async (_id, params) => {
      try {
        const content = loadKnowledgeBase(params.system as string);
        if (!content) {
          return text({ content: '', error: `Knowledge base "${params.system}" not found` });
        }
        // Truncate to avoid overwhelming context
        const truncated = content.length > 12000 ? content.slice(0, 12000) + '\n\n... [truncated]' : content;
        return text({ content: truncated });
      } catch (err: any) {
        return text({ content: '', error: err.message });
      }
    },
  });
}
