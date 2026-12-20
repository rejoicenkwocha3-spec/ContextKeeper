export interface UseCase {
  slug: string; name: string; tagline: string; intro: string;
  challenge: string; points: { t: string; d: string }[]; remembers: string[]; avoids: string[]; scopeNote: string;
}

export const USE_CASE_CONTENT: Record<string, UseCase> = {
  'customer-support': {
    slug: 'customer-support', name: 'Customer Support',
    tagline: 'Support agents that never ask the same question twice.',
    intro: 'Customers repeat themselves because every ticket starts cold. ContextKeeper gives your support agent the history that matters for this conversation and leaves the rest out.',
    challenge: 'Long ticket threads are expensive to replay and easy to misread. A customer who moved to a new plan last month should not be answered as if they were still on the old one.',
    points: [
      { t: 'Resume instead of restart', d: 'Preferences, device details and past resolutions are recalled the moment the customer writes in.' },
      { t: 'Facts that stay current', d: 'When a customer changes plan, address or contact method, the new value replaces the old one in retrieval.' },
      { t: 'One customer per boundary', d: 'Each customer is a separate user_id, so one account\u2019s context can never surface in another\u2019s reply.' },
    ],
    remembers: ['Prefers email over phone', 'Uses the Android app on a Pixel 8', 'Billing issue resolved by refunding the March invoice', 'Is on the annual plan'],
    avoids: ['Card numbers', 'Passwords', 'Full ticket transcripts'],
    scopeNote: 'Use user_id for the customer and agent_id for the support persona.',
  },
  healthcare: {
    slug: 'healthcare', name: 'Healthcare',
    tagline: 'Continuity for patient-facing assistants, with strict boundaries.',
    intro: 'Scheduling, intake and follow-up assistants are more useful when they remember what a patient already told them. They are also where mistakes are costliest, so scope and correctness matter most.',
    challenge: 'A medication or allergy that was true last year may not be true today, and information about one patient must never reach another.',
    points: [
      { t: 'Exclude what should not be stored', d: 'Set exclude rules so entire categories of information are never written to memory.' },
      { t: 'History is preserved', d: 'When a fact changes, the previous value stays in the audit history rather than being silently overwritten.' },
      { t: 'Hard scope boundaries', d: 'Every read and write requires an identity, and searches are filtered by it.' },
    ],
    remembers: ['Prefers morning appointments', 'Uses a wheelchair-accessible entrance', 'Speaks Spanish and prefers Spanish reminders', 'Primary contact is their daughter'],
    avoids: ['Diagnoses you choose to exclude', 'ID and insurance numbers', 'Card details'],
    scopeNote: 'ContextKeeper is not a medical record system. Review the privacy policy and your own regulatory obligations before storing health information.',
  },
  education: {
    slug: 'education', name: 'Education',
    tagline: 'AI tutors that remember how each student learns.',
    intro: 'A tutor that forgets last week\u2019s lesson is just a chatbot. ContextKeeper lets a tutoring agent carry each student\u2019s level, goals and sticking points from session to session.',
    challenge: 'Students progress. A topic that was difficult in week one is mastered by week six, and the tutor has to notice.',
    points: [
      { t: 'Personal by default', d: 'Each learner has their own memory, scoped by user_id, with session-level context in run_id.' },
      { t: 'Progress updates the record', d: 'When a student reports a new level or goal, retrieval returns the latest one.' },
      { t: 'Small prompts', d: 'Only the handful of memories relevant to today\u2019s lesson are added to the prompt.' },
    ],
    remembers: ['Preparing for the GCSE maths exam in June', 'Struggles with quadratic equations', 'Learns best from worked examples', 'Studies in the evenings'],
    avoids: ['Home addresses', 'School ID numbers'],
    scopeNote: 'Use user_id for the learner and app_id for each course or product.',
  },
  'sales-crm': {
    slug: 'sales-crm', name: 'Sales & CRM',
    tagline: 'Every outreach and call prep starts with what you already know.',
    intro: 'Sales agents draft emails, prep calls and update records. ContextKeeper gives them the buyer\u2019s stated needs, objections and timing without dumping the entire CRM into the prompt.',
    challenge: 'Deal context lives in notes, emails and calls. Agents either miss it or stuff all of it into every request.',
    points: [
      { t: 'Remember what the buyer said', d: 'Budget, timeline, stakeholders and objections are captured as short facts and labelled.' },
      { t: 'Latest wins', d: 'When a renewal date or champion changes, retrieval returns the current one and keeps the previous in history.' },
      { t: 'Per-account scope', d: 'Use one user_id per contact or account so reps and agents only see the right context.' },
    ],
    remembers: ['Evaluating three vendors, decision in Q3', 'Main concern is data residency', 'Champion is the head of support', 'Prefers short emails'],
    avoids: ['Contract financials you exclude', 'Personal phone numbers'],
    scopeNote: 'Use user_id for the contact, agent_id for each outreach agent.',
  },
  'e-commerce': {
    slug: 'e-commerce', name: 'E-Commerce',
    tagline: 'Shopping assistants that know your customer\u2019s taste.',
    intro: 'Recommendations feel generic when the assistant only sees the current page. With ContextKeeper, sizes, brands, budgets and past returns shape every suggestion.',
    challenge: 'Preferences are scattered across sessions and channels, and a size or address that changed last month still looks current in a raw log.',
    points: [
      { t: 'Preferences that carry over', d: 'Fit, colour, brand and delivery preferences follow the shopper between sessions.' },
      { t: 'Corrections replace old facts', d: 'A new shoe size replaces the old one in retrieval, with the old one kept in history.' },
      { t: 'Cheaper prompts', d: 'Retrieve five relevant memories instead of replaying months of browsing history.' },
    ],
    remembers: ['Wears a size 10 shoe', 'Prefers neutral colours', 'Returned two items for being too small', 'Delivers to the office on weekdays'],
    avoids: ['Card details', 'Full addresses if you exclude them'],
    scopeNote: 'Use user_id for the shopper and run_id for a single shopping session.',
  },
};

