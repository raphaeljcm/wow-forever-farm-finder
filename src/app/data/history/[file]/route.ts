// Becomes one file per house and item type, such as
// /data/history/horde-skinning.json. The browser loads one when a row opens.
import { houses } from '@/lib/config';
import { categoryFilters } from '@/lib/filters';
import { getHistory, loadState } from '@/lib/state';
import type { Category } from '@/lib/types';

export const dynamic = 'force-static';
export const dynamicParams = false;

const categories = categoryFilters.filter(
  (category): category is Category =>
    category !== 'gathering' && category !== 'all',
);

const files = houses.flatMap(house =>
  categories.map(category => ({
    file: `${house.slug}-${category}.json`,
    house,
    category,
  })),
);

export function generateStaticParams() {
  return files.map(({ file }) => ({ file }));
}

export async function GET(
  _request: Request,
  { params }: RouteContext<'/data/history/[file]'>,
) {
  const { file } = await params;
  const match = files.find(entry => entry.file === file);
  if (!match) return new Response('Not found', { status: 404 });

  return Response.json(getHistory(loadState(), match.house.id, match.category));
}
