import { SettingsForm } from '@/components/SettingsForm';

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">AI Settings · bring your own key</p>
        <h1 className="mt-1 font-serif text-3xl">Live AI for Job Plans</h1>
        <p className="mt-2 max-w-2xl text-stone-700">
          Job Plans can be written by an AI model. With your own key, your browser calls the provider directly — the key is
          stored only in this browser’s localStorage and never reaches our server — and replies arrive in seconds.
        </p>
        <p className="mt-2 max-w-2xl text-sm text-stone-600">
          No key? Generate still works: it queues on the author’s shared key, which is slow (it can take a minute or more).
          If that is unavailable, you get the seeded plans from the book. Everything else in the demo never needs a key.
        </p>
      </div>
      <SettingsForm />
    </div>
  );
}
