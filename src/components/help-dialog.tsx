'use client';

import { useEffect, useRef } from 'react';

import { Button } from '@/components/button';
import { useLocale } from '@/hooks/use-locale';

const SEEN_KEY = 'forever-farm:help-seen';

const columns = [
  'skill',
  'farmValue',
  'price',
  'min',
  'soldPerDay',
  'listed',
  'vsWeek',
] as const;

function wasSeen() {
  try {
    return localStorage.getItem(SEEN_KEY) !== null;
  } catch {
    return true; // Without storage it would open on every visit.
  }
}

function markSeen() {
  try {
    localStorage.setItem(SEEN_KEY, '1');
  } catch {
    // Nothing to remember it with.
  }
}

function openDialog(dialog: HTMLDialogElement | null) {
  if (!dialog || dialog.open) return;
  dialog.showModal();
  // Otherwise the button at the end gets focus, and phones scroll down to it.
  dialog.focus();
  dialog.scrollTop = 0;
}

export function HelpDialog() {
  const { t } = useLocale();
  const { help } = t;
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!wasSeen()) openDialog(dialogRef.current);
  }, []);

  const meanings = [
    ...columns.map(key => [t.columns[key], help.columns[key]]),
    [help.vendorTitle, help.vendor],
  ];

  return (
    <>
      <Button
        aria-label={help.open}
        title={help.open}
        className="size-9 rounded-full p-0 font-semibold"
        onClick={() => openDialog(dialogRef.current)}
      >
        ?
      </Button>

      <dialog
        ref={dialogRef}
        tabIndex={-1}
        data-slot="help-dialog"
        aria-labelledby="help-title"
        onClose={markSeen}
        className="m-auto max-h-[85dvh] w-[min(36rem,calc(100vw-2rem))] overflow-y-auto rounded-lg border border-border bg-card p-6 text-foreground outline-none backdrop:bg-black/60"
      >
        <h2 id="help-title" className="text-xl font-bold">
          {help.title}
        </h2>
        <p className="mt-2">{help.intro}</p>

        <ol className="mt-4 list-decimal space-y-1 pl-5">
          {help.steps.map(step => (
            <li key={step}>{step}</li>
          ))}
        </ol>

        <h3 className="mt-5 font-semibold">{help.columnsTitle}</h3>
        <dl className="mt-2 space-y-2">
          {meanings.map(([name, meaning]) => (
            <div key={name} className="sm:grid sm:grid-cols-[8rem_1fr]">
              <dt className="font-semibold">{name}</dt>
              <dd className="text-muted">{meaning}</dd>
            </div>
          ))}
        </dl>

        <h3 className="mt-5 font-semibold">{help.farmValueTitle}</h3>
        <p className="mt-2 text-muted">{help.farmValue}</p>
        <p className="mt-2 text-muted">{help.estimate}</p>

        <form method="dialog" className="mt-6 flex justify-end">
          <Button type="submit" active>
            {help.close}
          </Button>
        </form>
      </dialog>
    </>
  );
}
