import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/backend/middleware/auth';
import { getPool } from '@/lib/backend/db';
import { createErrorResponse, createSuccessResponse, handleApiError } from '@/lib/backend/api-response';

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    const authUser = getAuthUser(authHeader);

    if (!authUser) {
      return createErrorResponse('Authentication required', 401);
    }

    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');

    const pool = getPool();

    let query = `
      SELECT wa.*, c.category, c.day_number
      FROM wrong_answers wa
      LEFT JOIN content c ON wa.content_id = c.id
      WHERE wa.user_id = $1
    `;
    const params: any[] = [authUser.id];

    if (category) {
      query += ' AND wa.category = $2';
      params.push(category);
    }

    query += ' ORDER BY wa.created_at DESC';

    const result = await pool.query(query, params);

    return createSuccessResponse({ wrongAnswers: result.rows });
  } catch (error) {
    return handleApiError(error, 'Failed to fetch wrong answers');
  }
}
