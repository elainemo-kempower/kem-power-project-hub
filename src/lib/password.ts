export const MIN_LENGTH = 8;

export function passwordChecks(password: string) {
  return [
    {
      label: `At least ${MIN_LENGTH} characters`,
      ok: password.length >= MIN_LENGTH,
    },
    {
      label: 'One uppercase letter',
      ok: /[A-Z]/.test(password),
    },
    {
      label: 'One lowercase letter',
      ok: /[a-z]/.test(password),
    },
    {
      label: 'One number',
      ok: /[0-9]/.test(password),
    },
    {
      label: 'One special character: ! # @ $ % * + = ~ ? ^ &',
      ok: /[!#@$%*+=~?^&]/.test(password),
    },
    {
      label: 'No obvious words (password, kem, qwerty, 12345)',
      ok: password !== '' && !/password|kem|qwerty|12345/i.test(password),
    },
    {
      label: 'At least 5 different characters',
      ok: new Set(password).size >= 5,
    },
  ];
}