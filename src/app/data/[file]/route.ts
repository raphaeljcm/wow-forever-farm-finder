// Becomes plain files: /data/horde.json and /data/blackwater.json.
import { houses } from '@/lib/config';
import { getHouseData, loadState } from '@/lib/state';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return houses.map(house => ({ file: `${house.slug}.json` }));
}

export async function GET(
  _request: Request,
  { params }: RouteContext<'/data/[file]'>,
) {
  const { file } = await params;
  const house = houses.find(({ slug }) => `${slug}.json` === file);
  if (!house) return new Response('Not found', { status: 404 });

  return Response.json(getHouseData(loadState(), house.id));
}
