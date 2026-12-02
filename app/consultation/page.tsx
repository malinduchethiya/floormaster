import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ConsultationPageClient } from '@/components/public/ConsultationPageClient';

export default function ConsultationPage() {
  return (
    <ErrorBoundary>
      <ConsultationPageClient />
    </ErrorBoundary>
  );
}
