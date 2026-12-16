export type ProviderId = 'anthropic' | 'openai' | 'google';
export interface ByokConfig { provider: ProviderId | 'mock'; apiKey: string; model: string }

export const PROVIDERS: Record<ProviderId, { label: string; models: string[] }> = {
  anthropic: { label: 'Anthropic', models: ['claude-haiku-4-5', 'claude-sonnet-4-6', 'claude-opus-4-7'] },
  openai: { label: 'OpenAI', models: ['gpt-4o-mini', 'gpt-4o', 'o1-mini'] },
  google: { label: 'Google', models: ['gemini-2.0-flash', 'gemini-2.5-pro'] },
};

const KEY = 'byok';

/** The visitor's own key. Lives ONLY in their localStorage — never sent to our server. */
export function loadByok(): ByokConfig | null {
  if (typeof window === 'undefined') return null;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (v && typeof v.apiKey === 'string' && v.apiKey && typeof v.provider === 'string' && typeof v.model === 'string') return v;
  } catch { /* ignore */ }
  return null;
}
export function saveByok(c: ByokConfig) { localStorage.setItem(KEY, JSON.stringify(c)); }
export function clearByok() { localStorage.removeItem(KEY); }
