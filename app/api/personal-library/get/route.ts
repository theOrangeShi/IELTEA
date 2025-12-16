import { NextRequest, NextResponse } from 'next/server';
import { getPool } from '@/lib/backend/db';
import { getAuthUser } from '@/lib/backend/middleware/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req.headers.get('authorization'));
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const wrongType = searchParams.get('wrongType');
    const limit = parseInt(searchParams.get('limit') || '100', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);

    const pool = getPool();
    let query = 'SELECT * FROM personal_library WHERE user_id = $1';
    const params: any[] = [user.id];

    if (wrongType && ['spelling', 'expression', 'paraphrase'].includes(wrongType)) {
      query += ' AND wrong_type = $2';
      params.push(wrongType);
    }

    query += ' ORDER BY created_at DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(limit, offset);

    const result = await pool.query(query, params);

    // Also get total count for pagination
    let countQuery = 'SELECT COUNT(*) FROM personal_library WHERE user_id = $1';
    const countParams: any[] = [user.id];

    if (wrongType && ['spelling', 'expression', 'paraphrase'].includes(wrongType)) {
      countQuery += ' AND wrong_type = $2';
      countParams.push(wrongType);
    }

    const countResult = await pool.query(countQuery, countParams);

    return NextResponse.json({
      items: result.rows,
      total: parseInt(countResult.rows[0].count, 10),
      limit,
      offset
    });
  } catch (error) {
    console.error('Get personal library error:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}
