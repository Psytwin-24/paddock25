# Decisions

Project: paddock25 working site. Date: 2 December 2026.
Scope: Italy-first rewrite of the website. No publication, DNS change, git push or external message.

## 1. Structure

Decision: a multi page static site, not a single scrolling page.

Pages:

- `index.html` Home
- `collector-cars.html` Collector Cars strategy
- `example-collector-car.html` interactive example, simulated case 01
- `income-property.html` Income Property strategy
- `example-income-property.html` interactive example, simulated case 02
- `research-method.html` underwriting explainer with tabs
- `founder-contact.html` founder, open decisions, briefing form

Reason: the evidence standard is easier to judge when each strategy and its example have their own address. A single page would have buried the risk and liquidity sections below several screens of content.

The example cases are separate pages because the brief asks for one interactive illustrative asset page per strategy. They are linked from both the strategy pages and the footer.

## 2. Reuse of the stalled run

The previous run left `index.html`, `styles.css` and `site.js`. All three were read in full and judged usable:

- `styles.css` is a complete original design system: tokens, layout, cards, tables, model panels, sliders, scenario cards, ownership diagram, form states, print styles and responsive breakpoints.
- `site.js` already implemented the mobile navigation, client side form validation with local storage, accessible tabs, and two working financial models.
- `index.html` was finished and consistent with both.

Decision: extend, do not rewrite. Work added:

- six new pages that use the existing components
- `server.py`, an optional standard library development server that also receives demo form posts
- small, documented fixes listed below

## 3. Fixes to the inherited code

Each fix was reproduced before it was changed.

1. Car carrying cost snap. The range input had `step="5000"` with a minimum of 20,000, so a default of 48,000 was silently rounded to 50,000 by the browser. Step changed to 1000. Every figure on the page now matches the written assumptions.
2. Field error lookup. Validation found the error element by field name, which breaks when a second form appears on the same page. It now uses the field id. The home form is unchanged in behaviour.
3. Mobile menu CTA. A later `.nav .nav-cta { display: none }` rule overrode the menu rule, so the primary CTA never appeared in the open mobile menu. Specificity fixed and the button now uses the brass primary treatment rather than the inherited link colour.
4. Header crowding. At 1440px the five navigation items and two header buttons wrapped onto two lines. The duplicate primary CTA in the header was removed, leaving one header CTA. The nav switch to the mobile menu moved from 940px to 1060px, and the compact nav rules apply up to 1200px.
5. Scenario layout. Three scenario cards inside the asset panel were too narrow for their figures. Inside `.model-panel` they now stack in one column.
6. Figure margin. `.asset-figure` inherited the browser default figure margin, which inset the artwork and shrank it. Margin reset to zero.
7. Table fit. Tables inside a two column split had a 560px minimum width, which clipped the confidence column. Split tables can now shrink, and on phones tables fit the viewport rather than scrolling sideways.
8. Breakdown rows. Long labels and values collided on phones. They stack below 560px.
9. Tabs on phones. The horizontal tab strip hid three of five tabs with no scroll cue. It wraps below 760px.
10. SVG callouts. Small annotation labels were illegible at phone size and overlapped the drawing. They were removed; the drawings keep their footer captions.

## 4. Financial model assumptions

The models are illustrative calculators, not forecasts. Defaults:

Car case 01, a Ferrari 328 GTS:

- European left-hand-drive candidate, 1985 to 1989
- buyer-paid acquisition ceiling EUR 90,000
- inspection, transport and transfer EUR 5,000; baseline service and initial contingency EUR 7,000
- car capital EUR 102,000
- annual ownership cost EUR 5,000: storage 1,800, insurance 900, maintenance reserve 2,300
- sale costs 7 percent, default hold 5 years
- exit scenarios compound at minus 5 percent, flat, and plus 8 percent a year

Result at defaults: total invested EUR 127,000, break-even gross exit EUR 136,559, and net outcomes of a EUR 62,235 loss, a EUR 43,300 loss and a EUR 4,017 loss. Break-even needs about 8.7 percent annual growth.

Decision: the car produces no operating income and loses money in a flat market by design. Carrying costs and sale costs exceed a flat exit. The page states that plainly.

Property case 02, the Penango vineyard estate in Monferrato:

- six advertised guest apartments, purchase ask EUR 590,000
- total venue capital EUR 950,000: 55,000 closing and diligence, 85,000 accommodation readiness, 105,000 event works, 45,000 contingency, 70,000 opening reserve
- illustrative bank debt EUR 280,000 at 5.75 percent over 15 years; founder equity EUR 20,000; outside equity at close EUR 650,000, or EUR 930,000 if bank debt is unavailable
- base case 6 weddings in year 1, 9 in year 2, 12 a year from year 3
- ADR EUR 130, stabilized occupancy 40 percent, wedding fee EUR 6,000 including two nights
- gross exit EUR 820,000 at the end of year 5

Result at defaults: five-year pre-tax equity IRR minus 1.06 percent, equity multiple 0.95, and an equity loss of about EUR 34,608 on EUR 670,000 of equity.

Decision: show the loss at the advertised price and assumed exit. The base case services its debt but does not return the equity. Event use approval, licensed inventory, booking history and independent capex quotes all remain unverified, and the page says so.

## 5. Italy

Italy is the working assumption for the first assets, with the first property in Monferrato, Piedmont. It is an assumption, not a decision. Every page that names it also says so, and the footer repeats that the entity, asset locations and investor jurisdictions are unconfirmed.

No specific estate is presented as owned. The Penango case is an advertised asking price under review, not a completed purchase.

## 6. Imagery

No photography. All visuals are original inline SVG drawings made for this site: a coupe side elevation, a residential building elevation, a monogram plate and a CSS ownership diagram. Each carries a caption saying it is not a photograph and not a specific asset.

Reason: the brief excludes web photography, and licensed photography of a car the platform does not own would imply a relationship that does not exist.

## 7. Founder page

The founder section names Safwan Khalid and states the stage, the premise and the open decisions. It does not state a track record, employer history, licence or prior fund experience.

Decision: a labelled placeholder, "Founder background, pending approval", explains that a biography will be added once the founder approves the wording and supplies evidence. No credential was invented to fill the page.

Contact routes are a table: forms open and demo only, public email not published, telephone not published, onboarding not available.

## 8. Forms

Both forms collect name, email and a category. The home form asks for interest category; the founder page asks "You are" with investor and partner categories.

Decision: submissions are stored in the browser under `paddock25.preview.submissions` and, when the optional local server is running, appended to `preview-submissions.jsonl`. Nothing is emailed. The success message says which of the two happened.

Production would need a real endpoint, server side validation, spam control, a consent record, a retention policy and access control. This is written up in `README.md`.

## 9. Copy rules

No em dashes and no plus signs in site copy. Currency is written as EUR 90,000, ranges as "3 to 4".

## 10. Version control and publication

No git branch was created, no commit was pushed and nothing was published. The working site is the folder `paddock25/site`. The workspace is shared with the underwriting and capital commands, so changing branches or publishing from it would risk other work.

`paddock25.com` was only read, never changed. See `HOSTING_NOTES.md`.