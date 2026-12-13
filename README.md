# January 2027 Job Preparation Tracker

A static HTML/CSS/JavaScript study tracker with Google Sheets storage through Google Apps Script. No Node.js server or hosting backend is required.

## Files
- `index.html` — complete static webapp.
- `Code.gs` — Google Apps Script that reads/writes the Google Sheet.
- `README.md` — setup instructions.

## 1. Create your Google Sheet
1. Open [Google Sheets](https://sheets.google.com) and create a blank spreadsheet named `January 2027 Job Prep`.
2. Open **Extensions → Apps Script**.
3. Delete the starter code and paste the full contents of `Code.gs`.
4. Save the Apps Script project.
5. In the Apps Script editor, choose `setup` from the function dropdown and click **Run** once. Approve the requested Google Sheets permissions. This creates the four tracker tabs.

If you prefer to use a standalone Apps Script project, paste the spreadsheet ID into `SPREADSHEET_ID` in `Code.gs`. For a script opened from Extensions → Apps Script, leave it blank.

## 2. Deploy Apps Script
1. Click **Deploy → New deployment**.
2. Select type **Web app**.
3. Description: `January Job Prep Tracker`.
4. Execute as: **Me**.
5. Who has access: choose **Anyone** if available and appropriate for your account. If you choose restricted access, use an account and deployment configuration that permits your webapp to access it.
6. Click **Deploy**, authorize if prompted, and copy the Web App URL ending in `/exec`.

The script runs under the deploying Google account. Treat the deployment URL as a private endpoint: do not post it publicly. Anyone who obtains an unrestricted `/exec` URL may be able to write tracker data to the spreadsheet.

## 3. Connect the webapp
1. Open `index.html` in a browser, or publish it on GitHub Pages / Netlify.
2. Click **Sheets setup** in the top-right.
3. Paste the `/exec` URL and choose **Save URL & test connection**.
4. The app will load any existing tracker data from your sheet.

## 4. Hosting (optional)
- Netlify: drag the folder containing `index.html` into Netlify Drop.
- GitHub Pages: upload `index.html` to a repository and enable Pages.
- You can also run it locally by opening `index.html`.

## Data storage
The app saves changes immediately in browser `localStorage` and sends updates to Google Sheets when connected.
Google Sheet tabs:
- `Daily Logs`
- `DSA Tracker`
- `Weekly Reviews`
- `Interview Notes`

**Important sync behavior:** browser writes use a no-CORS POST because Apps Script Web Apps do not expose a dependable browser-readable POST response to a static cross-origin page. The app therefore saves locally first and sends cloud writes in the background. The connection test and initial cloud load use JSONP. After writing, refresh/reopen the app and check the sheet to verify sync. Keep the same browser profile until you have confirmed your Google Sheet is receiving updates.

## Troubleshooting
- If the app says it cannot connect, confirm the URL ends with `/exec`, redeploy after changing `Code.gs`, and check the deployment access setting.
- If you change Apps Script code, use **Deploy → Manage deployments → Edit → New version → Deploy**.
- If you accidentally deploy access as restricted, the JSONP test may fail or show a Google sign-in page.
- If the Google Sheet tabs are missing, run `setup()` once from Apps Script.
- Local browser data is not automatically shared across browsers/devices until cloud sync is configured and verified.
