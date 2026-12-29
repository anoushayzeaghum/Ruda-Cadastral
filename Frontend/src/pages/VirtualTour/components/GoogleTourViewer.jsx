import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GOOGLE_TOUR_SCENES } from '../data/googleTourScenes';
import '../styles/googleTour.css';

/** Google controls the panorama itself; RUDA controls the scene navigation. */
export default function GoogleTourViewer() {
  const navigate = useNavigate();
  const [sceneId, setSceneId] = useState(() => {
    const requested = new URLSearchParams(window.location.search).get('scene');
    return GOOGLE_TOUR_SCENES.some((scene) => scene.id === requested)
      ? requested : GOOGLE_TOUR_SCENES[0].id;
  });
  const scene = GOOGLE_TOUR_SCENES.find((item) => item.id === sceneId) || GOOGLE_TOUR_SCENES[0];

  function selectScene(id) {
    setSceneId(id);
    const url = new URL(window.location.href);
    url.searchParams.set('scene', id);
    window.history.replaceState(window.history.state, '', url.toString());
  }

  return (
    <main className="cb-tour">
      <header className="cb-tour__header">
        <button type="button" className="cb-tour__back" onClick={() => navigate('/landing')} aria-label="Return to RUDA landing page">←</button>
        <div className="cb-tour__brand"><strong>RUDA</strong><span>VIRTUAL TOUR</span></div>
        <div className="cb-tour__heading"><span>EXPLORE IN 360°</span><strong>Chahar Bagh</strong></div>
      </header>

      <section className="cb-tour__viewer" aria-label="Chahar Bagh panorama">
        <iframe
          key={scene.id}
          className="cb-tour__frame"
          src={scene.embedUrl}
          title={`${scene.name} — Google Maps 360° panorama`}
          allowFullScreen
          loading="eager"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </section>

      <section className="cb-tour__footer" aria-label="Tour locations">
        <div className="cb-tour__scene-title" aria-live="polite">
          <span>NOW EXPLORING</span>
          <h1>{scene.name}</h1>
          <p>Drag to look around. Use Google’s controls to zoom and navigate.</p>
        </div>
        <div className="cb-tour__locations" role="group" aria-label="Select a panorama">
          {GOOGLE_TOUR_SCENES.map((item, index) => (
            <button key={item.id} type="button" className={`cb-tour__location${item.id === scene.id ? ' is-active' : ''}`}
              aria-pressed={item.id === scene.id} onClick={() => selectScene(item.id)}>
              <span className="cb-tour__number">{String(index + 1).padStart(2, '0')}</span>
              <span><strong>{item.name}</strong><small>360° view</small></span>
              <span aria-hidden="true" className="cb-tour__arrow">↗</span>
            </button>
          ))}
        </div>
        <p className="cb-tour__note">Panoramas provided by Google Maps. <a href={scene.embedUrl} target="_blank" rel="noopener noreferrer">Open current view</a></p>
      </section>
    </main>
  );
}
