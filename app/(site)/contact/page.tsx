import type { Metadata } from 'next';
import { ContactForm } from '@/components/ContactForm';
import { PageHero, Section } from '@/components/ui';

export const metadata: Metadata = { title: 'Contact us', description: 'Talk to the ContextKeeper team.' };

export default function Contact() {
  return (
    <>
      <PageHero eyebrow="CONTACT US" title="Talk to us" sub="Questions, custom volume, a security review? Tell us what you are building." />
      <Section><div className="mx-auto max-w-[760px] px-5 py-16 sm:px-8 sm:py-24"><ContactForm /></div></Section>
    </>
  );
}
