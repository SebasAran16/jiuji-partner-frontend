import { Check, X } from 'lucide-react';

interface Requirement {
  label: string;
  test: (password: string) => boolean;
}

const requirements: Requirement[] = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'Contains a number', test: (p) => /\d/.test(p) },
  { label: 'Contains a symbol', test: (p) => /[!@#$%^&*(),.?":{}|<>_\-]/.test(p) },
];

export function PasswordStrengthIndicator({ password }: { password: string }) {
  return (
    <div className="space-y-1">
      {requirements.map((req) => {
        const met = req.test(password);
        return (
          <div key={req.label} className="flex items-center gap-2 text-xs">
            {met ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <X className="h-3.5 w-3.5 text-gray-600" />
            )}
            <span className={met ? 'text-emerald-400' : 'text-gray-600'}>
              {req.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
