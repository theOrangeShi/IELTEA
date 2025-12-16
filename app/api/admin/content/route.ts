import { NextRequest, NextResponse } from 'next/server';
import { getPool } from '@/lib/backend/db';
import { getAuthUser } from '@/lib/backend/middleware/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req.headers.get('authorization'));
    if (!user || !user.isAdmin) {
      return NextResponse.json(
        { error: 'Unauthorized - Admin access required' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');

    const pool = getPool();
    let query = 'SELECT * FROM content';
    const params: any[] = [];

    if (category) {
      query += ' WHERE category = $1';
      params.push(category);
    }

    query += ' ORDER BY category, day_number ASC';

    const result = await pool.query(query, params);

    return NextResponse.json({ contents: result.rows });
  } catch (error) {
    console.error('Get all content error:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser(req.headers.get('authorization'));
    if (!user || !user.isAdmin) {
      return NextResponse.json(
        { error: 'Unauthorized - Admin access required' },
        { status: 403 }
      );
    }

    const {
      category,
      dayNumber,
      title,
      description,
      questions,
      audioUrl,
      imageUrl
    } = await req.json();

    if (!category || !dayNumber || !title || !questions) {
      return NextResponse.json(
        { error: 'Category, dayNumber, title, and questions are required' },
        { status: 400 }
      );
    }

    const pool = getPool();
    const result = await pool.query(
      `INSERT INTO content 
       (category, day_number, title, description, questions, audio_url, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [category, dayNumber, title, description || null, JSON.stringify(questions), audioUrl || null, imageUrl || null]
    );

    return NextResponse.json(
      { content: result.rows[0] },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create content error:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}
