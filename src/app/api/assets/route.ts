import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const type = searchParams.get('type');
    const condition = searchParams.get('condition');
    const risk = searchParams.get('risk');

    let assets = await dataStore.getAssets(undefined, condition || undefined, risk || undefined);

    if (category) assets = assets.filter(a => a.category === category);
    if (type) assets = assets.filter(a => a.type === type);

    return NextResponse.json({ success: true, data: assets });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { asset, actor } = body;

    const newAsset = await dataStore.createAsset(asset, actor);
    return NextResponse.json({ success: true, data: newAsset }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
