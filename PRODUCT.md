# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Primary: internship recruiters and hiring managers** for IT and cybersecurity roles. They usually arrive from LinkedIn, a resume link, or a job application. They skim fast, often on a phone, and decide in a minute or two whether Andre is worth an interview.

Other visitors (ODU professors, honors college staff, boxing club members) are welcome but are not who the site is designed for.

## Product Purpose

andrebeckwith.com is the personal portfolio of Andre Beckwith, Jr., a sophomore cybersecurity student at Old Dominion University (minor in Data Science). It shows real proof of his skills and character so recruiters can quickly trust him.

Success means a recruiter **opens his resume** or **goes to his LinkedIn**. Those are the two main actions. Email and GitHub are supporting links.

## Positioning

He is a cybersecurity student who already has real proof: Security+ earned on the first try, hands-on labs he can explain step by step (Azure Sentinel SIEM honeypot, solo Active Directory lab, CornerLink client-server app), and real leadership as President and Founder of the ODU Boxing Club (100+ members) and a boxing coach. He explains his work honestly, including its limits. Cyber skills plus leading and coaching people is the mix another student can't copy.

## Operating Context

- Visitors usually come from LinkedIn, the resume, or an application, and often on a phone.
- The resume PDF lives at the site root (`Andre-Beckwith-Resume.pdf`) and opens in a new tab.
- Hosted on Vercel at andrebeckwith.com. Public repo: github.com/andrebeckwith07/andre-portfolio.
- Andre edits the words himself in `content.js` and runs the site locally on Windows.

## Capabilities and Constraints

- One-page site in plain HTML, CSS, and JavaScript. No build step, nothing to install.
- All words live in `content.js`. `main.js` builds the page from it. Keep this split so Andre can edit text without touching layout code.
- Sections to keep: hero, resume, about and skills, projects, certifications and honors, experience, leadership, galleries ("Beyond the classroom"), contact.
- Mini Monarch (`monarch.js`), the original little boxer who follows the visitor down the page, is part of the site.
- Videos are compressed copies in `assets/videos`. Full-size originals stay off GitHub.
- Undecided: boxing flyers for the galleries have not been provided yet.

## Brand Commitments

- Voice: casual, direct, plain language at about an 8th-grade level. No em dashes.
- Only claim facts from Andre's background notes. Security+ counts as earned. AWS Cloud Practitioner and AZ-900 show as "in progress" only. The only minor listed is Data Science.
- Never name the IoT project teammates publicly.
- Inspiration sites (Miles Johnson, Joshua Foate) are for ideas only. Never copy their code, text, design, or images.
- Visual direction: Andre said nothing is off limits and he wants the site to look **different**, not generic or AI-made. The current look (navy, light blue, gold, terminal hero, stat chips) is evidence to learn from, not a requirement.

## Evidence on Hand

- Resume: `Andre-Beckwith-Resume.pdf`, plus `assets/images/resume-page-1.png` for phones.
- Headshot: `assets/images/headshot-crop.jpg`.
- Project images: `assets/images/siem-attack-map.jpg`, `cornerlink.png`, `ad-lab-solo.png`, and covers for the IoT and robotics projects.
- SIEM lab numbers (from its GitHub README): 36,000+ failed logins caught, 195K events, 54,000-row geo watchlist.
- Boxing club photos and Training Day flyers in `assets/images/boxing/`.
- Videos: two Fox 5 clips and the high school salutatorian speech, in `assets/videos/`.
- Not available, do not make up: testimonials, recruiter quotes, internship offers, client counts for Monarch Boxing, or numbers not listed above.

## Product Principles

1. Resume and LinkedIn first. Every part of the page should make it easy to get to one of them.
2. Proof over claims. Show the lab, the screenshot, the number, or the certificate instead of describing a quality.
3. Fast to skim. A recruiter should get the story in one minute on a phone.
4. Honest and specific. Say what he actually did, including limits, in plain words.
5. Show the whole person. The boxing and leadership support the cyber story instead of competing with it.

## Accessibility & Inclusion

No special requirement was given. Keep the page readable on phones, keyboard friendly, and with good contrast and alt text, since recruiters use all kinds of devices.
