# 🛡️ CVSS 3.1 Calculator (Interactive, Offline)

An interactive **CVSS v3.1** calculator that updates scores in real-time as you click metrics.  
Designed to be **fast**, **shareable**, and **privacy-friendly** (frontend-only).

- Live **Base / Temporal / Environmental** scores
- Animated gauge + severity badge (**None / Low / Medium / High / Critical**)
- Generates & parses **vector strings**
- **Permalink** (share current selection in the URL)
- **Copy Vector**, **Export JSON**, **Reset**
- **Light/Dark** theme, keyboard **hotkeys**
- Mobile-friendly UI with a clean **teal/emerald** theme

> Built by **Anmol Krothwal** for security triage, reviews, and learning.

---

## 📸 Screenshots

> Place these images in `assets/` (filenames are **case-sensitive**).

| Home | Report | Dark Theme | Light Theme |
|:---:|:---:|:---:|:---:|
| ![Home](assets/Home.png) | ![Report](assets/Report.png) | ![Dark Theme](assets/DarkTheme.png) | ![Light Theme](assets/LightTheme.png) |

---

## 🔎 What it does

- Helps analysts, engineers, and students **score vulnerabilities consistently**.
- Makes results **reproducible** via **vector strings** and **permalinks**.
- Keeps sensitive input **local** (no server required).

**Not** a scanner. It doesn’t fetch CVEs or choose metrics for you — it calculates and explains.

---

## 🚀 Run locally (frontend-only)

```bash
cd cvss-calculator/frontend
python -m http.server 5501 --bind 127.0.0.1
# Open: http://127.0.0.1:5501/
That’s it. No backend required.

If the page looks cached, do a hard refresh (Ctrl/Cmd + F5).

🧪 Quick test vectors (copy & paste, then click Load)
Critical (scope changed):

CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H


High (RCE, scope unchanged):

CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H


Medium (XSS-like, needs user interaction):

CVSS:3.1/AV:N/AC:L/PR:L/UI:R/S:U/C:L/I:L/A:N


Low (local DoS):

CVSS:3.1/AV:P/AC:H/PR:H/UI:N/S:U/C:N/I:N/A:L


Informational (no impact):

CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:N



🔗 What’s a permalink?

When you click Permalink, the app copies a URL like:

http://127.0.0.1:5501/?vector=CVSS%3A3.1%2FAV%3AN%2FAC%3AL%2FPR%3AN%2FUI%3AN%2FS%3AU%2FC%3AH%2FI%3AH%2FA%3AH


Open that URL and the calculator preloads your exact metrics and score — great for reviews and tickets.



⌨️ Hotkeys

1 / 2 / 3 → Tabs: Base / Temporal / Environmental

T → Toggle theme

R → Reset

C → Copy Vector

P → Copy Permalink




🏗️ Architecture

Pure frontend (HTML/CSS/JS) — no frameworks.
All scoring math follows CVSS v3.1 rules (round-up to 1 decimal, scope handling, ISC cap in Environmental).

frontend/
├─ index.html      # layout + controls
├─ styles.css      # teal/emerald theme, responsive, animations
└─ app.js          # CVSS math, vector parsing, UI wiring, hotkeys


(Optional) You can add a simple Flask API later if you want /score for automation.



📦 Project structure
cvss-calculator/
├─ frontend/
│  ├─ index.html
│  ├─ styles.css
│  └─ app.js
├─ assets/
│  ├─ home.png
│  ├─ base.png
│  └─ env.png
└─ README.md



🔒 Privacy

All calculations happen in your browser.
No data is sent anywhere unless you add an API yourself.



🗺️ Roadmap

 Save/load presets

 PDF report export

 “Explain this score” breakdown line-by-line

 Optional /score API for CI bots



🧑‍💻 Author

Anmol Krothwal