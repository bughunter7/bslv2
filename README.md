# BSL/PP Logger PWA

This project is a mobile‑friendly Progressive Web App (PWA) for logging
blood sugar levels before fasting (BSL) and post‑prandial (PP). It
stores all information locally in your browser using IndexedDB, works
completely offline after the initial visit and can be installed as a
standalone app on Android or desktop via your browser.

## Features

* **Onboarding & Login** – Create a profile with your name, email and PIN.
  On subsequent launches you’ll be asked for your PIN. Successful and
  failed logins display green or red toast messages respectively.
* **Add Readings** – Record the reading type (BSL/PP), date, time and
  value. You can optionally capture a photo; the app uses built‑in
  OCR to extract the number if the value field is empty. An error
  toast is shown if no number is captured.
* **History** – View your past entries with the date/time, reading
  type and value. Thumbnails appear if you stored a photo. You can
  delete entries or remove/replace photos.
* **Graph** – An interactive line chart using Chart.js shows trends
  over time with range selectors (7/30/90 days or all).
* **CSV Export/Import** – Export all readings to a CSV file. Import
  previously exported CSVs to restore data; mismatched headers will
  trigger an error.
* **Offline & Installable** – After the first load the service
  worker precaches all assets (including the OCR libraries), so the
  app works without an internet connection. You can install it to
  your home screen from Chrome’s install prompt.

## Running Locally

Because service workers only run on `https` or `localhost`, you need
to serve the files through a local web server rather than opening
`index.html` directly. Choose one of the following methods and run
it from inside the `bslpp‑pwa` directory:

### Python

```bash
python -m http.server 5173
```

Then visit <http://localhost:5173> in Chrome.

### Node (http‑server)

If you have Node.js installed:

```bash
npm install -g http-server
http-server -p 5173
```

Open <http://localhost:5173> in Chrome.

### VS Code Live Server

If you use Visual Studio Code, install the **Live Server** extension,
right‑click `index.html` and choose **Open with Live Server**. This
serves the app on a local port (often 5500 or 5501).

## Testing Offline

1. Start the app using one of the servers above and load it in
   Chrome.
2. Open Chrome DevTools (`F12`) and go to the **Application** tab.
3. Under **Service Workers**, confirm that the service worker is
   installed and running. Also review the **Manifest** tab to check
   installability (a "Install" button appears in the address bar).
4. In the **Network** tab, toggle the **Offline** checkbox.
5. Refresh the page. The app should still load and allow you to add
   readings, view history, plot charts and export/import CSV.

## Mobile Simulation

To test the mobile layout on desktop:

1. Open Chrome DevTools and click the **Device Toolbar** icon (looks
   like a phone/tablet) or press `Ctrl+Shift+M`.
2. Choose a device preset like Pixel 7. The UI will adjust for
   touch‑friendly interaction.
3. You can install the PWA from the address bar menu ("Install
   app") and then access it like a native app.

## Icons & Assets

The `icons/` directory contains two PNG files (192×192 and
512×512) used by the manifest. All library files are stored
locally under `lib/`. The service worker precaches these files so
no external network access is required once installed.

## Notes

* Only one profile is supported at a time. If you need to start
  fresh, use the **Reset app** button under Settings.
* OCR is powered by [Ocrad.js](https://github.com/antimatter15/ocrad.js)
  and works best with clear, high‑contrast photos of your blood sugar
  meter. If OCR fails, simply enter the value manually.
* Tesseract.js libraries and language data are cached by the service
  worker but not used by default. Should you wish to experiment
  with higher‑quality OCR in the future, the necessary files are
  included in the `lib/tesseract/` folder.