'use server';
import { requireAdmin } from '@/lib/require-admin';

export async function throwServerError() {
  await requireAdmin();
  throw new Error('Sentry test: server error');
}