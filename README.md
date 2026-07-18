# Money Cockpit

A private, local-first Progressive Web App for tracking CBA accounts, bills, credit-card commitments, spending categories and safe-to-spend money between paydays.

## What it does

- Imports CBA CSV transaction files in the browser
- Supports transaction, savings, credit-card and loan accounts
- Matches known own-account transfers by the last four digits
- Excludes internal transfers and debt repayments from spending totals
- Categorises common merchants and keeps uncertain transactions in a review queue
- Calculates safe-to-spend from the everyday account, card commitments, upcoming bills and an optional safety buffer
- Stores all app data in the browser's local storage
- Exports and restores portable JSON backups
- Works offline after the first successful load

## Important privacy design

The public app folder contains no banking data. Do not add CBA CSVs or a private setup/backup JSON file to a public GitHub repository.

The app has no backend, analytics, bank login or data-sync service. Data stays in the browser unless the user exports it.

Browser storage is not a substitute for a backup. Export a backup regularly, particularly before clearing Safari website data or changing phones.

## Run locally on a computer

From this folder:

```powershell
python -m http.server 8080
```

Then open `http://localhost:8080`.

A web server is required for offline/PWA features. Opening `index.html` directly still shows the interface, but service-worker installation will not work.

## Put it on an iPhone Home Screen

The easiest route is GitHub Pages:

1. Create a repository containing only the files in this app folder.
2. Do not upload private CSVs, setup files or backups.
3. In GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the repository's main branch and the root folder.
6. Open the published HTTPS address in Safari on the iPhone.
7. Tap **Share → Add to Home Screen**.
8. Open the app and use **Data → Restore / setup file** to load the private setup JSON.

## First data import

1. Restore the private setup JSON to create the known accounts and recurring bills.
2. Open **Data → Choose CBA CSV files**.
3. Select one or more exported CBA files.
4. Assign each file to the correct account.
5. Import.

Credit-card CSVs do not include a running card balance. Update the posted and pending amounts with **Update balances** when needed.

## CBA formats supported

The parser supports the common four-column CBA exports used for:

- transaction and savings accounts: date, amount, description, running balance
- credit cards: date, amount, description, blank fourth column
- loans: date, amount, description, liability balance

## No build tools required

The app uses plain HTML, CSS and JavaScript. There are no external libraries, tracking scripts or package dependencies.
