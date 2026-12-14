# Sleep Diary (sleep/): evidence basis and design decisions

For clinicians reviewing the app. Each claim is labelled: **Established** (published finding),
**Inference** (reasoned from findings, not tested directly), or **Practice choice** (ours, open to change).

## What the app is based on

The **Consensus Sleep Diary** (Carney et al., 2012, *Sleep* 35(2):287–302, doi:10.5665/sleep.1642) was built
by insomnia experts and revised through focus groups with good sleepers, people with insomnia and people
with sleep apnea. The core diary is written at about a third-grade reading level. The authors call it "a living
document which still needs to be tested, refined, and validated." **Established** (from the abstract, checked
in PubMed).

Morning items in the app follow the core diary: time into bed; time tried to sleep; minutes to fall asleep;
number of awakenings; total minutes awake in the night; time of final awakening; time out of bed; sleep
quality (very poor to very good); how rested (not at all to very well rested). The optional evening items
follow the expanded diary: naps, alcohol, caffeine, sleep medicine.

**Caveats:**
- The full text could not be reached from the build environment. The item wording was checked against a
  third-party transcription, not the paper's appendix. **Check the wording against your copy of the paper
  before clinical use.**
- **Licensing was not verified.** The CSD is widely reproduced, but confirm the terms before distributing it.
- The paper's evening items are filled in at bedtime. The app asks them in the morning entry so there is only
  one entry a day. **Practice choice**: it adds recall error for that day's caffeine and alcohol.

## Calculations

| Value | How the app works it out | Label |
|---|---|---|
| Time in bed (TIB) | Out of bed − into bed | Standard diary arithmetic |
| Time asleep (TST) | (Final awakening − tried to sleep) − minutes to fall asleep − minutes awake in the night | Standard diary arithmetic |
| Sleep efficiency (SE) | TST ÷ TIB | Standard diary arithmetic |
| Weekly SE | Mean TST ÷ mean TIB (not the mean of nightly percentages) | **Practice choice**. It weights long and short nights correctly. |
| Times that cross midnight | An into-bed time of 12:00 or later is the evening before; each later time is the next one after the previous one | **Practice choice** |
| Night kept the sleep window | Into bed and out of bed both within 30 minutes of the window | **Practice choice**. There's no standard tolerance. |
| Night filled in later | First saved on or after the next calendar day; marked "* later" on the graph and in the send | **Inference**: paper diaries are often back-filled (Stone et al., 2002, a pain study). |

The app refuses to save a night whose numbers don't add up (for example, time asleep below zero).

## Clinical use

- CBT-I for adolescents: a meta-analysis of 8 RCTs (599 participants) found improvements in insomnia
  severity (SMD −1.06), sleep onset latency (−0.99), total sleep time (0.50) and sleep efficiency (0.57) after
  treatment (Mei et al., 2024, *Front Public Health* 12:1413694, doi:10.3389/fpubh.2024.1413694).
  **Established**, with the usual limits of a small pooled sample.
- The diary supplies the numbers that sleep restriction and stimulus control are titrated from. The app shows
  a clinician-set sleep window on the graph and counts the nights it was kept. **It doesn't set or change the
  window**: that stays with the clinician. **Practice choice.**
- The guide warns about drowsiness, including drowsy driving, during sleep restriction. **Inference** /
  standard CBT-I caution; no source is cited in the app.
- A parent can keep the diary for a child (setup asks who fills it in). The CSD was developed with adults;
  parent report for children is **Practice choice**, not a validated use.

**Not known:** whether a phone version changes adherence or accuracy compared with the paper CSD for this
population. Not tested on a real phone yet.
