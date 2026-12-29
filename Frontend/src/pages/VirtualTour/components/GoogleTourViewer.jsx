import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GOOGLE_TOUR_SCENES } from '../data/googleTourScenes';
import '../styles/googleTour.css';

const ICONS = {
  back: <path d="M15 18 9 12l6-6M9 12h12" />,
  locations: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  share: <><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.5-4.5M8.2 13.2l7.5 4.5"/></>,
  fullscreen: <path d="M4 9V4h5m6 0h5v5M20 15v5h-5M9 20H4v-5"/>,
  exitfullscreen: <path d="M9 4v5H4m11-5v5h5m-5 11v-5h5M9 20v-5H4"/>,
  help: <><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.7 2.7 0 1 1 4.2 2.3c-1.2.8-1.7 1.3-1.7 2.7M12 17h.01"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
};
function Icon({ name }) {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[name]}</svg>;
}
function sceneFromUrl() {
  const requested = new URLSearchParams(window.location.search).get('scene');
  return GOOGLE_TOUR_SCENES.some((scene) => scene.id === requested) ? requested : GOOGLE_TOUR_SCENES[0].id;
}

export default function GoogleTourViewer() {
  const navigate = useNavigate();
  const tourRef = useRef(null);
  const [sceneId, setSceneId] = useState(sceneFromUrl);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [notice, setNotice] = useState('');
  const scene = GOOGLE_TOUR_SCENES.find((item) => item.id === sceneId) || GOOGLE_TOUR_SCENES[0];

  useEffect(() => {
    const handleFullscreen = () => setIsFullscreen(document.fullscreenElement === tourRef.current);
    const handlePopState = () => setSceneId(sceneFromUrl());
    document.addEventListener('fullscreenchange', handleFullscreen);
    window.addEventListener('popstate', handlePopState);
    return () => { document.removeEventListener('fullscreenchange', handleFullscreen); window.removeEventListener('popstate', handlePopState); };
  }, []);
  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    if (!drawerOpen && !helpOpen) return undefined;
    const onKeyDown = (event) => { if (event.key === 'Escape') { setDrawerOpen(false); setHelpOpen(false); } };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, helpOpen]);

  const selectScene = useCallback((id) => {
    setSceneId(id);
    const url = new URL(window.location.href);
    url.searchParams.set('scene', id);
    window.history.replaceState(window.history.state, '', url.toString());
    setDrawerOpen(false);
  }, []);
  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement === tourRef.current) await document.exitFullscreen();
      else if (tourRef.current?.requestFullscreen) await tourRef.current.requestFullscreen();
      else setNotice('Fullscreen is not available in this browser.');
    } catch { setNotice('Unable to enter fullscreen in this browser.'); }
  };
  const shareTour = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('scene', sceneId);
    try {
      if (navigator.share) await navigator.share({ title: 'Chahar Bagh Virtual Tour', url: url.toString() });
      else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url.toString()); setNotice('Tour link copied.'); }
      else setNotice('Copy the page address from your browser to share this tour.');
    } catch (error) { if (error?.name !== 'AbortError') setNotice('Copy the page address from your browser to share this tour.'); }
  };

  return (
    <main ref={tourRef} className="cb-immersive" aria-label="Chahar Bagh virtual tour">
      <iframe key={scene.id} className="cb-immersive__frame" src={scene.embedUrl}
        title={`${scene.name} — Google Maps 360° panorama`} allowFullScreen loading="eager"
        referrerPolicy="strict-origin-when-cross-origin" />

      <div className="cb-immersive__top" aria-label="Tour navigation">
        <div className="cb-immersive__identity"><span className="cb-immersive__mark">R</span><span><strong>RUDA</strong><small>CHAHAR BAGH · 360°</small></span></div>
        <div className="cb-immersive__toolbar">
          <button type="button" onClick={() => navigate('/landing')} aria-label="Back to landing page" title="Back"><Icon name="back" /></button>
          <button type="button" onClick={() => setDrawerOpen((open) => !open)} aria-label="Tour locations" aria-expanded={drawerOpen} aria-controls="cb-location-list" title="Locations"><Icon name="locations" /></button>
          <button type="button" onClick={shareTour} aria-label="Share this view" title="Share"><Icon name="share" /></button>
          <button type="button" onClick={toggleFullscreen} aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}><Icon name={isFullscreen ? 'exitfullscreen' : 'fullscreen'} /></button>
          <button type="button" onClick={() => setHelpOpen((open) => !open)} aria-label="Tour help" aria-expanded={helpOpen} title="Help"><Icon name="help" /></button>
        </div>
      </div>

      <button className="cb-immersive__location-tab" type="button" onClick={() => setDrawerOpen(true)} aria-expanded={drawerOpen} aria-controls="cb-location-list"><Icon name="locations"/><span>ALL LOCATIONS</span></button>
      {drawerOpen && <aside id="cb-location-list" className="cb-immersive__drawer" aria-label="Tour locations">
        <div className="cb-immersive__drawer-head"><div><span>EXPLORE CHAHAR BAGH</span><h2>All locations</h2></div><button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close locations"><Icon name="close"/></button></div>
        <p>Select a view to explore in 360°</p>
        <div className="cb-immersive__list">{GOOGLE_TOUR_SCENES.map((item, index) => <button type="button" key={item.id} className={`cb-immersive__scene${sceneId === item.id ? ' is-active' : ''}`} aria-current={sceneId === item.id ? 'true' : undefined} onClick={() => selectScene(item.id)}><span className="cb-immersive__index">{String(index + 1).padStart(2, '0')}</span><span><strong>{item.name}</strong><small>360° panorama</small></span><span className="cb-immersive__scene-arrow" aria-hidden="true">↗</span></button>)}</div>
      </aside>}
      {helpOpen && <section className="cb-immersive__help" aria-label="How to explore"><button type="button" onClick={() => setHelpOpen(false)} aria-label="Close help"><Icon name="close"/></button><span>EXPLORE IN 360°</span><h2>Take a look around</h2><p>Drag the panorama to look around. Use Google’s on-screen controls to zoom and explore. Choose another view from All Locations.</p></section>}
      <div className="cb-immersive__caption" aria-live="polite"><span>NOW EXPLORING</span><strong>{scene.name}</strong></div>
      {notice && <div className="cb-immersive__notice" role="status">{notice}</div>}
    </main>
  );
}
