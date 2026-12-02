import { getCurrentUserSession } from '@/backend/auth/session';
import { checkRateLimit } from '@/backend/security/controls';
import { MAX_UPLOAD_SIZE, parseUploadedResumeFile } from '@/backend/resumes/parser';
import { redactPiiFromLogs } from '@/backend/privacy/pii';
import {
  ApiResponse,
  JobDescriptionIngestResponseData,
} from '@/shared/types/api';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentUserSession(req);
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    const rateCheck = checkRateLimit(`jd_ingest_${session.userId}_${ip}`, 10, 60_000);

    if (!rateCheck.allowed) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: 'Too many upload attempts. Please wait a minute before trying again.',
          },
          timestamp: new Date().toISOString(),
        },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Choose a PDF or DOCX job description to upload.',
          },
          timestamp: new Date().toISOString(),
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_SIZE) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: {
            code: 'FILE_TOO_LARGE',
            message: 'The file is larger than the 5 MB limit.',
          },
          timestamp: new Date().toISOString(),
        },
        { status: 413 }
      );
    }

    const parsed = await parseUploadedResumeFile(
      Buffer.from(await file.arrayBuffer()),
      file.name
    );

    return NextResponse.json<ApiResponse<JobDescriptionIngestResponseData>>({
      success: true,
      data: {
        fileName: parsed.fileName,
        fileType: parsed.fileType,
        extractedText: parsed.rawText,
        totalCharacters: parsed.extractedLength,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to read the job description.';
    console.error('[Job Description Ingest Error]:', redactPiiFromLogs(message));
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: {
          code: 'PARSER_FAILED',
          message,
        },
        timestamp: new Date().toISOString(),
      },
      { status: 400 }
    );
  }
}
