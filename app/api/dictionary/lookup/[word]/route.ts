import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import { getAuthUser } from '@/lib/backend/middleware/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: { word: string } }
) {
  try {
    // Dictionary lookup requires authentication
    const user = await getAuthUser(req.headers.get('authorization'));
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { word } = params;

    if (!word || word.trim().length === 0) {
      return NextResponse.json(
        { error: 'Word parameter is required' },
        { status: 400 }
      );
    }

    try {
      // Try Free Dictionary API first
      const response = await axios.get(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.trim())}`,
        { timeout: 10000 }
      );

      if (response.data && response.data.length > 0) {
        const entry = response.data[0];
        const meanings: string[] = [];

        // Extract definitions
        if (entry.meanings && Array.isArray(entry.meanings)) {
          entry.meanings.forEach((meaning: any) => {
            if (meaning.definitions && Array.isArray(meaning.definitions)) {
              meaning.definitions.forEach((def: any, idx: number) => {
                if (idx < 3 && def.definition) {
                  meanings.push(`${meaning.partOfSpeech}: ${def.definition}`);
                }
              });
            }
          });
        }

        const result = {
          word: entry.word || word,
          phonetic: entry.phonetic || '',
          meanings: meanings.slice(0, 5),
          sourceUrls: entry.sourceUrls || []
        };

        return NextResponse.json(result);
      }

      return NextResponse.json(
        { error: 'Word not found', word: word },
        { status: 404 }
      );
    } catch (error: any) {
      if (error.response && error.response.status === 404) {
        return NextResponse.json(
          { error: 'Word not found in dictionary', word: word },
          { status: 404 }
        );
      }

      return NextResponse.json(
        { error: 'Failed to lookup word', details: error.message },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Dictionary lookup error:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}
