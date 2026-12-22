'use client';

import Link from 'next/link';

import { buttonVariants } from '@/components/button';
import { useLocale } from '@/hooks/use-locale';
import type { House } from '@/lib/types';

interface HouseNavProps {
  houses: House[];
  current: string;
}

export function HouseNav({ houses, current }: HouseNavProps) {
  const { t } = useLocale();
  return (
    <nav
      data-slot="house-nav"
      aria-label={t.auctionHouse}
      className="flex gap-2"
    >
      {houses.map(house => (
        <Link
          key={house.slug}
          href={house.path}
          aria-current={house.slug === current ? 'page' : undefined}
          className={buttonVariants({ active: house.slug === current })}
        >
          {house.name}
        </Link>
      ))}
    </nav>
  );
}
