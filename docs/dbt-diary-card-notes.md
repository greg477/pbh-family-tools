# Diary Card (dbt/): evidence basis and design decisions

For clinicians reviewing the mockup. Each claim is labelled: **Established** (published finding),
**Inference** (reasoned from findings, not tested directly), or **Practice choice** (ours, open to change).

## What the paper card is

The standard DBT diary card (Linehan, 1993, *Cognitive-Behavioral Treatment of Borderline Personality
Disorder*; Linehan, 2015, *DBT Skills Training Handouts and Worksheets*, 2nd ed.) is a weekly grid, one row
per day:

- **Front:** urges (suicide, self-harm, use) rated 0–5; actions (self-harm yes/no, alcohol, drugs,
  meds as prescribed); emotions rated 0–5; a 0–7 "used skills" code; space for therapist-added targets.
- **Back:** a checklist of skills by module, circled on the days used.
- The card is reviewed at the start of individual sessions and sets the agenda through the target
  hierarchy (life-threatening > therapy-interfering > quality-of-life behaviors). **Established** as part
  of standard DBT; see Alba et al. (2022) for the card's role in risk management.

Exact layouts vary between programs and editions. The item set in the app follows the common structure
above; the **wording is ours**. Confirm the 0–7 code wording against your program's card before use
(the codes are given from the Linehan card with high confidence; the wording is a paraphrase).

## Evidence that shaped specific features

| Feature | Basis | Label |
|---|---|---|
| Records when each row was first saved and marks rows **filled in later** (after 6 a.m. the next day) | Stone et al. (2002): with instrumented paper diaries, patients *reported* ~90% compliance but *actually* completed ~11% on time; electronic diaries reached ~94%. Back-filling is invisible on paper. | Established (pain population, not DBT). Applying it to DBT cards is **Inference**. |
| Daily, same-day entry with a calendar reminder | Retrospective reports of affect are biased; near-real-time capture is more valid (Trull & Ebner-Priemer, 2013). | Established for ambulatory assessment generally |
| Keeps the 0–7 code, so "used and helped" (5, 7) stays apart from "tried, couldn't" (3) and "used, didn't help" (4, 6) | Probst et al. (2018): days of *successful* skill use were linked to lower suicidal ideation than days of no use **or unsuccessful use**; Stepp et al. (2008): diary-card skill use predicted BPD feature change. | Established (correlational; small samples) |
| Electronic card that gets to the clinician before session | Landes et al. (2022): VA DBT providers moving to telehealth named "means to get diary card data electronically" as a needed tool. | Established need (provider survey) |
| Minimal, fast entry; clinician reviews the card in session | Rizvi et al. (2016): the DBT Coach app had good usability but a median of only 11.5 uses over treatment. Engagement with apps alone is low. | Established. That review in session is what keeps people using it is **Inference** (from behavioral contingency principles, not tested for this app). |
| Self-monitoring may be active, not just measurement | Klein et al. (2013): supported diary-card self-monitoring alone produced large improvements in binge eating (small RCT vs group DBT). | Established, single small trial. Don't over-generalize. |
| Clinician picks the card's contents | Wilks et al. (2021): of 21 DBT apps, most were built to work without a therapist and few had diary cards; content quality varied widely. | Established (app review). Clinician setup is a **Practice choice**. |

**Not known:** No dismantling study isolates the diary card as an active ingredient of standard DBT. Whether
an electronic card changes outcomes versus paper is untested as far as I found (searched PubMed; I may have
missed non-indexed work).

## Safety design

- The card is **not monitored**. A weekly send is not a risk-monitoring system, and the app says so at setup,
  on the home screen and on the plan screen. **Practice choice**, and it should stay.
- When today's suicide or self-harm urge is at or above the clinician-set threshold (default 4), or
  self-harm is marked, saving opens the person's **high urges plan**: their skills, their coaching number,
  988, 911. It informs and does not block. **Practice choice**.
- Sent cards list days at or above the threshold at the top, in red.
- Teens (under 18): the setup tells them the card goes to the clinician, not parents, and that the clinician
  will explain the limits. Adds Walking the Middle Path (Rathus & Miller, 2015). **Practice choice**: match
  this to your DBT-A confidentiality agreement.

