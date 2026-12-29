RUDA CHAHAR BAGH — GOOGLE MAPS VIRTUAL TOUR

WHAT CHANGED
- The existing VirtualTourPage route now displays two interactive panoramas using
  the exact Google Maps embed URLs you supplied.
- GoogleTourViewer lets users switch locations, drag to look around and use the
  controls provided by Google. The selection is reflected in the scene URL.
- Google Maps hosts the views. The images and individual frames are not included
  or downloaded, and the tour needs an internet connection.
- The previous Marzipano files remain in the folder but are not loaded by the
  current page. User image uploads, custom hotspots and the original Marzipano
  controls are not part of this Google-embed implementation.

INSTALLATION
1. Back up your existing VirtualTour folder.
2. Copy this entire VirtualTour folder over the existing folder in your React
   project, merging folders and replacing matching files. Keep your existing
   parent route and application dependencies.
3. Run the frontend using your project's normal command (for example npm run dev).
4. Open the existing Virtual Tour route and select both views.

CONFIGURATION
Edit data/googleTourScenes.js to change names, add entries or replace embed URLs.
Use a Google Maps-generated embed URL, not a maps.app.goo.gl share link.
This implementation accepts trusted embed URLs maintained in source code; it is
not an upload or administration interface. Actual names and capture dates were
not supplied, so the views use neutral labels.

IF A VIEW DOES NOT APPEAR
Check that Google Maps is reachable, the embed is still available, and the site's
Content-Security-Policy permits https://www.google.com in frame-src (or child-src).
Some network, consent or browser settings may also affect embedded Maps content.
Use the Open current view link to troubleshoot. iframe load events cannot prove
that a specific panorama is available; both views should be checked manually.

The zip supplied contains the tour folder only, not the full frontend project;
a complete app build or live Google Maps test was therefore not performed.
