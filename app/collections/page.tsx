import { ErrorBoundary } from '@/components/ErrorBoundary';
import { CollectionsPageClient } from '@/components/public/CollectionsPageClient';

export default function CollectionsPage() {
  return (
    <ErrorBoundary>
      <CollectionsPageClient />
    </ErrorBoundary>
  );
}
