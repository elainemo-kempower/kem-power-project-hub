'use client';

import { Button } from '@/components/ui/button';
import { throwServerError } from './actions';

export function TestButtons() {
  return (
    <div className="flex gap-3">
      <Button onClick={() => { throw new Error('Sentry test: browser error'); }}>
        Browser error
      </Button>
      <Button onClick={() => throwServerError()}>Server error</Button>
    </div>
  );
}