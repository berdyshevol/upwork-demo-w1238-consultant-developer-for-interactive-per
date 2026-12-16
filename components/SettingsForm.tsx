'use client';
import { useEffect, useState } from 'react';
import { PROVIDERS, clearByok, loadByok, saveByok, type ProviderId } from '@/lib/byok';

export function SettingsForm() {
  const [provider, setProvider] = useState<ProviderId>('anthropic');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState(PROVIDERS.anthropic.models[0]);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const c = loadByok();
    if (c && c.provider in PROVIDERS) {
      setProvider(c.provider as ProviderId); setApiKey(c.apiKey); setModel(c.model);
    }
  }, []);

  const label = `${PROVIDERS[provider].label} API key`;
  return (
    <form className="max-w-lg space-y-4 rounded-xl border border-stone-200 bg-white p-6 shadow-sm"
      onSubmit={(e) => { e.preventDefault(); if (!apiKey.trim()) { setMsg('Paste a key first.'); return; } saveByok({ provider, apiKey: apiKey.trim(), model }); setMsg('Saved in this browser. Job Plans will now use your key.'); }}>
      <div>
        <label htmlFor="provider" className="text-sm font-medium">Provider</label>
        <select id="provider" className="input mt-1" value={provider}
          onChange={(e) => { const p = e.target.value as ProviderId; setProvider(p); setModel(PROVIDERS[p].models[0]); }}>
          {(Object.keys(PROVIDERS) as ProviderId[]).map((p) => <option key={p} value={p}>{PROVIDERS[p].label}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="apikey" className="text-sm font-medium">{label}</label>
        <input id="apikey" className="input mt-1 font-mono" type="password" autoComplete="off" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="Paste your key" />
      </div>
      <div>
        <label htmlFor="model" className="text-sm font-medium">Model</label>
        <select id="model" className="input mt-1" value={model} onChange={(e) => setModel(e.target.value)}>
          {PROVIDERS[provider].models.map((m, i) => <option key={m} value={m}>{m}{i === 0 ? ' (default)' : ''}</option>)}
        </select>
      </div>
      <div className="flex gap-2">
        <button type="submit" className="btn-primary">Save</button>
        <button type="button" className="btn-ghost" onClick={() => { clearByok(); setApiKey(''); setMsg('Key cleared from this browser.'); }}>Clear</button>
      </div>
      {msg && <p role="status" className="text-sm text-trail-700">{msg}</p>}
    </form>
  );
}
