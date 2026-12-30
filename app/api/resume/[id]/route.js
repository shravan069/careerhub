import fs from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/db';
import { getCurrentUser } from '../../../../lib/auth';

export const dynamic = 'force-dynamic';

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');

export async function GET(_request, { params }) {
  const user = await getCurrentUser();
  if (!user) {
    return new NextResponse('Please sign in to view this resume.', { status: 401 });
  }

  const application = await prisma.application.findUnique({
    where: { id: params.id },
    include: { job: true },
  });

  if (!application) {
    return new NextResponse('Resume not found.', { status: 404 });
  }

  const allowed =
    (user.role === 'CANDIDATE' && application.candidateId === user.id) ||
    (user.role === 'RECRUITER' && application.job.recruiterId === user.id);

  if (!allowed) {
    return new NextResponse('You do not have access to this resume.', { status: 403 });
  }

  const filePath = path.join(UPLOAD_DIR, path.basename(application.resumePath));
  try {
    const file = await fs.readFile(filePath);
    const ext = path.extname(application.resumeName).toLowerCase();
    const type =
      ext === '.pdf'
        ? 'application/pdf'
        : ext === '.doc'
          ? 'application/msword'
          : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

    return new NextResponse(file, {
      headers: {
        'Content-Type': type,
        'Content-Disposition': 'inline; filename="' + (encodeURIComponent(application.resumeName)) + '"',
        'Cache-Control': 'private, no-store',
      },
    });
  } catch {
    return new NextResponse(
      'This resume file is no longer on the server. Files are stored on local disk and do not survive a redeploy.',
      { status: 410 },
    );
  }
}
