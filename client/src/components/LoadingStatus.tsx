interface LoadingStatusProps {
  message: string;
}

export function LoadingStatus({ message }: LoadingStatusProps) {
  return (
    <p role="status" aria-live="polite" className="sr-only">
      {message}
    </p>
  );
}