## The weekly send (same model as ERP Practice's weekly log)

The app sends nothing by itself. Like ERP Practice's weekly log, the app writes the message and the client sends it
from their own Messages or Mail:

- A card runs from the session day through the day before the next session.
- From 5 p.m. on the card's last day until 2 days later, the home screen shows **Time to send your card** until
  it's marked sent.
- Before sending: urge to quit therapy (0-5; therapy-interfering) and an optional note.
- **Text** (default) goes to the practice's Spruce number, prefilled as in ERP Practice. The text holds one line
  per row of the card (about 1,100 characters for a full card). **Email** sends the longer day-by-day version.
  **Print or save as PDF** gives the landscape grid for the chart. Copy and the share menu are under More.
- After the text or email app opens, the app asks "Did the card send?" and stops the reminder once it's confirmed.
- A calendar file (.ics) adds two repeating reminders, "Diary card" nightly and "Diary card: send it" weekly,
  because web apps can't reliably schedule notifications without a push server.

## Hosting

Diary Card is on GitHub Pages only, never on Vercel (`dbt` is in `.vercelignore`). The Pages workflow builds one
site: ERP Practice at the root (address unchanged) and Diary Card at `/dbt/`.

Both apps share one web address, so two things in the offline code had to change:

- ERP's service worker ignores everything under `dbt/`.
- Each worker deletes only its own old caches (`erp-` or `dbt-`). Before this, either app's update would
  have erased the other's offline copy.

Client data never leaves the phone except in a card the client sends. Each app keeps its data under its
own name in the phone's storage.

**Not built:** automatic delivery to the clinician. It would need a server, a BAA-covered service, and a
different privacy promise.

## References (verified in PubMed unless noted)

- Alba MC, et al. (2022). Risk management in DBT. *Psychotherapy*, 59(2), 163–167. doi:10.1037/pst0000376
- Klein AS, Skinner JB, Hawley KM (2013). Targeting binge eating through components of DBT. *Psychotherapy*, 50(4), 543–552. doi:10.1037/a0033130
- Landes SJ, et al. (2022). Provider perspectives on delivering DBT via telehealth during COVID-19 in the VA. *Psychological Services*, 19(3), 562–572. doi:10.1037/ser0000571
- Linehan MM (1993). *Cognitive-Behavioral Treatment of Borderline Personality Disorder*. Guilford. (book; not in PubMed)
- Linehan MM (2015). *DBT Skills Training Handouts and Worksheets* (2nd ed.). Guilford. (book; not in PubMed)
- Probst T, et al. (2018). Suicidal ideation and skill use during in-patient DBT for BPD: a diary card study. *Frontiers in Psychiatry*, 9, 152. doi:10.3389/fpsyt.2018.00152
- Rathus JH, Miller AL (2015). *DBT Skills Manual for Adolescents*. Guilford. (book; not in PubMed)
- Rizvi SL, Hughes CD, Thomas MC (2016). The DBT Coach mobile application as an adjunct to treatment. *Psychological Services*, 13(4), 380–388. doi:10.1037/ser0000100
- Rizvi SL, et al. (2011). A pilot study of the DBT Coach. *Behavior Therapy*, 42(4), 589–600. doi:10.1016/j.beth.2011.01.003
- Stepp SD, et al. (2008). The effect of DBT skills use on BPD features. *J Personality Disorders*, 22(6), 549–563. doi:10.1521/pedi.2008.22.6.549
- Stone AA, et al. (2002). Patient non-compliance with paper diaries. *BMJ*, 324, 1193–1194. doi:10.1136/bmj.324.7347.1193
- Trull TJ, Ebner-Priemer U (2013). Ambulatory assessment. *Annu Rev Clin Psychol*, 9, 151–176. doi:10.1146/annurev-clinpsy-050212-185510
- Wilks CR, et al. (2021). A systematic review of DBT mobile apps for content and usability. *Borderline Personal Disord Emot Dysregul*, 8, 29. doi:10.1186/s40479-021-00167-5
