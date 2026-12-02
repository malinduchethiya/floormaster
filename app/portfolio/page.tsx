import { ErrorBoundary } from '@/components/ErrorBoundary';
import { PortfolioPageClient } from '@/components/public/PortfolioPageClient';

export default function PortfolioPage() {
  return (
    <ErrorBoundary>
      <PortfolioPageClient />
    </ErrorBoundary>
  );
}
