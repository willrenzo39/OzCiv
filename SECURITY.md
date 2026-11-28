# Security policy

## Reporting a vulnerability

Report it privately through GitHub: open the repository's **Security** tab and choose **Report a vulnerability** ([direct link](../../security/advisories/new)). Only the maintainer can see the report.

Please don't open a public issue, pull request or discussion about a vulnerability until it has been fixed.

Include what you found, where it is (a URL, a file or a commit), and how to reproduce it. Tell us if you would like to be credited.

## What to expect

OzCiv is maintained by one person in their own time. The maintainer aims to acknowledge a report within 7 days and to keep you updated until it is resolved. Once it is fixed, the advisory is published with credit to you, if you want it.

## Scope

Only the live site and the latest commit on `main` are supported.

OzCiv is a static site: there is no server, database, login or user data. The issues most worth reporting are:

- script injection through URL parameters or data files (cross-site scripting);
- a compromised or malicious dependency in `package-lock.json` or `scripts/uv.lock`;
- the data pipeline trusting a downloaded file in a way that could run code or write outside `data/`;
- a secret or credential committed to the repository.

A wrong statistic is not a security issue: please report it with the **Data correction** issue form.
