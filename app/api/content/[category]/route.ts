import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/backend/middleware/auth';
import { getPool } from '@/lib/backend/db';
import { createErrorResponse, createSuccessResponse, handleApiError } from '@/lib/backend/api-response';

export async function GET(
  req: NextRequest,
  { params }: { params: { category: string } }
) {
  try {
    const authHeader = req.headers.get('authorization');
    const authUser = getAuthUser(authHeader);
    const { category } = params;

    if (!['listening', 'reading', 'writing', 'speaking'].includes(category)) {
      return createErrorResponse('Invalid category', 400);
    }

    const pool = getPool();

    if (authUser) {
      // If user is authenticated, return progress info
      const result = await pool.query(
        `SELECT c.id, c.day_number, 
                up.completed, up.completed_at
         FROM content c
         LEFT JOIN user_progress up ON c.id = up.content_id AND up.user_id = $1
         WHERE c.category = $2
         ORDER BY c.day_number ASC`,
        [authUser.id, category]
      );

      return createSuccessResponse({ contents: result.rows });
    } else {
      // If user is not authenticated, return only basic content info
      const result = await pool.query(
        `SELECT id, day_number FROM content WHERE category = $1 ORDER BY day_number ASC`,
        [category]
      );

      return createSuccessResponse({ contents: result.rows });
    }
  } catch (error) {
    return handleApiError(error, 'Failed to fetch category content');
  }
}
