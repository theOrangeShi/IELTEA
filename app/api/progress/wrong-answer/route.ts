import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/backend/middleware/auth';
import { getPool } from '@/lib/backend/db';
import { createErrorResponse, createSuccessResponse, handleApiError } from '@/lib/backend/api-response';

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    const authUser = getAuthUser(authHeader);

    const { contentId, category, dayNumber, questionIndex, questionText, userAnswer, correctAnswer, explanation } = await req.json();

    const pool = getPool();

    // If user is authenticated, save to database
    if (authUser) {
      const result = await pool.query(
        `INSERT INTO wrong_answers (user_id, content_id, category, day_number, question_index, question_text, user_answer, correct_answer, explanation)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [authUser.id, contentId, category, dayNumber, questionIndex, questionText, userAnswer, correctAnswer, explanation]
      );

      return createSuccessResponse({ wrongAnswer: result.rows[0], saved: true });
    } else {
      // If user is not authenticated, just return the answer data without saving
      return createSuccessResponse({
        wrongAnswer: {
          content_id: contentId,
          category,
          day_number: dayNumber,
          question_index: questionIndex,
          question_text: questionText,
          user_answer: userAnswer,
          correct_answer: correctAnswer,
          explanation
        },
        saved: false,
        message: 'Login to save your answers for later review'
      });
    }
  } catch (error) {
    return handleApiError(error, 'Failed to record wrong answer');
  }
}
