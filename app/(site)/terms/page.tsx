import type { Metadata } from 'next';
import { PageHero, Prose, Section } from '@/components/ui';
export const metadata: Metadata = { title: 'Terms of service' };

export default function Terms() {
  return (<>
    <PageHero eyebrow="LEGAL" title="Terms of service" sub={`Last updated ${new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}`} />
    <Section className="bg-white"><Prose>
      <p><b>Draft for review.</b> Have these terms reviewed by a qualified lawyer and complete the bracketed details before launch.</p>
      <h2>The service</h2><p>ContextKeeper provides an API and dashboard for storing and retrieving memory for AI agents. By creating an account you agree to these terms.</p>
      <h2>Accounts and keys</h2><p>You are responsible for activity under your account and for keeping API keys secret. Revoke any key you believe is exposed.</p>
      <h2>Acceptable use</h2><ul><li>Do not store data you are not legally allowed to process.</li><li>Do not attempt to access other accounts&apos; data or disrupt the service.</li><li>Do not use the service for unlawful, abusive or deceptive purposes.</li></ul>
      <h2>Plans, limits and billing</h2><p>Each plan includes monthly add and retrieval allowances. When a limit is reached the API returns an error until the next month or an upgrade. Paid plans are billed through Stripe. A plan is activated once Stripe confirms payment to us.</p>
      <h2>Your content</h2><p>You own the content you send. You grant us the limited right to store and process it to provide the service.</p>
      <h2>Availability and warranty</h2><p>The service is provided &ldquo;as is&rdquo;. We work to keep it available but do not guarantee uninterrupted operation or that retrieved memories are complete or correct. You are responsible for how your application uses them.</p>
      <h2>Liability</h2><p>To the extent permitted by law, our liability is limited to the fees you paid in the three months before the claim. [Governing law and jurisdiction].</p>
      <h2>Contact</h2><p>[Legal entity name, address, email].</p>
    </Prose></Section>
  </>);
}
