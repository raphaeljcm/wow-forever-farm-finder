'use client';

import { useEffect, useRef } from 'react';

import { Button } from '@/components/button';

const SEEN_KEY = 'forever-farm:help-seen';

const columns = [
  [
    'Farm value',
    'What you could make by farming this item now, after the auction house’s cut. Start here: higher is better.',
  ],
  ['Price each', 'What one unit realistically sells for right now.'],
  ['Cheapest', 'The lowest listing. Go just under it to sell first.'],
  [
    'Sold per day',
    'How many units sell in a day. A high price means little if this is near zero.',
  ],
  ['Listed', 'How many you’re competing with.'],
  ['vs. week', 'Today’s price against the past week’s average.'],
  [
    'Vendor pays more',
    'A red tag beside some names. Sell those to any NPC vendor: you’d get at least as much as here, right away.',
  ],
];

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
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!wasSeen()) openDialog(dialogRef.current);
  }, []);

  return (
    <>
      <Button
        aria-label="How it works"
        title="How it works"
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
          How to use this
        </h2>
        <p className="mt-2">
          This page shows what’s worth farming and selling on the WoW: Forever
          PvP auction house. Prices update about once an hour.
        </p>

        <ol className="mt-4 list-decimal space-y-1 pl-5">
          <li>Pick what your character can farm, like Skinning or Mining.</li>
          <li>Look at the top of the list. It’s sorted by farm value.</li>
          <li>
            Click an item to see if people are buying it, and how its price
            moved over the past week.
          </li>
        </ol>

        <h3 className="mt-5 font-semibold">What the columns mean</h3>
        <dl className="mt-2 space-y-2">
          {columns.map(([name, meaning]) => (
            <div key={name} className="sm:grid sm:grid-cols-[7rem_1fr]">
              <dt className="font-semibold">{name}</dt>
              <dd className="text-muted">{meaning}</dd>
            </div>
          ))}
        </dl>

        <h3 className="mt-5 font-semibold">How farm value works</h3>
        <p className="mt-2 text-muted">
          Say a hide sells for 2g, 40 sell per day, and you farm 100. Other
          people are selling too, so we count on you selling a quarter of the
          day’s 40, which is 10. That’s 20g, or 19g after the 5% cut. Change
          “Units I’d farm” to match how much you’d gather.
        </p>
        <p className="mt-2 text-muted">
          Sales are an estimate: we count listings that disappear between
          updates, and some of those were cancelled. We also don’t know how long
          an item takes to farm.
        </p>

        <form method="dialog" className="mt-6 flex justify-end">
          <Button type="submit" active>
            Got it
          </Button>
        </form>
      </dialog>
    </>
  );
}
