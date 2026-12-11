# AI in academia: where is the line? / AI na studiach: gdzie jest granica?

English version: `/` · Polish version: `/pl/`. Both versions save to the same sheet and show pooled results from all days.

A short anonymous survey with 15 scenarios of students using AI. Each scenario is rated as
*Clearly unacceptable* (0), *Grey zone* (0.5) or *Ethically acceptable* (1). The statements are shown in a carousel, in a new random order for each participant.

- Shared code: `survey.js`, `results.js`, `strings.js` (interface text in both languages), `items.js` (English items), `items_pl.js` (Polish items, same ids)
- `index.html`: asks for a self-chosen code, runs the carousel, and submits the answers
- `results.html`: looks up a code among **today's** answers (Europe/Warsaw time) and compares it with **all answers from all days**: the participant's mean score (0–1), their percentile rank, the overall mean and SD, a dot plot of all scores, and answer frequencies for every item sorted from most to least acceptable. The very first participant sees only their own score and can press *Refresh* later.
- `apps-script/Code.gs`: the Google Sheets back end.

## Connecting the Google Sheet

1. Create an empty Google Sheet and open **Extensions → Apps Script**.
2. Replace the contents of `Code.gs` with `apps-script/Code.gs` and save.
3. Select the `setup` function, click **Run**, and grant the permissions. This creates the `responses` sheet.
4. Go to **Deploy → New deployment → Web app**. Set *Execute as*: **Me** and *Who has access*: **Anyone**. Deploy and copy the URL that ends in `/exec`.
5. Paste that URL into `config.js` (`const SCRIPT_URL = "…/exec";`) and commit.

If you change `Code.gs` later, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.

## Data

The `responses` sheet has these columns: `timestamp | date | id | i01 … i15 | mean | order`, where `order` is the order in which the items were shown.
A code can be used only once per day. The results endpoint returns only aggregates and anonymous scores, never other participants' codes.

Item key (by id): i01–i04 intended as acceptable, i05–i08 mild grey zone, i09–i11 serious grey zone, i12–i15 clearly unacceptable.
