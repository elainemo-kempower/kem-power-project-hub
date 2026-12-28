'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MIN_LENGTH, passwordChecks } from '@/lib/password';

export function NewPasswordField() {
  const [password, setPassword] = useState('');

  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor="password">New password</Label>
      <Input id="password" name="password" type="password"
        autoComplete="new-password" minLength={MIN_LENGTH} required
        value={password} onChange={(e) => setPassword(e.target.value)} />
      <ul className="text-sm" aria-live="polite">
        {passwordChecks(password).map((check) => (
          <li key={check.label}>
            {check.ok ? '✓' : '○'} {check.label}
          </li>
        ))}
      </ul>
    </div>
  );
}