import { NextRequest, NextResponse } from 'next/server';
import { getPool } from '@/lib/backend/db';
import { getAuthUser } from '@/lib/backend/middleware/auth';

export async function DELETE(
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

    const pool = getPool();

    // Verify the item belongs to the user
    const verifyResult = await pool.query(
      'SELECT * FROM personal_library WHERE id = $1 AND user_id = $2',
      [id, user.id]
    );

    if (verifyResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Item not found or unauthorized' },
        { status: 404 }
      );
    }

    // Delete the item
    await pool.query(
      'DELETE FROM personal_library WHERE id = $1',
      [id]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete personal library item error:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}
