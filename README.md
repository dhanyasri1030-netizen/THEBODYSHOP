# Don't Bin It. Bring It Back. (unofficial educational prototype, SMM40403 Creative Advertising)

## Folder structure
```
the-body-shop-campaign/
  index.html   style.css   script.js   README.md
  assets/
    images/  logo.png  hero-products.png  recycling-station.jpg  customer-recycling.jpg
             store-front.jpg  product-gift-basket.jpg
             story1.png  story2.png  story3.png  story4.png  story5.png
             reference-poster-unused.jpg   (not used on the page, see note below)
    videos/  recycle.mp4   (optional supporting footage for Scene 2B)
```
File names are case-sensitive on GitHub Pages: keep them lowercase exactly as above.

## Run in Visual Studio Code
1. Open the `the-body-shop-campaign` folder in VS Code (File > Open Folder).
2. Install the **Live Server** extension (Ritwick Dey).
3. Right-click `index.html` > **Open with Live Server**. (Double-clicking index.html also works, but Live Server is better for video.)
4. Fonts (Montserrat, Poppins) load from Google Fonts, so you need internet.

## The animated advertisement (no video files needed)
The "Second Life of Beauty" film is now drawn live by `script.js` (HTML, CSS animation, SVG, canvas and Web Audio). You do NOT need intro.mp4, throw-away.mp4, how-to-recycle.mp4 or ending.mp4.
- Scenes: Scene 1 (15s) > decision screen (waits for the viewer) > Scene 2A wrong choice OR 2B responsible choice (20s) > Scene 3 three steps (30s) > Scene 4 final message (25s) = about 90s.
- It uses `hero-products.png`, `product-gift-basket.jpg`, `recycling-station.jpg`, `customer-recycling.jpg` and `logo.png` from `assets/images/`.
- `assets/videos/recycle.mp4` is OPTIONAL: if present it plays softly behind the photos in Scene 2B. If missing, nothing breaks. To turn it off set `OPTIONAL_VIDEO: ""` in `CONFIG`.
- Audio: original music and sound effects are synthesized in the browser (Web Audio). Nothing plays until the viewer presses Start experience. To use your own licensed track set `MUSIC_FILE: "assets/audio/music.mp3"`; set `SYNTH_MUSIC: false` or `SFX: false` to switch parts off.
- Changing text or timing: each scene is a `build...()` function in `script.js`. Every animated item has `data-in="seconds"` (and optionally `data-out`). Edit the words or the numbers there.
- Pausing stops the timeline, every animation and the audio.

## Change the store locator link
`script.js` > `CONFIG.STORE_LOCATOR_URL`. Currently points to thebodyshop.com.my; swap in the verified official store-locator page. Every "Find Your Nearest Store" button updates.

## Configure Instagram Story hotspots
Hotspots are in `script.js` > `STORIES`. Values are percentages of the image (x, y = top-left corner; w, h = size).
1. Set `SHOW_HOTSPOTS: true` to see red boxes.
2. Adjust x / y / w / h until each box covers the button drawn in the PNG.
3. Set it back to `false`.
Replace a story by overwriting `storyN.png` (keep 1080 x 1920, 9:16).

## Publish on GitHub Pages
1. Create a GitHub account and a **new public repository** (e.g. `bodyshop-campaign`).
2. Upload the whole folder contents (index.html at the repository root, plus `assets/`): drag and drop on GitHub, or use GitHub Desktop.
3. Repository > **Settings > Pages** > Source: **Deploy from a branch** > Branch: `main` / `(root)` > Save.
4. Wait 1 to 2 minutes. Your site is at `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.

## Notes on supplied assets
- `reference-poster-unused.jpg` is the "Bring Back Your Bottles" poster. It shows a dated promotion (17 April to 3 May 2026) and accepted-plastic rules, so it is not shown on the page. Do not add reward or eligibility claims unless you verify them with The Body Shop Malaysia.
- `customer-recycling.jpg` is your customer photo with the third-party reward caption cropped off.
- `logo.png` is the supplied logo converted to a transparent background.
- Add exact image/video sources in the footer credits (index.html, `footer__edit`).

## Testing checklist
Navigation
- [ ] All 5 nav links scroll smoothly; the active link highlights
- [ ] Mobile: hamburger opens/closes, closes after a link tap and with Esc
Hero / About / Steps / CTA
- [ ] Headline lines and product image animate in on load
- [ ] START INTERACTIVE EXPERIENCE jumps to the video; EXPLORE CAMPAIGN jumps to About
- [ ] Sections fade/slide in while scrolling; no horizontal scrollbar at 360, 768, 1280 px
Animated advertisement
- [ ] Nothing animates or makes sound until you press Start experience
- [ ] Scene 1 text appears in order, then the question and two choices appear and the film WAITS
- [ ] THROW IT AWAY shows the dark waste scene (2A); RETURN IT FOR RECYCLING shows the green photo scene (2B)
- [ ] Both continue to the 3 steps, then the final message with the hashtag
- [ ] Stage indicator and progress bar advance; time shows m:ss / 1:30
- [ ] Pause freezes the animation AND the sound; Play resumes both
- [ ] Mute, volume, fullscreen, restart work; Space / M / F keys work
- [ ] Replay Experience restarts; Explore Instagram Stories scrolls; Find Your Nearest Store opens a new tab
- [ ] On a phone: no horizontal scroll, buttons readable (fullscreen / landscape is best)
Instagram Stories
- [ ] Story 1 hotspot > Story 2; both poll options respond, feedback + "simulated" note appear, Continue > Story 3
- [ ] Story 3 button > Story 4; Story 4 button > Story 5; Story 5 button opens the store link in a new tab
- [ ] Prev/next arrows, edge taps, swipe, and ← → keys (click the phone first) work
- [ ] Progress bar and "Story X of 5" update; Replay Stories resets to Story 1
- [ ] Hotspots line up on a small phone and a large desktop
Accessibility
- [ ] Visible focus outline on every control; with "reduce motion" on, animations are minimal

## Cinematic upgrade
Open index.html with Live Server. The advertisement now uses cinematic.js and cinematic.css for original SVG character scenes. Browser speech synthesis is optional; subtitles remain available. The brand website link is a fallback, not a verified store locator. See TESTING.md before submission.
