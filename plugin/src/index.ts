import type { PluginAPI } from './types.js';
import { registerAllTools } from './tools/register.js';

export const id = 'xuanji';
export const name = '玄机先生 - Chinese Fortune Master';

export function register(api: PluginAPI) {
  registerAllTools(api);
  console.log('[玄机先生] Plugin loaded successfully');
}
