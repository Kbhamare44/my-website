# krishbhamare.vercel.app

My personal site. Plain HTML, CSS and JavaScript with no build step.

- `content.js` holds everything the site says about me. Edit jobs, projects, skills and links there.
  Paste the App Store link into `links.appStore` and its button appears.
- `demos.js` has one small demo per job. Numbers in the demos are invented and labelled.
- `ui.js` has shared helpers.
- `scene.js` draws Toronto from the lake and follows the real sunrise and sunset.
- `app.js` runs the page, search (Ctrl/Cmd K) and the SQL console (SQLite in the browser, via sql.js).
- `gym.js` is the Laurier Athletics gym: a free-throw meter, a badminton rally and the lockers.
- `desktop.js` is desktop mode.
- `api/contributions.js` reads public GitHub activity. The graph appears once it passes 200 contributions in a year.
- `assets/Krish-Bhamare-Resume.pdf` is the public résumé (no phone number).

Run it with `python3 -m http.server`. The GitHub activity only loads on Vercel.
