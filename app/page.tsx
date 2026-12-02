import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ConstructionSiteClient } from '@/components/public/ConstructionSiteClient';

export default function HomePage() {
  return (
    <ErrorBoundary>
      <ConstructionSiteClient />
    </ErrorBoundary>
  );
}
