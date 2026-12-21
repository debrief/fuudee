# Debrief v4

Debrief helps analysts turn the record of an exercise or deployment into understanding: reconstructing tracks, measuring geometry, annotating what happened, and producing reports whose every figure traces back to its data.

Debrief v4 replaces the 25-year-old Eclipse application with one shared core that every community uses: a VS Code extension, analysis tools written in Python, and plots stored as plain GeoJSON in STAC catalogues with their provenance inside.

<p><a class="md-button md-button--primary" href="demo/">Open the web demo</a> <a class="md-button" href="https://fuudee3-23386745414e.herokuapp.com/">Open the review copy in VS Code</a></p>

The **web demo** is Debrief running full screen in your browser, on the sample exercise, with five walkthroughs to start you off. Files of your own open too: they are read in your browser only, never sent anywhere, and gone when you close the tab.

The **review copy** is the latest Debrief in VS Code itself, hosted for reviewers, on the same sample data. It needs the reviewers' password, and it works in a browser that blocks WebAssembly, where the web demo cannot start. Everyone signed in shares one copy, which resets every day. Do not open anything sensitive in it: what you open there is kept on the hosting service, not in your browser.

- **[Introducing Debrief v4](introduction/index.html)**: a short presentation for analysts who know legacy Debrief: what carries over, the Plot browser, run variables in REP files, and analysis across a whole trial. Press N for the speaker notes; print it to save a PDF.
- **[Blog](blog/index.md)**: short posts as each capability lands.
- **[Guides](guides/index.md)**: the style guide, interaction models and tool-author guide that keep Debrief consistent as it grows.

Development happens in the open at [debrief/fuudee](https://github.com/debrief/fuudee). Everything on this site uses unclassified sample data only.
