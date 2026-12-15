import { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  message: string;
  action?: ReactNode;
}

export function EmptyState({ icon, message, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-neutral-200 px-6 py-16 text-center dark:border-neutral-800">
      <div className="text-neutral-400 dark:text-neutral-500">{icon}</div>
      <p className="text-sm text-neutral-600 dark:text-neutral-400">{message}</p>
      {action ? <div className="mt-1">{action}</div> : null}
    </div>
  );
}
