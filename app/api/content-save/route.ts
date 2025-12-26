import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export async function POST(req: NextRequest) {
  try {
    const { category, day, content } = await req.json();

    if (!category || !day || !content) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const publicDir = join(process.cwd(), 'public', category);
    const dayFolder = join(publicDir, `day${day}`);
    const filePath = join(dayFolder, 'content.json');

    // Ensure directory exists
    if (!existsSync(dayFolder)) {
      await mkdir(dayFolder, { recursive: true });
    }

    // Write file
    await writeFile(filePath, JSON.stringify(content, null, 2), 'utf-8');

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Save content error:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}
