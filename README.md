# Andre Beckwith, Jr. | Portfolio site

A one-page portfolio built with plain HTML, CSS, and JavaScript. Nothing to install.

## Files
- `index.html`: the page layout
- `content.js`: **all the words on the site.** Edit this one to change text, links, or what the boxer says
- `styles.css`: colors, fonts, and layout
- `main.js`: builds the page from `content.js`
- `signal.js`: the live network map (moving packets, blocked threats) at the top of the page and behind Contact
- `monarch.js`: Mini Monarch, the little boxer who follows you down the page (on phones and tablets)
- `robot.js`: the 3D AI robot that takes the boxer's place on computers. Its head and eyes follow the mouse. It loads three.js only on computers. Its lines are under `robot` in `content.js`
- `Andre-Beckwith-Resume.pdf`: the resume the "View Resume" buttons open
- `assets/`: images and videos (`assets/videos`)

## Run it on Windows

**Option 1: quickest**
Open the `andre-portfolio` folder in File Explorer and double-click `index.html`. It opens in your browser.

**Option 2: VS Code with live reload (best while editing)**
1. Open VS Code, then go to File > Open Folder and pick the `andre-portfolio` folder.
2. Click the Extensions icon on the left, search for **Live Server** (by Ritwick Dey), and install it.
3. Right-click `index.html` and choose **Open with Live Server**.
4. Your browser opens the site. Every time you save a file, the page refreshes by itself.

**Option 3: Python (you already have it)**
In PowerShell:
```
cd andre-portfolio
python -m http.server 8000
```
Then open http://localhost:8000 in your browser. Press Ctrl+C in PowerShell to stop it.

## Common edits
- **Change text:** open `content.js`, change the words between the quotes, save, and refresh.
- **Change the decoding titles under your name:** edit the `whoami` list in `content.js`.
- **Change the line with the green dot or the line under your photo:** edit `status` or `portraitCaption` in `content.js`.
- **Change the stats:** edit `stats` in `content.js`. The number in `count` is what counts up.
- **New resume:** replace `Andre-Beckwith-Resume.pdf` (in the main folder) with the new file, using the same name. Ask Claude to refresh `assets/images/resume-page-1.png` too, since phones show that picture.
- **Videos:** the site uses smaller copies in `assets/videos`. The full-size originals are kept off GitHub because they're too big for a website.
- **Note:** the Instagram link and fonts need internet. Everything else works offline.