export interface Guide { slug: string; title: string; summary: string; minutes: number; body: { h?: string; p?: string; code?: string; list?: string[] }[] }

export const GUIDES: Guide[] = [
  {
    slug: 'cut-token-costs-with-memory', title: 'How to cut LLM token costs by sending only relevant context', minutes: 5,
    summary: 'Replaying full history is the most common reason agent bills grow faster than usage.',
    body: [
      { p: 'Most agents handle memory by appending every previous message to each request. It works at first, then cost and latency grow with every turn, and the model has to find the signal inside the noise.' },
      { h: 'Replace history with retrieval', p: 'Instead of sending the transcript, store short facts about the user and retrieve only the few that relate to the current request. The prompt stays roughly the same size no matter how long the relationship lasts.' },
      { code: `// before: the whole transcript
messages = [...allPastMessages, newMessage]

// after: a handful of relevant facts
const { results } = await search({ query: newMessage, user_id })
const memory = results.map((r) => "- " + r.content).join("\\n")
messages = [{ role: "system", content: "Known about the user:\\n" + memory }, newMessage]` },
      { h: 'Set a ceiling', p: 'Use the limit and threshold parameters so a weak match never reaches the prompt. A limit of 5 and a threshold around 0.2 is a sensible place to start; tune from there.' },
      { h: 'Measure it', p: 'Log the prompt token count before and after the change for a sample of real conversations. Do not rely on estimates, including ours.' },
    ],
  },
  {
    slug: 'fix-agent-amnesia', title: 'How to fix agent amnesia across sessions', minutes: 4,
    summary: 'Why agents forget between sessions and the smallest change that stops it.',
    body: [
      { p: 'A model has no memory of its own. Everything it appears to remember was placed in the prompt by your application. When a session ends, so does that context.' },
      { h: 'Persist facts, not transcripts', p: 'At the end of each turn, send the user\u2019s message to the add endpoint. ContextKeeper extracts short durable facts and stores them against the user.' },
      { h: 'Recall at the start of each turn', p: 'Before calling your model, search with the new message and the same user_id, then add the results to the system prompt.' },
      { list: ['Use a stable user_id that survives logins and devices', 'Store on every turn; extraction decides what is worth keeping', 'Search on every turn; scoring decides what is relevant'] },
    ],
  },
  {
    slug: 'one-off-statements-vs-permanent-facts', title: 'Telling one-off statements from permanent facts', minutes: 4,
    summary: '"I\u2019m in a hurry today" is not the same as "I prefer short answers".',
    body: [
      { p: 'If everything a user says becomes memory, the store fills with noise and old context contradicts new. Good memory is selective.' },
      { h: 'Use include and exclude rules', p: 'Describe what is worth keeping, for example "dietary requirements" or "preferred contact method", and what must never be kept, such as "payment details". The extractor applies the rules before anything is stored.' },
      { h: 'Let newer facts win', p: 'When a user changes a value, the new fact supersedes the old one. The previous value stays in history so you can see what changed and when.' },
    ],
  },
  {
    slug: 'scoping-memory-per-user', title: 'Scoping memory per user, agent, app and session', minutes: 5,
    summary: 'The four identity scopes and when to use each.',
    body: [
      { p: 'Every memory in ContextKeeper belongs to a boundary. Each call must provide at least one of four identifiers, and reads only return memories stored inside the same boundary.' },
      { list: ['user_id: a person. Use this for anything that should follow them everywhere.', 'agent_id: an agent persona, for example support-bot, when different agents should remember different things.', 'app_id: a product or surface, so web and mobile can have separate context.', 'run_id: a single session or job, for short-lived context.'] },
      { h: 'Matching is exact', p: 'A search with user_id and agent_id only returns memories that were stored with both. Decide your scheme early and keep it consistent across services.' },
    ],
  },
  {
    slug: 'portable-memory-across-models', title: 'Keeping memory portable when you change models', minutes: 3,
    summary: 'Memory should outlive any single model or framework.',
    body: [
      { p: 'Teams change models often. If memory is stored inside a prompt template or a framework-specific store, every change means migrating it.' },
      { h: 'Keep it behind an API', p: 'ContextKeeper stores facts as plain text with labels and metadata, independent of any model. Switch providers and the same retrieval call keeps working.' },
      { p: 'The pattern is identical for every provider: search, add the results to the prompt, call the model, then add the new message.' },
    ],
  },
  {
    slug: 'what-not-to-remember', title: 'What your agent should never remember', minutes: 4,
    summary: 'A short list of data to exclude by default.',
    body: [
      { p: 'Memory makes agents better and creates new obligations. Decide up front what is off limits.' },
      { list: ['Payment card numbers and bank details', 'Passwords, API keys and private keys', 'Government ID numbers', 'Anything the user asks you to forget, or that your policies prohibit'] },
      { h: 'What ContextKeeper does for you', p: 'Card-number-like strings, SSN-like patterns, private key blocks and Stripe secret keys are never stored, whatever your rules say. You can add your own exclude rules in the dashboard and delete any memory by ID.' },
    ],
  },
];
