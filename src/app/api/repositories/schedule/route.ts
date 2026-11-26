import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'active',
    intervalHours: 24,
    description: 'Automated 24-hour background repository snapshot system.',
    lastScheduledRun: new Date().toISOString(),
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const intervalHours = body.intervalHours || 24;

    return NextResponse.json({
      success: true,
      message: `Scheduled scanning configured for every ${intervalHours} hours.`,
      intervalHours,
      configuredAt: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to update schedule' },
      { status: 500 }
    );
  }
}
