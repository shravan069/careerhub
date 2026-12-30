'use server';

import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { prisma } from '../lib/db';
import {
  clearSessionCookie,
  getCurrentUser,
  setSessionCookie,
} from '../lib/auth';
import { STAGES } from '../lib/constants';

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');
const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx'];

function str(formData, key) {
  return String(formData.get(key) || '').trim();
}

export async function registerAction(formData) {
  const name = str(formData, 'name');
  const email = str(formData, 'email').toLowerCase();
  const password = String(formData.get('password') || '');
  const role = str(formData, 'role') === 'RECRUITER' ? 'RECRUITER' : 'CANDIDATE';
  const companyName = str(formData, 'company');
  const headline = str(formData, 'headline');
  const location = str(formData, 'location');

  if (!name || !email || !password) {
    redirect('/register?role=' + (role) + '&error=' + (encodeURIComponent('Name, email and password are required.')));
  }
  if (password.length < 8) {
    redirect('/register?role=' + (role) + '&error=' + (encodeURIComponent('Password must be at least 8 characters.')));
  }
  if (role === 'RECRUITER' && !companyName) {
    redirect('/register?role=' + (role) + '&error=' + (encodeURIComponent('Company name is required for recruiter accounts.')));
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    redirect('/register?role=' + (role) + '&error=' + (encodeURIComponent('An account with that email already exists.')));
  }

  let companyId = null;
  if (role === 'RECRUITER') {
    const company = await prisma.company.upsert({
      where: { name: companyName },
      update: {},
      create: { name: companyName },
    });
    companyId = company.id;
  }

  const user = await prisma.user.create({
    data: {
      name,
      email,
      role,
      companyId,
      headline: headline || null,
      location: location || null,
      passwordHash: await bcrypt.hash(password, 10),
    },
  });

  await setSessionCookie(user.id);
  redirect(role === 'RECRUITER' ? '/recruiter' : '/dashboard');
}

export async function loginAction(formData) {
  const email = str(formData, 'email').toLowerCase();
  const password = String(formData.get('password') || '');
  const next = str(formData, 'next');

  const user = await prisma.user.findUnique({ where: { email } });
  const ok = user ? await bcrypt.compare(password, user.passwordHash) : false;

  if (!ok) {
    const target = next ? '/login?next=' + (encodeURIComponent(next)) : '/login';
    redirect((target) + (target.includes('?') ? '&' : '?') + 'error=' + (encodeURIComponent('Email or password is incorrect.')));
  }

  await setSessionCookie(user.id);
  if (next) redirect(next);
  redirect(user.role === 'RECRUITER' ? '/recruiter' : '/dashboard');
}

export async function logoutAction() {
  clearSessionCookie();
  redirect('/');
}

export async function applyAction(formData) {
  const user = await getCurrentUser();
  const jobId = str(formData, 'jobId');

  if (!user) redirect('/login?next=' + encodeURIComponent('/jobs/' + jobId));
  if (user.role !== 'CANDIDATE') redirect('/jobs/' + (jobId) + '?error=' + (encodeURIComponent('Only candidate accounts can apply.')));

  const note = str(formData, 'note');
  const resume = formData.get('resume');
  const fail = (message) => redirect('/jobs/' + (jobId) + '?error=' + (encodeURIComponent(message)));

  if (!resume || typeof resume === 'string' || !resume.name) {
    fail('Please attach your resume (PDF, DOC or DOCX, up to 5 MB).');
  }
  if (resume.size > MAX_RESUME_BYTES) {
    fail('That file is larger than 5 MB. Please upload a smaller resume.');
  }
  const ext = path.extname(resume.name).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    fail('Resumes must be a PDF, DOC or DOCX file.');
  }

  const existing = await prisma.application.findUnique({
    where: { jobId_candidateId: { jobId, candidateId: user.id } },
  });
  if (existing) {
    redirect('/jobs/' + (jobId) + '?error=' + (encodeURIComponent('You have already applied for this job.')));
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const storedName = (crypto.randomUUID()) + (ext);
  const bytes = Buffer.from(await resume.arrayBuffer());
  await fs.writeFile(path.join(UPLOAD_DIR, storedName), bytes);

  await prisma.application.create({
    data: {
      jobId,
      candidateId: user.id,
      note: note || null,
      resumeName: resume.name.slice(0, 120),
      resumePath: storedName,
    },
  });

  revalidatePath('/dashboard');
  redirect('/dashboard?applied=1');
}

export async function postJobAction(formData) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'RECRUITER') redirect('/login');

  const title = str(formData, 'title');
  const description = str(formData, 'description');
  const location = str(formData, 'location');

  if (!title || !description || !location) {
    redirect('/recruiter/jobs/new?error=' + (encodeURIComponent('Title, location and description are required.')));
  }

  let companyId = user.companyId;
  if (!companyId) {
    const companyName = str(formData, 'company') || (user.name) + '\'s company';
    const company = await prisma.company.upsert({
      where: { name: companyName },
      update: {},
      create: { name: companyName },
    });
    companyId = company.id;
    await prisma.user.update({ where: { id: user.id }, data: { companyId } });
  }

  const job = await prisma.job.create({
    data: {
      title,
      description,
      location,
      companyId,
      recruiterId: user.id,
      workMode: str(formData, 'workMode') || 'On-site',
      employmentType: str(formData, 'employmentType') || 'Full-time',
      category: str(formData, 'category') || 'Engineering',
      salaryRange: str(formData, 'salaryRange') || null,
      experience: str(formData, 'experience') || null,
    },
  });

  revalidatePath('/recruiter');
  revalidatePath('/');
  redirect('/recruiter/jobs/' + (job.id) + '?posted=1');
}

export async function updateStageAction(formData) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'RECRUITER') redirect('/login');

  const applicationId = str(formData, 'applicationId');
  const stage = str(formData, 'stage');
  if (!STAGES.includes(stage)) redirect('/recruiter');

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { job: true },
  });

  if (!application || application.job.recruiterId !== user.id) {
    redirect('/recruiter/jobs/' + (application?.jobId || '') + '?error=' + (encodeURIComponent('Application not found.')));
  }

  await prisma.application.update({ where: { id: applicationId }, data: { stage } });
  revalidatePath('/recruiter/jobs/' + (application.jobId));
  revalidatePath('/recruiter');
  redirect('/recruiter/jobs/' + (application.jobId) + '?updated=1');
}

export async function toggleJobAction(formData) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'RECRUITER') redirect('/login');

  const jobId = str(formData, 'jobId');
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job || job.recruiterId !== user.id) redirect('/recruiter');

  await prisma.job.update({ where: { id: jobId }, data: { active: !job.active } });
  revalidatePath('/recruiter');
  revalidatePath('/recruiter/jobs/' + (jobId));
  redirect('/recruiter/jobs/' + (jobId) + '?updated=1');
}
