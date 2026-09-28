import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';

export async function POST() {
  try {
    await dataStore.resetToDemo();
    return NextResponse.json({
      success: true,
      message: 'Demo dataset reset successfully to default state.'
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
