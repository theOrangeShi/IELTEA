import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/backend/middleware/auth';
import { getPool } from '@/lib/backend/db';
import { createErrorResponse, createSuccessResponse, handleApiError } from '@/lib/backend/api-response';

export async function GET(
  req: NextRequest,
  { params }: { params: { category: string; day: string } }
) {
  try {
    const authHeader = req.headers.get('authorization');
    const authUser = getAuthUser(authHeader);
    const { category, day } = params;
    const dayNumber = parseInt(day);

    if (!['listening', 'reading', 'writing', 'speaking'].includes(category)) {
      return createErrorResponse('Invalid category', 400);
    }

    if (isNaN(dayNumber) || dayNumber < 1) {
      return createErrorResponse('Invalid day number', 400);
    }

    const pool = getPool();

    // Get main content
    const contentResult = await pool.query(
      'SELECT id, category, day_number, content_markdown, questions, items FROM content WHERE category = $1 AND day_number = $2',
      [category, dayNumber]
    );

    if (contentResult.rows.length === 0) {
      return createErrorResponse('Content not found', 404);
    }

    const content = contentResult.rows[0];

    let wrongAnswersResult = { rows: [] };
    let progressResult = { rows: [] };
    let writingTasks: any = {};

    // Only fetch user-specific data if user is authenticated
    if (authUser) {
      // Get user's wrong answers for this day (for review)
      wrongAnswersResult = await pool.query(
        `SELECT question_index, question_text, user_answer, correct_answer, explanation, reviewed
         FROM wrong_answers 
         WHERE user_id = $1 AND category = $2 AND day_number = $3
         ORDER BY created_at DESC`,
        [authUser.id, category, dayNumber]
      );

      // Get user's progress
      progressResult = await pool.query(
        'SELECT completed, completed_at FROM user_progress WHERE user_id = $1 AND content_id = $2',
        [authUser.id, content.id]
      );
    }

    // Get writing tasks if category is writing
    if (category === 'writing') {
      try {
        const writingTasksResult = await pool.query(
          'SELECT task_type, markdown_content FROM writing_tasks WHERE content_id = $1',
          [content.id]
        );
        if (writingTasksResult.rows.length > 0) {
          writingTasksResult.rows.forEach((row: any) => {
            writingTasks[row.task_type] = row.markdown_content;
          });
        }

        // Get user's writing submissions (if user is authenticated and not admin)
        if (authUser && !authUser.isAdmin) {
          try {
            const userSubmissionsResult = await pool.query(
              'SELECT task_type, markdown_content FROM user_writing_submissions WHERE user_id = $1 AND content_id = $2',
              [authUser.id, content.id]
            );

            if (userSubmissionsResult.rows.length > 0) {
              userSubmissionsResult.rows.forEach((row: any) => {
                writingTasks[row.task_type] = row.markdown_content;
              });
            }
          } catch (submissionError) {
            console.log('user_writing_submissions table may not exist yet, skipping');
          }
        }
      } catch (writingTasksError) {
        console.log('writing_tasks table may not exist yet, skipping');
      }
    }

    return createSuccessResponse({
      content: {
        ...content,
        wrongAnswers: wrongAnswersResult.rows,
        progress: progressResult.rows[0] || null,
        writingTasks: category === 'writing' ? writingTasks : undefined
      },
    });
  } catch (error) {
    return handleApiError(error, 'Failed to fetch content');
  }
}
