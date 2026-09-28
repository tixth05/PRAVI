import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { getServerUser, sanitizeTenderForUser } from '@/lib/auth-server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const tender = await dataStore.getTenderById(id);
    if (!tender) {
      return NextResponse.json({ success: false, error: 'Tender not found' }, { status: 404 });
    }

    const user = getServerUser(request);
    const sanitized = sanitizeTenderForUser(tender, user);

    return NextResponse.json({ success: true, data: sanitized });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
