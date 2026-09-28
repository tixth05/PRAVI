import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { UserRole } from '@/types';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const role = searchParams.get('role');

    const notifs = await dataStore.getNotifications(userId || undefined, (role as UserRole) || undefined);
    return NextResponse.json({ success: true, data: notifs });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
