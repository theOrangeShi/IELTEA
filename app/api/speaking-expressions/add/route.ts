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
      topic,
      expression,
      meaning,
      audioUrl,
      context,
      explanation
    } = await req.json();

    if (!topic || !expression || !meaning) {
      return NextResponse.json(
        { error: 'Topic, expression, and meaning are required' },
        { status: 400 }
      );
    }

    const pool = getPool();
    const result = await pool.query(
      `INSERT INTO speaking_expressions 
       (user_id, topic, expression, meaning, audio_url, context, explanation)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [user.id, topic, expression, meaning, audioUrl || null, context || null, explanation || null]
    );

    return NextResponse.json(
      { expression: result.rows[0] },
      { status: 201 }
    );
  } catch (error) {
    console.error('Add speaking expression error:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}
