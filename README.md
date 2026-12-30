# Fieldkit by CydeWork Labs

**[Try all 20 tools](https://www.cydeworklabs.com/fieldkit/) · [Download the full kit](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit.zip)**

Decide which invoice needs attention, spot a test that ran on the wrong commit or compare two backup manifests. Work locally in a browser or terminal. No sign-in, API key, runtime dependencies or file upload required.

## Pick one tool

The browser links open individual tools. Each ZIP contains just that check with its own browser interface and Node CLI. Extract the folder and open **index.html**. The single-tool packages work independently of npm.

### Business

Tool | What it checks | Offline copy
---|---|---
[Invoice follow-up](https://www.cydeworklabs.com/fieldkit/invoices/) | Separate overdue balances from disputed invoices and credits. | [invoices.zip](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-invoices.zip)
[Payout reconciliation](https://www.cydeworklabs.com/fieldkit/deposits/) | Compare processor batches with the net deposit received. | [deposits.zip](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-deposits.zip)
[Missing evidence](https://www.cydeworklabs.com/fieldkit/receipts/) | Check missing records, reused receipts and splits that do not add up. | [receipts.zip](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-receipts.zip)
[Renewal calendar](https://www.cydeworklabs.com/fieldkit/renewals/) | See notice dates and how much the next price changes annual spend. | [renewals.zip](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-renewals.zip)
[13-week cash timing](https://www.cydeworklabs.com/fieldkit/cash/) | Find the first short week if customer payments arrive late. | [cash.zip](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-cash.zip)
[Job margin](https://www.cydeworklabs.com/fieldkit/margin/) | Compare the original quote with actual revenue and labor. | [margin.zip](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-margin.zip)
[Quote follow-up](https://www.cydeworklabs.com/fieldkit/quotes/) | Find open proposals worth reviewing before they expire. | [quotes.zip](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-quotes.zip)
[Lead channel yield](https://www.cydeworklabs.com/fieldkit/leads/) | Account for lost proposals and acquisition effort by channel. | [leads.zip](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-leads.zip)
[Scope change register](https://www.cydeworklabs.com/fieldkit/scope/) | Find work that lacks recorded approval before it consumes capacity. | [scope.zip](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-scope.zip)
[Customer reply queue](https://www.cydeworklabs.com/fieldkit/support/) | Prioritize waiting customers by promised response deadline. | [support.zip](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-support.zip)

### Developers

Tool | What it checks | Offline copy
---|---|---
[Patch evidence](https://www.cydeworklabs.com/fieldkit/evidence/) | Check that each acceptance test failed on base and passed on the intended change. | [evidence.zip](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-evidence.zip)
[Maintainer queue](https://www.cydeworklabs.com/fieldkit/triage/) | Find neglected pull requests and distinguish the next person to act. | [triage.zip](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-triage.zip)
[Reproduction checklist](https://www.cydeworklabs.com/fieldkit/repro/) | Return specific gaps in structured issue reports. | [repro.zip](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-repro.zip)
[Review coverage](https://www.cydeworklabs.com/fieldkit/ownership/) | Locate code areas with thin human review coverage. | [ownership.zip](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-ownership.zip)
[Review capacity](https://www.cydeworklabs.com/fieldkit/workload/) | Estimate weekly completions needed to clear an open queue. | [workload.zip](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-workload.zip)
[Archive verification](https://www.cydeworklabs.com/fieldkit/archive/) | Compare two file inventories and flag missing or changed objects. | [archive.zip](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-archive.zip)
[Cloud credit runway](https://www.cydeworklabs.com/fieldkit/cloud/) | Estimate what a set of concurrent jobs could cost beyond a credit pool. | [cloud.zip](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-cloud.zip)
[CI rerun cost](https://www.cydeworklabs.com/fieldkit/reruns/) | Measure repeated runner minutes and flag outcome changes. | [reruns.zip](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-reruns.zip)
[AI time comparison](https://www.cydeworklabs.com/fieldkit/assist/) | Find out whether assistance still saved time after review and fixes. | [assist.zip](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-assist.zip)
[Dependency change review](https://www.cydeworklabs.com/fieldkit/locks/) | Compare two npm lockfiles, including integrity-only changes. | [locks.zip](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-locks.zip)

## First run

1. Open **Invoice follow-up**. The example shows $700 for review. The $980 dispute stays on hold. Change the first payment from 450 to 500 and run again. The review amount drops to $650.
2. In **Patch evidence**, one row has the wrong head revision. Compare that log to the expected revision and find the missing timezone test. Correcting the text alone supplies no evidence. Use real logs when making a decision.
3. In **Archive verification**, one record matches, another differs by hash and one is missing. Compare two independently created manifests. The tool cannot confirm that a backup still exists or fetch it for you.
4. Choose **Save example** to see exact columns, **Open file** to import a UTF-8 export, adjust the review date, and **Run check**. Confirm the number of rows before relying on the result. Use **Save results as CSV** to retain the report table. The JSON CLI output also includes the summary and caveats.

Drafts stay in the current page's memory while you switch tools. Reloading or closing clears drafts. Fieldkit keeps input in memory. Loading the hosted app or following a link makes a normal web request. The checks run locally. For offline use, extract a ZIP first. Downloads are normal local files. Keep input and outputs away from public repositories. Use aliases or synthetic IDs, never account secrets.

## Input contract

* CSV headers match the examples and may be reordered. Additional columns are ignored. Use double quotes around a field with a comma or newline. JSON arrays of objects use the same keys. Use strings for IDs and exact decimals, especially leading zeros. A dash is meaningful only where documented. Blank required values, duplicate identifiers and inconsistent group facts produce an error.
* Use ISO calendar dates, UTC for hourly calculations and a single USD basis per run. Currency fields accept up to two decimals with no thousands separators. Positive costs are entered as positive numbers unless the guide says signed. Enter durations in the units shown by the headers. Check rate periods and notice cutoffs against original statements.
* Review the date for your own data. Examples use 29 December 2026. Opening a file defaults to today's UTC date. Each table shows up to 250 rows. Downloads include all rows. Use up to 50,000 records and 5 million characters per run. The browser limits file selection to 5 MB. Keep all related rows together when splitting. Spreadsheet formula prefixes in downloaded results are escaped.
* The lockfile check takes two npm v2 or v3 lockfile objects under before and after. Other tools accept CSV or a JSON array. A zero exit status means a report was produced. Check the report for exceptions. Input errors return exit status 2.
* Tools work from supplied records. They do not authenticate logs, inspect real sharing permissions, rule out hidden costs, check actual legal authority, or establish whether a document satisfies accounting or tax obligations. A person must verify the proposed action.

## Terminal

With Node.js 22 or newer, install [@cydeworklabs/fieldkit on npm](https://www.npmjs.com/package/@cydeworklabs/fieldkit) and try the example.

```sh
npm install --global @cydeworklabs/fieldkit@0.1.0
fieldkit list
fieldkit evidence sample | fieldkit evidence 2026-12-29 - --review
```

The example deliberately returns exit code 1. Rows 2 and 3 need a closer look. One test ran on a different revision and another lacks logs.

To work from a source checkout or the extracted full kit, use the following commands.

```sh
node cli.js list
node cli.js invoices sample > demo.csv
node cli.js invoices 2026-12-29 demo.csv
node cli.js assist sample | node cli.js assist 2026-12-29 - --csv
node cli.js locks 2026-12-29 previous-lock.json package-lock.json
```

You can also download [the npm tarball](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/cydeworklabs-fieldkit-0.1.0.tgz) from GitHub. Verify the file against [SHA256SUMS](https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/SHA256SUMS.txt) before installing.

## Review seven workflows

Use `--review` instead of `--csv` for the following checks. The JSON report includes the one-based **output** row numbers to inspect. Exit 1 means review required, 2 means the input or command was invalid, and 0 means these checks raised no flags. Without `--review`, a completed report returns 0 even with findings.

| Check | When to look closer |
|---|---|
| `invoices` | A balance is due, disputed, overdue or overpaid. |
| `renewals` | Timing needs attention or the price changed. |
| `evidence` | The declared test pair, commits or log references disagree or are missing. |
| `archive` | The two manifests disagree or sharing needs review. |
| `cloud` | The declared estimate has uncovered cost, unconfirmed work or a limit warning. |
| `reruns` | The supplied attempt history has a retry or a result other than success. |
| `assist` | A comparison was rejected, incomplete or saved no time. |

No result authorizes a payment, email, deletion, merge, job or change of access. Check independently for omitted records. Report suspected mistakes with fictional data in [Issues](https://github.com/CydeWorkLabs/fieldkit/issues). Never paste a real ledger, private URL, credentials or customer data.

## Development

Run `node --test` from the repository root. The optional browser checks use Playwright with Chromium. Run `node qa/browser.cjs` after making it available locally. Use `python scripts/build.py ../output` with Python 3.10+ to create the site and archives in a new directory.

Code is MIT licensed. See [NOTICE.md](NOTICE.md) for artwork and font terms.
