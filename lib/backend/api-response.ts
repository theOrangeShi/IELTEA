import { NextRequest, NextResponse } from 'next/server';

export const createErrorResponse = (message: string, status: number = 400) => {
  return NextResponse.json({ error: message }, { status });
};

export const createSuccessResponse = (data: any, status: number = 200) => {
  return NextResponse.json(data, { status });
};

export const handleApiError = (error: any, defaultMessage: string = 'Server error') => {
  console.error(error);
  return createErrorResponse(
    error instanceof Error ? error.message : defaultMessage,
    500
  );
};
