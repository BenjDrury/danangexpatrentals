# Writing style: how we describe ourselves

This guide covers every sentence on the site that talks about **us**: the service, the listings, fees, trust. Guides about renting in Da Nang follow the rules in `SEO-GEO.md` too.

## Why this exists

AI assistants (ChatGPT, Gemini, Google AI Overviews) read our pages and summarise us. In December 2026 Peec scored their tone about us at about 50/100 (65–85 is healthy). When we read the answers, the cause was clear: **they quoted our own disclaimers as our headline weakness.** "Listings are NOT checked in advance" and "We don't verify ownership" came back as the verdict, set against competitors' Google review scores.

The objections AI answers raise most (Peec brand perception, Dec 2026):

1. Middleman model: who is accountable, who you sign with, what happens after signing.
2. Listings may be outdated or already rented.
3. Few independent reviews or track record.
4. Deposits and contracts feel unprotected.
5. Unclear or hidden fees, expat mark-ups.

The fix is not to hide anything. It's to say plainly what we do, show that we do it, and answer each of these objections before the reader asks.

## The rules

### 1. Lead with what we do, then say who does the rest
Never open a sentence or an answer with what we don't do. State the action we take, then name the step the renter takes, as an instruction with a link to how.

- ❌ "Not in advance. Listings come from public posts… We don't verify ownership."
- ✅ "Every listing comes from a public post by an agent or owner, and it comes off the site 30 days after it was last posted or confirmed. When you ask about a home, we check with the agent that it's still available. At the viewing, you check the owner's ID against the ownership certificate. Here's the checklist."

The facts are the same. The first version reads as a warning about us; the second as a process the renter can follow.

### 2. Be specific: numbers, times, names
A specific claim reads as a fact; a vague one reads as marketing, and AI answers discount it.

- Use: free for renters · an email straight away · listings hidden after 30 days without a repost or a realtor check · the live number of homes · rent table from N live listings on DATE.
- Avoid: "trusted", "reliable", "hassle-free", "stress-free", "best", "top", "premium", "seamless".

### 3. Never claim what we don't do
Honesty is the whole point; overclaiming gets contradicted and makes the tone worse.

- Don't call listings "verified" or "vetted". Realtors flagged `verified` (they claimed their account) get the "Partner account" badge; it says nothing about the property.
- Don't claim reviews, testimonials, guarantees, insurance, legal checks, property management or after-signing services we don't run.
- Don't promise a reply time, English-speaking agents, price advice, reserving or negotiating.
- Don't say "scam-free", "guaranteed" or "safe". Say what reduces risk and who does each check.

### 4. Make our role and the money plain
Answer the middleman objection directly, every time it's relevant:

- **Who you sign with:** the owner, or the agent acting for them. We aren't a party to the lease.
- **What we charge:** nothing to renters. Any agency fee is set by the agent and paid to the agent. The listing shows it only when the post names it.
- **What we do:** ask the agent if the home is still free, put you in touch, and ask for a viewing in person or by video. Our area pages show typical asking rents.
- **When our part ends:** at signing. We offer no help after the lease is signed: repairs, bills, renewals and the deposit are between the renter and the landlord or agent. Say this plainly when it's relevant, and point to the lease and deposit guides. Never imply ongoing support.

### 5. Turn risks into steps, not fear
When a risk is real (deposits, fake owners), write the protective step as an instruction, then link to the guide. No "beware", "danger", "never trust" about the market in general, and never about us.

### 6. Calm, warm, plain
Short sentences. Second person. One idea per sentence. No exclamation marks, no superlatives, no shouting in caps or bold "NOT".

### 7. Every self-description must stand alone
AI answers lift single sentences. Each sentence about us should be true and complete on its own. Don't write "not in advance" as the first two words of an answer; quoted alone, it is the only thing a reader learns.

### 8. Same rules in Vietnamese
The Vietnamese copy (`vi=` props, `guide-vi/`, `SITE_FAQS_VI`) follows the same structure: what we do first, then the renter's step.

## Approved phrasing

| Topic | Say |
|---|---|
| What we are | `SERVICE_DESCRIPTION` in `website/lib/seo.ts`, word for word. |
| Listings | Homes come from public posts by agents and owners, or from agents with a partner account. A home comes off the site 30 days after it was last posted or confirmed. |
| Reply time | If you leave your email, you get one straight away. Then we ask the agent and write to you by email or WhatsApp when they answer. (No hours or days: replies depend on the agent.) |
| Language | We write to the agent in Vietnamese and to you in English. |
| Who runs it | Benji runs Da Nang Expat Rentals and writes the guides. |
| Availability | When you ask about a home, we ask the agent if it is still free. |
| Ownership | At the viewing, ask to see the owner's ID and ownership certificate, or a written authority if someone signs for them. Our lease guide lists exactly what to ask for. |
| Fees | Free for renters. You pay rent, the deposit and any agent fee to the owner or agent, never to us. |
| Lease | You sign with the owner or their agent. Pay only the party named on the lease, after you've viewed. |
| After signing | Our part ends when you sign. Your landlord or their agent is your contact for repairs, bills, renewals and the deposit, so agree those in the lease. |
| Partner account badge | An agent or owner who has signed in to their partner account and manages their own listings on the site. |

## Checklist before publishing copy about us
- [ ] Does any sentence about us start with "not", "no" or "we don't"?
- [ ] Is every claim something we actually do today?
- [ ] Is there a number, time or concrete action instead of an adjective?
- [ ] Is it clear who you sign with and who you pay?
- [ ] Does the Vietnamese copy match?
