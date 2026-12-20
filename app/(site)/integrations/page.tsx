import type { Metadata } from 'next';
import { CtaBand, PageHero, Section } from '@/components/ui';
import { IntegrationGrid } from '@/components/IntegrationGrid';

export const metadata: Metadata = { title: 'Integrations', description: 'Add ContextKeeper memory to any language, framework or model provider.' };

export default function Integrations() {
  return (
    <>
      <PageHero eyebrow="INTEGRATIONS" title={<>Memory for<br />every stack</>} sub="ContextKeeper is a plain HTTPS API, so it works with any language, framework or model provider. Copy a pattern below to get started." />
      <Section><IntegrationGrid /></Section>
      <CtaBand title="Wire it into your stack today" />
    </>
  );
}
