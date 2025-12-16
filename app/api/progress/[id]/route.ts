import { NextRequest, NextResponse } from 'next/server';
import { getPool } from '@/lib/backend/db';
import { getAuthUser } from '@/lib/backend/middleware/auth';

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getAuthUser(req.headers.get('authorization'));
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = params;
    const { reviewed } = await req.json();

    const pool = getPool();

    // Verify the wrong answer belongs to the user
    const verifyResult = await pool.query(
      'SELECT * FROM wrong_answers WHERE id = $1 AND user_id = $2',
      [id, user.id]
    );

    if (verifyResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Wrong answer not found or unauthorized' },
        { status: 404 }
      );
    }

    // Update the reviewed status
    const result = await pool.query(
      'UPDATE wrong_answers SET reviewed = $1 WHERE id = $2 RETURNING *',
      [reviewed || false, id]
    );

    return NextResponse.json({ wrongAnswer: result.rows[0] });
  } catch (error) {
    console.error('Update wrong answer error:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}
