import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/backend/middleware/auth';
import { getPool } from '@/lib/backend/db';
import { createErrorResponse, createSuccessResponse, handleApiError } from '@/lib/backend/api-response';

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    const authUser = getAuthUser(authHeader);

    if (!authUser) {
      return createErrorResponse('Authentication required', 401);
    }

    const { contentId, category, dayNumber } = await req.json();

    const pool = getPool();

    // Check if progress exists
    const existing = await pool.query(
      'SELECT id FROM user_progress WHERE user_id = $1 AND content_id = $2',
      [authUser.id, contentId]
    );

    let result;
    if (existing.rows.length > 0) {
      // Update existing progress
      result = await pool.query(
        `UPDATE user_progress 
         SET completed = TRUE, completed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $1 AND content_id = $2
         RETURNING *`,
        [authUser.id, contentId]
      );
    } else {
      // Create new progress
      result = await pool.query(
        `INSERT INTO user_progress (user_id, content_id, category, day_number, completed, completed_at)
         VALUES ($1, $2, $3, $4, TRUE, CURRENT_TIMESTAMP)
         RETURNING *`,
        [authUser.id, contentId, category, dayNumber]
      );
    }

    return createSuccessResponse({ progress: result.rows[0] });
  } catch (error) {
    return handleApiError(error, 'Failed to mark content as complete');
  }
}
