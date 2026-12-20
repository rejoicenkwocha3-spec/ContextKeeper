export const USE_CASES = [
  { slug: 'customer-support', name: 'Customer Support' },
  { slug: 'healthcare', name: 'Healthcare' },
  { slug: 'education', name: 'Education' },
  { slug: 'sales-crm', name: 'Sales & CRM' },
  { slug: 'e-commerce', name: 'E-Commerce' },
] as const;

export const NAV = [
  { label: 'Developers', items: [
    { label: 'Quickstart', href: '/docs#quickstart', note: 'Add your first memory in five minutes' },
    { label: 'API reference', href: '/docs#api', note: 'Every endpoint, with examples' },
    { label: 'Integrations', href: '/integrations', note: 'Use it from any stack' },
  ] },
  { label: 'Use cases', items: USE_CASES.map((u) => ({ label: u.name, href: `/use-cases/${u.slug}`, note: '' })) },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Company', items: [
    { label: 'About us', href: '/about', note: 'Why we are building this' },
    { label: 'Contact us', href: '/contact', note: 'Talk to the team' },
  ] },
  { label: 'Resources', items: [
    { label: 'How it works', href: '/how-it-works', note: 'The memory pipeline, step by step' },
    { label: 'Guide', href: '/guide', note: 'Practical articles on agent memory' },
    { label: 'Docs', href: '/docs', note: 'Reference documentation' },
  ] },
] as const;
