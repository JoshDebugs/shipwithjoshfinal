# PM internship plan: projects and skills

Goal: make the Work, Lab and skills sections prove product-management ability, for PM intern, Founder's Office and product engineer roles at AI and fintech startups.

Scope: only the review's advice about projects and skills. Nothing below is built yet. We tick items off as we go.

**The rule for everything here:** show evidence, never invent it. A section goes on the site only when the facts behind it are real and you could defend every line in an interview.

---

## 1. Scorecard today (PM internship lens)

A 10 means a PM interviewer leans in. It shows real users, data, decisions with the options you rejected, improvement after launch, honest failures and teamwork.

### Flagships (Work)

| Project | Now | What's strong | What's missing |
|---|---|---|---|
| LazyBull | **5/10** | Live product with a clear thesis: AI on the chart, not a chatbot. 164 commits over ~12 weeks after a 2-day v1. Strategy docs and a feature spec already exist. | The site says "built in 2 days", which undersells the iteration and contradicts the live product. No users, research or metrics (no analytics installed). No failures, and the co-founder story is unexplained. "For sale" reads as "moved on". |
| Frags n Flavs | **6/10** | Real customers and revenue, with a channel split (₹32k stalls, ₹10k online). Corporate inquiries by week 4. Ran operations solo. | Timeline contradiction: "₹42k in 3 months" vs "₹42k in ~6 weeks". No unit economics (orders, average order value, margin, cost per customer). No customer insight, no rejected options, no "what went wrong", and status is unclear. |
| StarScale | **4/10** | Real clients and ₹70k. One genuine product call: spend the animation budget on one signature feature. Referrals. | No screenshots or links. Framed as craft, not product. No client discovery, scope or results for the clients. No failures. |
| Hackathons (IIT Roorkee Productathon ~4th, Ashoka 2nd) | **2/10** | Your most PM-specific credential, and team work. | Only a line inside /life: no problem, role, team or write-up. |

### The Lab (8 prototypes)

All are solo builds, and most run in demo mode with no users yet. The new pages show problem and user thinking, which helps, but nothing is validated.

| Lab project | Now | PM signal today | Fastest way up |
|---|---|---|---|
| Startup Brain | 5/10 | Measures itself against ground truth. Human approval before any action. | Run it on 2 or 3 friendly startups' real seat data and report precision against what they confirm. |
| Voice Copilot | 4.5/10 | Clear use cases, a latency target and a cost-per-hour estimate. | 5-person test in practice negotiations or mock interviews (practice sessions only, everyone consenting). |
| CrashLab | 3.5/10 | Statistical rigor, with calibration on known-fair data. | Weak fit for PM, and gambling-adjacent. Keep it in the Lab but move it down, and don't lead with it in applications. |
| NorthStar | 4/10 | Sharp problem framing (the four ways trackers fail). | 2-week diary study with 5 users: how often do they capture? |
| Trueframe | 5.5/10 | A PRD, pricing, a metrics plan and launch docs already exist. | A fake-door or waitlist test to measure demand. Link the PRD once rewritten in your words. |
| Memo | 4/10 | Careful onboarding and permission design. | TestFlight with 10 friends. Do they come back to watch day 7's story? |
| AlgoForge | 5/10 | A clear target user and learner-first design. | **Best candidate:** pilot with 20 to 30 NST classmates. Track day-7 return, problems solved and rating change. |
| After Hours | 4/10 | Clear problem: listings are scattered across sites. | Share with 20 friends in one city. Track weekly actives and clicks out to listings. |

### Skills section

**3/10 for PM.** The tool cards are strong for engineering. The thinking, design and character traits are claims without links, and there's no product toolkit: research, analytics, specs, experiments.

**Projects overall: about 5/10 for PM today.** The gap is missing evidence, not missing ability.

---

## 2. What a 10/10 PM project shows

Every flagship case study, rewritten in this order (sections show only when filled):

