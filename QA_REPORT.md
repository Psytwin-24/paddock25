# QA report

Build: paddock25 working site, 2 December 2026.
Scope: Italy-first rewrite of the website. Local test only, nothing published.

## 1. What was tested

| Area | Method | Result |
| --- | --- | --- |
| Static render | `python3 server.py 8123`, then `curl` each page and asset | All 7 pages, CSS and JS return 200 |
| Plain static render | Same files over `python3 -m http.server` | Pages and assets return 200; `POST /api/preview-signup` returns 501, and the form falls back to local storage with the correct message |
| Internal links | Script extracted every `href="*.html"` and checked the target file exists | No broken page links |
| Anchors | Checked every `page.html#fragment` against ids on the target page | No broken anchors |
| Element ids used by JS | Extracted all 46 `getElementById` calls and matched them to page markup | All present on the intended page |
| Duplicate ids | Per page scan | None |
| Desktop layout | 1440 px and 1280 px viewport, full page screenshots | No horizontal overflow, no wrapped navigation |
| Laptop layout | 1180 px, 1121 px | No overflow |
| Tablet layout | 1024 px, 768 px | No overflow, navigation becomes the menu below 1120 px |
| Phone layout | 390 px with mobile emulation, device scale 3 | No overflow on any page |
| Navigation | Open menu, check `aria-expanded`, press Escape | Opens, closes, focus returns, `aria-expanded` resets |
| Tabs | Click each tab, then ArrowRight, Home and End | Panel switches, roving tabindex and `aria-selected` correct |
| Form, empty submit | Click submit with no input | 3 fields marked `aria-invalid`, inline messages, summary alert, focus moves to first invalid field |
| Form, bad email | Entered a malformed address | Specific message about the missing @ or domain |
| Form, valid submit | Filled all fields | Stored in local storage with reference and `previewOnly: true`, success message shown |
| Second form | Same tests on the founder briefing form | Independent error ids work, no cross talk with the home form |
| Server receive | `POST /api/preview-signup` with valid and invalid bodies | 200 with reference, 422 for missing fields, line appended to `preview-submissions.jsonl` |
| Model maths | Recomputed all defaults independently in Python | Values on the page match the formulas to the euro |
| Model interaction | Moved the car holding period from 5 to 3 years | Break-even exit falls from EUR 136,559 to EUR 125,806 |
| Copy rules | Grep for em dash and plus sign in visible text | None |
| Indexing | Checked meta robots | No noindex directive; the site is prepared for public launch |
| Accessibility structure | Automated scan at 390 and 1440 | No unlabeled inputs, no empty links, no SVG without a title or aria-hidden, no duplicate ids, exactly one h1 per page |

Screenshots are in `qa/`:

- `home-desktop.png`, `home-mobile.png`
- `collector-cars-desktop.png`, `income-property-desktop.png`
- `research-method-desktop.png`, `method-mobile-tabs.png`
- `founder-contact-desktop.png`
- `car-case-desktop.png`, `car-case-mobile.png`
- `property-case-desktop.png`, `property-case-mobile.png`
- `form-validation.png`, `form-success.png`, `nav-mobile-open.png`

## 2. Defects found and fixed

All were reproduced before the fix and re checked after.

1. Car carrying cost snapped from 48,000 to 50,000 because the slider step did not include the default. Every car figure was therefore wrong by a small amount. Step changed to 1000.
2. Header overflowed its container by 130 px at 1440 px. Measured with the browser, not by eye. Fixed by removing the redundant stage label from the wordmark, tightening nav spacing and moving the menu breakpoint to 1120 px.
3. Primary CTA missing from the open mobile menu, caused by a later rule overriding the media query. Selector specificity fixed.
4. Scenario figures overflowed their cards and overlapped the next card. Scenarios now stack inside the model panel.
5. Asset artwork was inset by the browser's default figure margin. Reset to zero.
6. Comparable table clipped its confidence column. Tables inside a split can now shrink.
7. Long cost lines collided on phones. Rows stack below 560 px.
8. Three of five tabs were hidden with no scroll cue on phones. The tab strip wraps below 760 px.
9. SVG callout labels were illegible and overlapping at phone size. Removed; captions kept.
10. Paired sliders had labels and values wrapping into each other. Label and value now stack within each control.
11. A gap cell appeared in the phone metrics grid. The last cell no longer spans columns.

## 3. Accuracy check of the displayed figures

Car case, defaults, verified independently:

- car capital 90,000 plus 5,000 plus 7,000 equals 102,000
- ownership 5,000 times 5 equals 25,000
- total invested 127,000
- break-even gross exit 127,000 divided by 0.93 equals 136,559
- flat exit 90,000, sale cost 6,300, net loss 43,300
- 5 percent fall a year, gross 69,640, net loss 62,235
- 8 percent growth a year, gross 132,240, net loss 4,017

Property case, defaults, verified independently:

- total venue capital 590,000 plus 360,000 equals 950,000
- outside equity 950,000 minus 280,000 equals 670,000
- year 3 revenue 184,422 and EBITDA 50,980
- exit cash 635,392 against 670,000 of equity equals a loss of 34,608
- equity IRR minus 1.06 percent and multiple 0.95

The static text in the pages, the tables and the JavaScript agree.

## 4. Known limitations

- The founder biography is a labelled placeholder. No experience or credential is claimed.
- There is no production backend. Forms are local only, as the brief requires for this stage.
- The models do not include income tax, VAT, currency movement or repairs above the reserve. The property model includes illustrative bank debt; the car model does not. Each exclusion is stated on the page.
- The car case loses money in a flat market. This is intended and explained on the page, because ownership and sale costs exceed a flat exit.
- The property case shows an equity loss at the advertised price and assumed exit. This is intended and stated at the top of the page.
- Numbers are indicative. Every case is simulated and labelled as such.
- Tested in Chrome 158 on macOS. The CSS uses widely supported features, but Safari and Firefox were not exercised in this run.

## 5. How to reproduce

```sh
cd paddock25/site
python3 server.py 8000
```

Then open http://localhost:8000 and check:

1. Each page at a narrow window and a wide window.
2. The menu button below 1120 px wide, including Escape.
3. Submit the home form empty, then with a malformed email, then valid.
4. Move each slider on both example pages.
5. Switch tabs on the research method page with the mouse and the keyboard.
6. Confirm `preview-submissions.jsonl` gains one line per valid submission.

To re run the automated checks used here, a headless Chrome instance and CDP script are needed; the scripts were temporary and are not part of the deliverable. The screenshots in `qa/` are the retained evidence.