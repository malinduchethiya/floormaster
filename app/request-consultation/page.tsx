import { ErrorBoundary } from '@/components/ErrorBoundary';
import { RequestConsultationClient } from '@/components/public/RequestConsultationClient';

export default function RequestConsultationPage() {
  return (
    <ErrorBoundary>
      <RequestConsultationClient />
    </ErrorBoundary>
  );
}
