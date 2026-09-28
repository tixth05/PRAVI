import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const department = searchParams.get('department');
    const status = searchParams.get('status');

    const requests = await dataStore.getRequests(department || undefined, status || undefined);
    return NextResponse.json({ success: true, data: requests });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { requestData, actor } = body;

    const newReq = await dataStore.createRequest(requestData, actor);
    return NextResponse.json({ 
      success: true, 
      message: `Infrastructure request ${newReq.code} submitted successfully.`,
      data: newReq 
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
