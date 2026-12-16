interface TelegramIconProps {
  className?: string;
}

export function TelegramIcon({ className = 'h-4 w-4' }: TelegramIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M21.5 4.5 2.5 11.8l6.7 2.4 2.6 6.8 3.4-4.1 4.9 3.6 1.4-16Z" />
      <path d="m9.2 14.2 8.7-6.7" />
    </svg>
  );
}
