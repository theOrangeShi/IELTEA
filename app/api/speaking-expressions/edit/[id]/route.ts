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
    const { expression, meaning, audioUrl, context, explanation } = await req.json();

    const pool = getPool();

    // Verify the expression belongs to the user
    const verifyResult = await pool.query(
      'SELECT * FROM speaking_expressions WHERE id = $1 AND user_id = $2',
      [id, user.id]
    );

    if (verifyResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Expression not found or unauthorized' },
        { status: 404 }
      );
    }

    // Update the expression
    const updateFields: string[] = [];
    const updateValues: any[] = [];
    let paramCount = 1;

    if (expression !== undefined) {
      updateFields.push(`expression = $${paramCount++}`);
      updateValues.push(expression);
    }
    if (meaning !== undefined) {
      updateFields.push(`meaning = $${paramCount++}`);
      updateValues.push(meaning);
    }
    if (audioUrl !== undefined) {
      updateFields.push(`audio_url = $${paramCount++}`);
      updateValues.push(audioUrl);
    }
    if (context !== undefined) {
      updateFields.push(`context = $${paramCount++}`);
      updateValues.push(context);
    }
    if (explanation !== undefined) {
      updateFields.push(`explanation = $${paramCount++}`);
      updateValues.push(explanation);
    }

    if (updateFields.length === 0) {
      return NextResponse.json(
        { error: 'No fields to update' },
        { status: 400 }
      );
    }

    updateValues.push(id);
    const query = `UPDATE speaking_expressions SET ${updateFields.join(', ')} WHERE id = $${paramCount} RETURNING *`;

    const result = await pool.query(query, updateValues);

    return NextResponse.json({ expression: result.rows[0] });
  } catch (error) {
    console.error('Update speaking expression error:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}
