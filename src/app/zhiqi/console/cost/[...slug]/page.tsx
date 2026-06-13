import CostRedirectClient from './cost-redirect-client';

export function generateStaticParams() {
  return [{ slug: [] }];
}

export default function CostCatchAllRedirectPage() {
  return <CostRedirectClient />;
}