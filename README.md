# paddock25 working site

A static website for paddock25, a proposed platform for fractional exposure to independently vetted collector cars, with income producing hospitality property in Europe as a second strategy.

Stage: pre launch. No offers, no payments, no identity checks, no secondary trading, no assets owned. Italy is the working assumption for the first assets, with the first property in Monferrato, Piedmont.

## Run it

No build step, no dependencies, no CDN assets.

Option 1, plain static server:

```sh
cd paddock25/site
python3 -m http.server 8000
```

Open http://localhost:8000

The pages render fully. Form submissions validate and save to this browser's local storage. The optional network post is skipped because there is no endpoint.

Option 2, static server with a local receiving file:

```sh
cd paddock25/site
python3 server.py 8000
```

Open http://localhost:8000

This serves the same files and also accepts `POST /api/preview-signup`, appending each submission to `preview-submissions.jsonl` beside `server.py`. The success message tells you which path was used. Standard library only, Python 3.8 or newer. The endpoint name is internal and does not appear in page copy.

Opening `index.html` directly from the file system also works, but the optional post is skipped by design.

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Home, proposition, evidence standard, boundaries, updates form |
| `collector-cars.html` | Cars strategy, cost stack, risks, liquidity |
| `example-collector-car.html` | Interactive car case, simulated |
| `income-property.html` | Property strategy, net income, risks, liquidity |
| `example-income-property.html` | Interactive property case, simulated |
| `research-method.html` | Comparables, freshness, model limits, verification, confidence labels |
| `founder-contact.html` | Founder, open decisions, briefing form, contact routes |

Supporting files:

- `styles.css` design system, no external fonts
- `site.js` navigation, tabs, validation, two financial models
- `server.py` optional local server and demo form receiver
- `DECISIONS.md` choices made and why
- `HOSTING_NOTES.md` current domain redirect, cutover and rollback
- `QA_REPORT.md` what was tested and what failed
- `qa/` screenshots

## Forms

Both forms collect a name, an email and a category.

- Validation runs on submit, shows an inline message per field and a summary alert, and moves focus to the first invalid field.
- A valid entry is stored in `localStorage` under `paddock25.preview.submissions` with a reference, a timestamp and `previewOnly: true`.
- Nothing is emailed, and no third party is contacted.
- With `server.py` running, the entry is also appended to `preview-submissions.jsonl`.

### What a production receiving system needs

This build deliberately stops short of a live signup service. A real one would need, at minimum:

1. An HTTPS endpoint that accepts only `POST`, validates every field on the server, and rejects oversized bodies.
2. Durable storage with a defined schema, encrypted at rest, plus a backup and export route.
3. A consent record: what the person agreed to, the exact wording, a timestamp, and the page and referrer.
4. Double opt in for any mailing list, with a one click unsubscribe link in every message.
5. Spam and abuse control: rate limiting, a bot check, and a blocklist. A public form with no limit will be found.
6. Delivery: either a CRM or mailing platform integration, or an email notification to the founder with a retry queue.
7. Access control and audit logging, so only named people can read submissions.
8. A retention and deletion policy, and a published privacy notice naming the data controller.
9. Error handling the user can see, and monitoring so a silent failure is noticed.
10. A test mode, so the founder can submit without polluting real records.

Until those exist, the forms must stay local only and must keep saying that entries are saved in this browser.

## Editing the numbers

The two example pages are calculators. Default values live in two places:

- the `value` attributes of the range inputs in the HTML, which set what a visitor first sees
- the fallback defaults in `site.js`, used only if an input is missing

If you change a default, change both, and update the static text and tables that quote the result. The figures currently quoted are:

Car case: car capital EUR 102,000, ownership cost EUR 25,000, total invested EUR 127,000, break-even exit EUR 136,559, outcomes of a EUR 62,235 loss, a EUR 43,300 loss and a EUR 4,017 loss at five years. Break-even needs about 8.7 percent annual growth.

Property case: total venue capital EUR 950,000, outside equity EUR 650,000, year 3 revenue EUR 184,422, year 3 EBITDA EUR 50,980, five-year pre-tax equity IRR minus 1.06 percent, equity multiple 0.95, and an equity loss of about EUR 34,608 on EUR 670,000. Exit scenarios at EUR 620,000, EUR 820,000 and EUR 1,050,000.

## Copy rules used

- No em dashes and no plus signs in site copy.
- Currency written as EUR 90,000, ranges as "3 to 4".
- Every simulated figure is labelled simulated or illustrative.
- No photographs. All artwork is inline SVG drawn for this site.
- No claim of ownership, partnership, insurance, custody or regulatory authorisation.

## Accessibility

- Skip link on every page.
- One `h1` per page, ordered headings below it.
- Every input and select has a visible label, and errors are linked with `aria-describedby`.
- Invalid fields set `aria-invalid`, and the summary is an `aria-live` region.
- Tabs follow the ARIA pattern: arrow keys, Home and End, and `aria-selected` with roving tabindex.
- The mobile menu sets `aria-expanded`, closes on Escape and returns focus to the toggle.
- Diagrams are inline SVG with `title` and `desc`, or labelled with `role="img"` and `aria-label`.
- Motion is reduced when the operating system asks for it.

## Known limits

- The models are simplified. They do not model income tax, VAT, currency movement or repairs above the reserve. The property model includes illustrative bank debt; the car model does not.
- The founder biography is a labelled placeholder pending approved wording.
- The forms have no production backend.
- No deployment is performed by this project; DNS and hosting are handled separately.

See `DECISIONS.md` and `QA_REPORT.md` for the detail.