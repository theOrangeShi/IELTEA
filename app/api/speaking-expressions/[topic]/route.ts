import { NextRequest, NextResponse } from 'next/server';
import { getPool } from '@/lib/backend/db';
import { getAuthUser } from '@/lib/backend/middleware/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: { topic: string } }
) {
  try {
    // Speaking expressions require authentication
    const user = await getAuthUser(req.headers.get('authorization'));
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { topic } = params;

    const pool = getPool();
    const result = await pool.query(
      `SELECT * FROM speaking_expressions 
       WHERE topic = $1 
       ORDER BY created_at DESC`,
      [topic]
    );

    return NextResponse.json({ expressions: result.rows });
  } catch (error) {
    console.error('Get speaking expressions error:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}
