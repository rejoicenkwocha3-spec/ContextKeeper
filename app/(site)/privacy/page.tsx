import type { Metadata } from 'next';
import { PageHero, Prose, Section } from '@/components/ui';
export const metadata: Metadata = { title: 'Privacy policy' };

export default function Privacy() {
  return (<>
    <PageHero eyebrow="LEGAL" title="Privacy policy" sub={`Last updated ${new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}`} />
    <Section className="bg-white"><Prose>
      <p><b>Draft for review.</b> This policy describes how the service handles data in plain language. Have it reviewed by a qualified lawyer and complete the bracketed company details before you launch.</p>
      <h2>Who we are</h2><p>ContextKeeper is operated by [legal entity name and address]. Contact: [privacy email].</p>
      <h2>What we collect</h2>
      <ul><li><b>Account data:</b> your email address, name and password (stored as a salted hash by our authentication provider).</li><li><b>Memory data:</b> the content you or your application send to the API, the identifiers you attach to it, labels and metadata, and the history of changes to it.</li><li><b>Usage data:</b> counts of add and retrieval requests and the API key used, for limits and billing.</li><li><b>Billing data:</b> payments are handled by Stripe. We receive your plan and a customer reference, not your card number.</li><li><b>Contact messages</b> you send through the contact form.</li></ul>
      <h2>How we use it</h2><p>To provide the service, enforce plan limits, secure accounts, handle support requests and process payments. We do not sell personal data.</p>
      <h2>Your responsibilities</h2><p>You are responsible for having a lawful basis to send your end users&apos; data to us. Do not send payment card numbers, passwords or other data you are not permitted to process. Card-number-like strings are filtered out automatically, but this is a safeguard, not a guarantee.</p>
      <h2>Processors</h2><p>We use Supabase for authentication, database and storage, Stripe for payments, and, if enabled, Google (Gemini) for memory extraction. When extraction through Gemini is enabled, the text you submit to the add endpoint is sent to Google for that purpose.</p>
      <h2>Retention and deletion</h2><p>You can delete any memory through the dashboard or the API. Deleting your account removes its memories, history, keys and usage records. Contact us to request deletion.</p>
      <h2>Security</h2><p>Data is isolated per account using Row Level Security. API keys are stored as hashes. No system is perfectly secure, and we cannot guarantee absolute security.</p>
      <h2>Your rights</h2><p>Depending on where you live you may have rights to access, correct, export or delete your data. Contact [privacy email].</p>
    </Prose></Section>
  </>);
}
