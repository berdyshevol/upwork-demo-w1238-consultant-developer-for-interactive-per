'use client';
// Browser → provider directly with the visitor's own key. Our server never sees it.
import { generateText, type LanguageModel } from 'ai';
import { createAnthropic, type AnthropicProviderSettings } from '@ai-sdk/anthropic';
import { createOpenAI, type OpenAIProviderSettings } from '@ai-sdk/openai';
import { createGoogleGenerativeAI, type GoogleGenerativeAIProviderSettings } from '@ai-sdk/google';
import type { ByokConfig } from './byok';
import { buildPrompt, parsePlans, type PlanRequest } from './prompt';
import type { Plan } from './state';

export function getModel(cfg: ByokConfig): LanguageModel {
  const base = { apiKey: cfg.apiKey, dangerouslyAllowBrowser: true };
  switch (cfg.provider) {
    case 'anthropic':
      return createAnthropic({ ...base, headers: { 'anthropic-dangerous-direct-browser-access': 'true' } } as AnthropicProviderSettings)(cfg.model);
    case 'openai':
      return createOpenAI(base as OpenAIProviderSettings)(cfg.model);
    case 'google':
      return createGoogleGenerativeAI(base as GoogleGenerativeAIProviderSettings)(cfg.model);
    default:
      throw new Error(`Unknown provider ${cfg.provider}`);
  }
}

/** Deterministic output for tests (`provider: "mock"`): no network. */
function mockText(r: PlanRequest): string {
  return JSON.stringify({
    plans: r.jobs.map((j) => ({
      title: j,
      steps: [`List every recurring charge for "${j}"`, 'Pick the single easiest change', 'Schedule 20 minutes to do it this week', 'Record what you saved'],
      minutes: 20,
      resources: ['Last month\'s bank statement'],
      help: ['A friend to check in with on Sunday'],
    })),
  });
}

export async function generatePlansWithKey(cfg: ByokConfig, r: PlanRequest): Promise<(Plan | null)[]> {
  const text = cfg.provider === 'mock'
    ? mockText(r)
    : (await generateText({ model: getModel(cfg), prompt: buildPrompt(r), maxOutputTokens: 1500 })).text;
  return parsePlans(text, r.jobs.length, 'ai');
}
