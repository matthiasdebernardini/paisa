// Builds a claude.ai deep-link that pre-fills a chat with: a reference for
// Paisa's transaction-search query language, the user's real account names, and
// their plain-English question. Opening the returned URL in a logged-in
// claude.ai session starts a chat ready to answer "what query should I use?".

const PREAMBLE = `I'm using Paisa, a plain-text-accounting web app, to browse my transactions.
The Transactions page has a search box with Paisa's OWN query language
(this is NOT hledger query syntax). Help me turn my question into a query I
can paste into that box.

QUERY LANGUAGE
Filter on these properties:
- account    account name on any posting (e.g. expenses:travel:airfare)
- payee      the payee / description text
- commodity  currency / commodity (e.g. USD)
- amount     a single posting amount (number)
- total      sum of the positive postings of a transaction (number)
- date       transaction date
- filename   source journal file
- note       transaction or posting comment

Operators:
- =    case-insensitive substring for text; exact for numbers; in-range for dates
- =~   regex match, e.g.  payee =~ /amazon|amzn/i
- > < >= <=   for amount, total and date

Combine clauses with AND, OR, NOT and parentheses. A bare word with no
property is treated as an account match. Dates go in square brackets and
accept natural language: [2026], [2026-04], [last month], [this year],
[2026-01-01]. Compare dates like  date > [2026-06]  or  [2026-04] AND amount > 100.

Examples:
- account =~ /travel/i
- (account = expenses:utilities OR payee =~ /pacific gas/i) AND [2026-04]
- amount > 100 AND [this year]
- payee =~ /amazon/i AND NOT account =~ /credit-card/i`;

const TRAILER = `Give me one query I can paste into the Paisa search box, then explain it in
one or two sentences. If my question is ambiguous, ask me one quick
clarifying question first.`;

// Keep the whole deep-link under a conservative ceiling. If accounts push us
// over, the language reference + question are the priority — drop accounts.
const MAX_URL_LENGTH = 8000;
const BASE = "https://claude.ai/new?q=";

export function buildClaudePrompt(question: string, accounts: string[]): string {
  const trimmed = question.trim();
  const q = trimmed || "(I'll describe what I'm looking for in the chat.)";
  const sections = [PREAMBLE];

  if (accounts && accounts.length > 0) {
    sections.push(`MY ACCOUNTS\n${accounts.join("\n")}`);
  }

  sections.push(`MY QUESTION\n${q}`, TRAILER);
  return sections.join("\n\n");
}

export function buildClaudeUrl(question: string, accounts: string[]): string {
  let url = BASE + encodeURIComponent(buildClaudePrompt(question, accounts));
  if (url.length > MAX_URL_LENGTH) {
    url = BASE + encodeURIComponent(buildClaudePrompt(question, []));
  }
  return url;
}