1. **Problem:** what's broken, for whom.
2. **Who the user is:** a specific segment, not "traders".
3. **Evidence:** interviews, data, quotes. How you know.
4. **Options considered:** two or three, each with why you didn't pick it.
5. **Decision:** what you chose and the trade-off you accepted.
6. **What I built:** the short version (what's there today).
7. **Result:** metrics with a timeframe, before and after where possible.
8. **What went wrong:** honest failures and what they taught you.
9. **What's next.**
10. **Artifacts:** links to the spec, research synthesis, teardown and dashboard screenshot.

The 10/10 set across the site:
- one deep PM case study with real users, measured changes and iteration (LazyBull)
- one business case with unit economics (Frags n Flavs)
- one team case where you played PM (Productathon)
- two written artifacts: a spec and a competitor teardown
- a skills section where every product claim links to its proof

---

## 3. Project by project

### LazyBull: 5 → 9.5 (the flagship PM story)

**Already true, not on the site:**
- v1 in 2 days, then **164 commits over ~12 weeks** (3 May to 24 July 2026). The live app grew a pricing page, a Pro tier, quant tools, learning modules, safety pages and a portfolio.
- `docs/strategy/`: research brief, north star, pricing and packaging, 90-day plan, AI roadmap, growth playbook, positioning, compliance risk.
- `docs/learn-page-plan.md`: a real feature spec, covering why it's needed, two surfaces and the v1 scope.
- A real product decision: **AI as teacher, never AI as oracle.** The ~56% direction forecaster and the 27-bot consensus were kept only as learning tools ("watch 6 bots disagree and understand why").

**Caveats:**
- The strategy docs are desk research: they mention no interviews or surveys and cite no sources.
- Some read as AI-drafted, such as `00-ranking.md` ("Strategy Tournament").
- Use them as raw material. Publish only what you'd defend line by line, in your own words.

**Site fixes (from what's already true):**
- [ ] Tagline and headline metric: "v1 in 2 days" plus "12 weeks of iteration", not "Built in 2 days".
- [ ] Add a v1 → now timeline (dates from git history).
- [ ] Add the decision: AI-as-teacher over AI-as-oracle, and what was killed and why.
- [ ] Remove "the thesis survived contact with reality" until there's data behind it.
- [ ] Co-founder: who did what.
- [ ] Decide the framing: "for sale" or "growing". The sprint below argues for "growing".

**Real-world work (the 8-week sprint):**
- [ ] **Week 1:** install PostHog. Define the funnel: sign-up → first paper trade → first AI explanation → back on day 7. Pick one north-star metric.
- [ ] **Weeks 2–3:** 15 to 20 Mom Test interviews with Indian retail options traders. Write a one-page synthesis: segments, top problems, quotes.
- [ ] **Week 4:** pick the top problem, write a one-page spec, and ship change #1.
- [ ] **Weeks 5–6:** measure, then ship changes #2 and #3.
- [ ] **Week 7:** before/after analysis, then rewrite the case study in the PM format.
- [ ] **Week 8:** publish a Sensibull teardown and the spec.

**From your answers and the pitch deck (Phase 0, done):**
- **Team:** three co-founders.
  - Shaurya Negi (CTO) built the product.
  - **You (CMO/CFO) owned the product's UI/UX flow, positioning and research.**
  - Pratham Verma (CEO) handles growth, operations and networking.
- **Users:** no measured users, but 9 people tried it and gave feedback, and one says they used it through July (see "The feedback sheet" below).
- **Timeline:**
  - **May:** the idea and a first prototype (git: 3–14 May).
  - **June:** ideation, the strategy docs and the deck.
  - **July:** the rebuild (git: 3–24 July, 141 commits).
- **Your decisions:**
  - AI as teacher, never AI as oracle. A team call.
  - Paper accounts cut from $100k to $5k, refilled every 3 days, so practice doesn't replace real decisions.
  - The graveyard: the ideation space (you and the CTO).
- **What went wrong:** too many concepts at once, with no users to choose between them.
- **The deck (current positioning):**
  - "Quant trading, without the PhD": Academy → Playground → Terminal, plus a Community.
  - **North-star metric:** learners who ship a validated strategy.
  - **The beta must prove:** activation, week-4 retention, willingness to pay and evidence quality.
  - **Pricing hypothesis:** Free, Plus ₹499 / $12, Pro ₹1,499 / $39. (The live page charges ₹399 / $19 and ₹799 / $39 a month; the case study uses the live Plus price.)
  - **Beachhead:** aspiring quants on Indian engineering campuses, reached through contests.
  - **Compliance by design:** education first, paper first, live trading only through regulated brokers.

**The feedback sheet (`LazyBull_Community_Feedback.xlsx`, 9 responses):**
- **Who:** 5 by direct text outreach (US), 4 from the Discord community. Refer to them by role only. Their names and numbers never go on the site.
- **What they said:**
  - Newcomers liked having everything in one place but hadn't explored it all, which points to onboarding and discovery.
  - An options enthusiast wanted deeper volatility tools.
  - An experienced trader was skeptical that a pro-looking terminal means profitable trading. He wants data accuracy, backtesting and execution validated.
  - An active trader said missing broker integrations stop him from using it.
  - A non-technical supporter needed it simpler.
- **This is real PM evidence.** The sheet already turns each signal into a product implication. And it confirms "too many concepts": breadth impressed people but made discovery hard.
- **Limits to state honestly:** these are opinions, mostly compliments, not Mom Test interviews about past behavior, and there's no usage data. The sprint fixes both.
- **Never publish the ~$320 a user self-reported.** It's a return claim, and your own deck's compliance rule says no return figures in marketing.

**What this changes on the site:**
- [ ] **Add an "evidence" section:** 9 early testers, what they said by role, and what you changed or plan to change because of it.
- [x] **Fix your role. This one is urgent.** Done: the role is now "Co-founder · CMO/CFO · product UX, positioning, research", and the end-to-end bullet is replaced by the three-person team split. The site says "Co-founder · full-stack · design" and "End-to-end built in 2 days". Make it "Co-founder, CMO/CFO: product UX flow, positioning, research". An interviewer who asks about the code would catch the current version.
- [ ] **Rewrite the case study around the deck, not the old "AI overlay" pitch:**
  1. problem (with the deck's sourced numbers)
  2. who it's for (three segments, with the campus beachhead first)
  3. insight
  4. options rejected (AI-as-oracle, 100k paper accounts, the full feature set)
  5. decisions
  6. north star and beta metrics
  7. what went wrong (too many concepts, no users)
  8. next (the private beta)
- [ ] **Phrase the $5k decision carefully.** Your own problem slide says 87.7% of F&O traders lose money, so "so they actually trade real money" will draw an ethics question. Frame it as making practice realistic. That matches the deck: paper first, then live only through regulated brokers.
- [ ] **Teamwork score goes up:** a three-person founding team with clear roles. Ask both co-founders before naming them on the site.
- [x] **Decided: building it, not selling.** Done on the case study, the home page's Work section and the meta description (status "live · building", 9 early testers, no buy button). The /life receipt's "FOR SALE" tag now reads "STILL BUILDING", and /now no longer offers LazyBull for sale. The rest of the change: replace "for sale", the "want to buy LazyBull?" call-to-action and the "asset, not project" stat with a "prototype → private beta" status, matching the deck. The 8-week sprint becomes the private beta.

### Frags n Flavs: 6 → 8.5

**From your answers (Phase 0):**
- **Timeline:** storefront built from 24 Feb to 29 Mar 2026 (git), launched mid-March, last sale in April (the corporate bulk order). About 6 weeks from build to launch, then about a month of selling.
- **Team:** three people. A CEO ran growth and operations. **You (CTO/CMO) built the website, designed the product and ran social media.** A sales lead handled selling. Refer to them by role only.
- **Sales:** 3 online orders and 11 stall purchases. 23 boxes sold in all. Average order value ₹1,100. The best seller was the smallest box (coffee jars, cookies, coffee pouches). Margin of ₹200–300 per box.
- **Corporate:** about 11 inquiries, 1 converted: a 15-box order in April. That's roughly a 9% conversion, and a real funnel.

**Reconciled numbers (your breakdown, now on the site):**

| Channel | Orders | Boxes | ₹ |
|---|---|---|---|
| Stalls | 7–8 | 11 | 17k |
| Website | 3 | 25 | 25k |
| Corporate | 1 | 15 | 8k |
| **Total** | | **51** | **50k** |

- The earlier "₹42k" was stalls plus website. "₹1,100" is about the average price per box (₹42k over 36 boxes).
- **Insight:** the website beat the stalls. Online orders were few but big; stall sales were frequent but small.
- **Why it stopped:** it ran inside a ~3-month college startup accelerator. You kept going for a while, then wound down when you moved to LazyBull.
- **Customers at the stalls:** with no festival on, people had no reason to buy a gift box. Companies understood straight away, since they can't find boxes in bulk anywhere.
- **The 10 lost corporate inquiries:** no follow-up. They all wanted bulk gifting.
- **What you'd change:** the execution style, the box designs and the website.

**Accuracy fixes (urgent, the site is wrong today):**
- [x] **Remove every "solo" claim (done):**
  - "ran ops" in the description
  - "Ops… all run solo for the first 6 weeks"
  - "Ops, build, and design all on one operator"
  - "₹42k in 6 weeks, solo"
  - **the skills section's "Ownership: ran the ops solo" (my error, from the old copy)**
- [x] **Fix the timeline (done):** the tagline is now "₹42k in sales" and the year is "Feb–Apr 2026".
- [x] **Fix your role (done):** "Co-founder · CTO/CMO · website, product design, social".
- [x] The case study is rebuilt on the reconciled numbers: ₹50k, 51 boxes, the evidence, what went wrong, what I learned, and the status set to "sold IRL · wound down".

**Then the PM version:**
- [ ] Unit economics, once the numbers reconcile: revenue by channel, average order value, margin per box, best seller.
- [ ] The corporate funnel: 11 inquiries → 1 order of 15 boxes. Why did the others drop off?
- [ ] **Unit economics from your records:** orders, average order value, best-selling box, gross margin per box, and stall conversion (people who stopped vs bought).
- [ ] **The channel decision as PM evidence:** why stalls before SEO, why those two locations, and what ₹32k at stalls vs ₹10k online taught you.
- [ ] **Corporate inquiries:** how many came in and what happened to them.
- [ ] **Customer insight:** who bought, why, and quotes from stall conversations.
- [ ] **What went wrong, and today's status:** what "live + sold IRL" means now.
- [ ] **Co-founder split.**

### StarScale: 4 → 6.5 (or demote it)

**From your answers:**
- **Only one real client: thehollywood.in.** The gym and the ice cream truck were not clients.
- Built booking and database systems in about 7 to 10 days, within budget. Revisions were the main pain point, chasing perfection.
- The client reported 300+ visitors.
- The domain's 60k+ all-time traffic comes from the name's age and rarity, not this site, so don't claim it as a result.
- You have a screenshot. It needs cropping before it's used, because the Google sign-in prompt in its corner shows your email.

**Open decision:** the site currently claims 3 clients, ₹70k, and "2 referrals". I won't write invented clients.
- **Recommended:** an honest single-client case study for The Hollywood.
- **Also needed:** what The Hollywood paid, and whether the gym and truck were spec or concept builds. If they were, they can be shown honestly as concepts.

- [ ] Reframe it as client discovery → scope → prioritization. The "one signature feature" rule is a prioritization decision, so name what you cut.
- [ ] Per client: the brief, constraints, what you cut and why, the result (a metric or testimonial), and a screenshot or link (with permission).
- [ ] What went wrong: scope, timelines, feedback loops.
- [ ] If none of this can be recovered, move StarScale below the Productathon. It's the weakest PM story.

### Hackathons: 2 → 7.5

- [ ] Give the **IIT Roorkee Productathon (~4th)** its own case study in the PM format. Cover the problem statement, team size, your role, what you researched in the time, what you prioritized and cut, the pitch, and the judges' feedback.
- [ ] Use **Ashoka (2nd)** as a short teamwork entry.
- [ ] At the next hackathon, take the PM role on a team of 3 or 4 and write up how you ran it.
- [ ] Show these on the home page (Work or a "competitions" strip), not only inside /life.

### The Lab

- [ ] **Validate one project with real users:** AlgoForge with NST classmates (2-week pilot, 20 to 30 users).
- [ ] **Optional:** a Trueframe waitlist test.
- [ ] **Add three short PM blocks to every Lab page,** drafted from each repo's docs and confirmed by you:
  - *Key decision*: the trade-off, the option you rejected, and why.
  - *How I'd measure it*: a north-star metric and a three-step funnel.
  - *Riskiest assumption*: and the cheapest test for it.
- [ ] **Order the Lab for PM readers:** validated projects first, CrashLab last.
- [ ] Keep the honest "where it's at" status on every page.

---

## 4. Skills section

- [ ] **New "product" card:** user research (Mom Test), analytics (funnels, cohorts, SQL), experiments (before/after), specs and PRDs, prioritization, competitive teardowns, pricing and packaging.
  - Label each one honestly with the existing daily / often / exploring tags.
  - Link each one to its proof once that proof exists.
- [ ] **Link every trait to evidence.** For example: Ownership → Frags n Flavs ops, Speed → LazyBull v1 timeline, Self-taught → /roadmap.
- [ ] **Add a collaboration trait** backed by the co-founder splits and hackathon roles.
- [ ] **Add PM tools you actually use,** as they become true: PostHog or Mixpanel, Figma, SQL, Notion or Linear, Sheets models.
- [ ] Keep the engineering cards. A technical PM who can build is the edge.

---

## 5. Site changes (when we build)

- [x] **Case-study data model (done):** optional `users`, `evidence`, `options[]` (with `chosen`), `team[]`, `timeline[]`, `results[]`, `measure` (north star and signals), `wentWrong`, `next`. Rendered in PM order on /work/[slug]. All three case studies are rewritten with what's known today:
  - **LazyBull:** complete, built from the deck, the feedback sheet and git.
  - **Frags n Flavs:** everything except the unreconciled box and order counts and average order value. Still missing: why it stopped, and what's next.
  - **StarScale:** users, options, decision and results. Still missing: evidence, what went wrong, what's next, and screenshots.
  - `artifacts[]` comes later, once the spec and teardown exist.
  - Render them in the PM order above. Empty fields don't render, so there are no placeholders.
- [ ] **Lab details:** add optional `decision`, `measure` and `riskiestAssumption`.
- [ ] **New work entry:** the Productathon case study, with the counter going from "of 03" to "of 04".
- [ ] **Skills:** the product card, evidence links and the collaboration trait.
- [ ] **Artifacts home:** the spec and teardown as pages (for example /writing), linked from the case studies.
- [x] **Copy clean-up in the case studies (done):** sentence joins left over from removed dashes read as typos, such as "Not in a side panel, not as a chatbot. embedded as an overlay" and "The middle. premium AND instant AND customizable. didn't exist."

---

## 6. Order of work

| Phase | When | What | Needs you for | Projects after |
|---|---|---|---|---|
| 0 | This week, ~1 hour | Answer the questions in section 7 | Facts and numbers only you have | No change |
| 1 | This month | Site work from what's already true: contradictions, LazyBull timeline and decision, PM-format structure, Productathon, Lab PM blocks, skills card | Reviewing drafts | ~6.5/10 |
| 2 | Dec–Feb | LazyBull sprint (interviews, PostHog, 2–3 measured changes), AlgoForge pilot | The real-world work | ~8.5/10 |
| 3 | Feb onward | Teardown and spec published, case studies v2 with real data, hackathon as PM, skills proof links | Writing in your own words | ~9.5/10 |

---

## 7. Questions for you

**LazyBull** (1–5 answered: building it, see section 3)
5a. Answered: 9 feedback responses (see section 3). Still open: how many waitlist sign-ups?
5b. Answered: roles only, no names.

**Frags n Flavs** (6–9 answered, see section 3)
9a. A three-row breakdown (stalls, website, corporate bulk), each with orders, boxes and ₹. Is ₹1,100 per order or per box?
9b. Why did it stop after April? Is it still running in any form?
9c. Why did 10 of the 11 corporate inquiries not convert?

**StarScale**
10. Can we name and link the three clients? Any screenshots or testimonials?
11. For each client: the brief, what you cut, and any result they saw?

**Hackathons**
12. Productathon: the problem statement, team size, your role, what you built and pitched, the judges' feedback?
13. Ashoka: the team and your role?

**Lab**
14. Would you run the AlgoForge pilot with classmates? Any other Lab project you'd put in front of users first?
