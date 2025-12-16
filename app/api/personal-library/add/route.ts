import { NextRequest, NextResponse } from 'next/server';
import { getPool } from '@/lib/backend/db';
import { getAuthUser } from '@/lib/backend/middleware/auth';

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser(req.headers.get('authorization'));
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const {
      wrongType,
      meaning,
      vocabulary,
      expression,
      synonymExpression,
      contentId,
      questionIndex
    } = await req.json();

    // Validate wrong type
    if (!['spelling', 'expression', 'paraphrase'].includes(wrongType)) {
      return NextResponse.json(
        { error: 'Invalid wrong type' },
        { status: 400 }
      );
    }

    // Validate required fields based on type
    if (wrongType === 'spelling' && (!vocabulary || !meaning)) {
      return NextResponse.json(
        { error: 'Vocabulary and meaning are required for spelling errors' },
        { status: 400 }
      );
    }
    if (wrongType === 'expression' && (!expression || !meaning)) {
      return NextResponse.json(
        { error: 'Expression and meaning are required for expression errors' },
        { status: 400 }
      );
    }
    if (wrongType === 'paraphrase' && (!expression || !synonymExpression)) {
      return NextResponse.json(
        { error: 'Expression and synonym expression are required for paraphrases' },
        { status: 400 }
      );
    }

    const pool = getPool();
    const result = await pool.query(
      `INSERT INTO personal_library 
       (user_id, wrong_type, meaning, vocabulary, expression, synonym_expression, content_id, question_index)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        user.id,
        wrongType,
        meaning || null,
        vocabulary || null,
        expression || null,
        synonymExpression || null,
        contentId || null,
        questionIndex || null
      ]
    );

    return NextResponse.json(
      { item: result.rows[0] },
      { status: 201 }
    );
  } catch (error) {
    console.error('Add to personal library error:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}
