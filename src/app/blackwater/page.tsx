import type { Metadata } from 'next';

import { HouseView } from '@/components/house-view';
import { blackwater } from '@/lib/config';

export const metadata: Metadata = { title: blackwater.name };

export default function BlackwaterPage() {
  return <HouseView house={blackwater} />;
}
