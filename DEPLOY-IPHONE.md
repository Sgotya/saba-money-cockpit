# Fast iPhone installation

## Option A: GitHub Pages

This is the simplest permanent setup because it provides the HTTPS connection required for a proper installable PWA.

1. On a computer, unzip the Money Cockpit package.
2. Create a new GitHub repository. It is safe for the code to be public because the package contains no financial data.
3. Upload the contents of the `saba-money-cockpit` folder to the repository root.
4. Do not upload `Saba-Money-Cockpit-PRIVATE-Setup.json`, bank CSVs or exported backups.
5. Open the repository's **Settings → Pages**.
6. Choose **Deploy from a branch**, select `main`, then `/ (root)`.
7. Wait for GitHub to display the published address.
8. Open that address in Safari on the iPhone.
9. Tap the Share icon, then **Add to Home Screen**.
10. Open Money Cockpit from the Home Screen.
11. Go to **Data → Restore / setup file** and select the private setup JSON from Files.

## Option B: Home Wi-Fi prototype

On the Windows PC, run this inside the app folder:

```powershell
python -m http.server 8080 --bind 0.0.0.0
```

Find the PC's local IP with:

```powershell
ipconfig
```

On the iPhone, while connected to the same Wi-Fi, open:

```text
http://PC-IP-ADDRESS:8080
```

This is useful for testing. iOS may not install full offline PWA features over a plain local HTTP address, so GitHub Pages is preferred for the finished setup.
