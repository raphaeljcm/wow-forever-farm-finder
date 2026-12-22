import Link from 'next/link';

import { buttonVariants } from '@/components/button';
import type { House } from '@/lib/types';

interface HouseNavProps {
  houses: House[];
  current: string;
}

export function HouseNav({ houses, current }: HouseNavProps) {
  return (
    <nav
      data-slot="house-nav"
      aria-label="Auction house"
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
