# Behavior Card (behavior/): evidence basis and design decisions

For clinicians reviewing the app. Each claim is labelled: **Established** (published finding),
**Inference** (reasoned from findings, not tested directly), or **Practice choice** (ours, open to change).

## What it is

Two records in one app, both kept by the parent:

1. **Home goals and parent practice.** Up to 4 home goals, each yes/no or a count with a maximum, plus the
   parenting skills practised that day. The skill labels follow *Helping the Noncompliant Child*
   (McMahon & Forehand, 2003): special play (minutes), attending and praise, ignoring, clear instructions,
   time-out (count), standing rules. The labels are **ours**; the skills are from the program.
2. **School daily report card (DRC), optional.** Up to 5 targets, rated Y/N for each part of the school day by
   the teacher on a printed card. The parent enters the marks; the app works out the day's percentage and
   the reward tier earned.

## Evidence

| Feature | Basis | Label |
|---|---|---|
| School DRC | RCT, 213 students in grades K–7 with ADHD and an IEP: a DRC built from IEP goals reduced classroom rule violations and teacher-rated ADHD symptoms and impairment, compared with school as usual. Academic ratings and IEP goal attainment did not differ. (Fabiano et al., 2025, *J Consult Clin Psychol* 93(7):484–499, doi:10.1037/ccp0000959) | **Established** |
| Parent training plus DRC as the first step | SMART trial, N = 146, ages 5–12: starting with low-dose behavioral treatment (8 group parent-training sessions plus a teacher-run DRC) led to fewer observed classroom rule violations than starting with methylphenidate, and to better parent attendance. (Pelham et al., 2016, *J Clin Child Adolesc Psychol* 45(4):396–415, doi:10.1080/15374416.2015.1105138) | **Established** |
| Daily parent record reviewed each session | Standard in behavioral parent training; the session review is what makes the record worth keeping | **Inference** (behavioral contingency principles), not tested for this app |
| Reward tiers by percentage of Y (default 80% = big reward, 60% = small reward) | Tiered rewards by percentage are common in DRC practice | **Practice choice**; set the tiers for each child |
| A school day with no card scores 0%, or is not counted | Clinician chooses in setup | **Practice choice**. 0% keeps "lost the card" from being a way out; not counting is gentler. |
| Score = share of Y among the boxes filled in | Blank boxes (absent, period skipped) are left out rather than counted as N | **Practice choice** |
| Rewards are not printed on the teacher's card | Rewards are delivered at home | **Practice choice** |

**Not known:** whether a parent-entered phone record changes DRC fidelity compared with the paper card
coming home. The teacher still marks paper; the app does not contact the school. Not tested on a real phone.
