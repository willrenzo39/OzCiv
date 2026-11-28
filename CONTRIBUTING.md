# Contributing to OzCiv

Thanks for helping. OzCiv lives or dies on whether its numbers can be trusted, so the most valuable contribution is telling us where we are wrong.

## Ways to help

| You want to…                                          | Do this                                                                         |
| ----------------------------------------------------- | ------------------------------------------------------------------------------- |
| Report a wrong or missing number, badge or place name | Open an issue with the **Data correction** form. Include a link to your source. |
| Report something broken                               | Open an issue with the **Bug report** form.                                     |
| Suggest a feature, layer or dataset                   | Open an issue with the **Idea** form, before writing any code.                  |
| Fix a bug, a typo or an accessibility problem         | Open a pull request (see below).                                                |
| Report a security problem                             | Follow [`SECURITY.md`](SECURITY.md). Do not open a public issue.                |

## Ground rules

- **Talk before big changes.** New datasets, layers, badge rules, design changes and new dependencies are decided against the plan in [`docs/PLAN.md`](docs/PLAN.md), and some of them are frozen. Open an issue first, so nobody spends a weekend on a pull request that can't be merged.
- **Every number needs a source.** Data must come from an openly licensed public source, with a link, and must keep that source's attribution. We don't accept modelled or estimated figures unless they are labelled as estimates.
- **Use the project's words.** [`docs/GLOSSARY.md`](docs/GLOSSARY.md) defines the terms used in code, tests and docs (region, hex, territory, seat hex, yield, badge and so on).
- **Respect Country.** Use restored or dual place names where they exist (Uluru, K'gari, Kati Thanda–Lake Eyre). Avoid colonial framing such as "frontier" or "unclaimed". The Indigenous population share is shown as a plain statistic and never drives a badge.
- **Keep it original.** Hexes and yields are a genre convention, but no artwork, icons or layout may be copied from the Civilization games or any other game.

## Pull requests

1. Fork the repository and create a branch from `main`.
2. Make your change, with a test where it changes behaviour.
3. Run the checks below. All of them must pass.
4. Open a pull request that says what changed and why, and links the issue it closes (`Fixes #12`).

A maintainer reviews every pull request, may ask for changes, and does the merge. Small, focused pull requests are reviewed fastest.

### Checks

Site (Node.js 22):

```bash
npm ci
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e   # after the build; run `npx playwright install chromium` once first
```

Pipeline ([uv](https://docs.astral.sh/uv/)):

```bash
uv run --project scripts pytest scripts/tests
```

## Licence

OzCiv's code is under the [MIT licence](LICENSE). By opening a pull request, you agree that your contribution is released under that licence too.
