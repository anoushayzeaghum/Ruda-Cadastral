/**
 * ModernTourChrome — Premium RUDA Virtual Tour overlay chrome
 *
 * Renders the brand, current location caption, and locations shortcut.
 */
import React, { useMemo } from 'react';
import RudaLogo from '../../../assets/RUDA L&M.png';
import { useNavigate } from 'react-router-dom';
import { TOUR_DATA, getSceneIndex } from '../data/tourData';

const BackArrow  = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="m19 12H5M12 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const GalleryOpenIcon = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="2"/><rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="2"/><rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="2"/><rect x="14" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="2"/></svg>;

const pad = (n) => String(n).padStart(2, '0');

function Brand({ onClick }) {
  return (
    <div className="vt-brand" aria-label="RUDA Virtual Tour">
      <button
        type="button"
        className="vt-brand__back"
        onClick={onClick}
        aria-label="Back to RUDA"
        title="Back to RUDA"
      >
        <BackArrow />
      </button>

      <button
        type="button"
        className="vt-brand__identity"
        onClick={onClick}
        aria-label="RUDA home"
        title="Back to RUDA"
      >
        <img className="vt-brand__logo" src={RudaLogo} alt="RUDA" />
        <span className="vt-brand__text">
          <strong>RUDA</strong>
          <small>Virtual Tour</small>
        </span>
      </button>
    </div>
  );
}

function SceneCaption({ scene, sceneNumber, totalScenes }) {
  return (
    <div
      className="vt-location-caption"
      aria-live="polite"
      aria-label={`Current location: ${scene.name}`}
    >
      <div className="vt-location-caption__meta">
        <span>{TOUR_DATA.society?.name ?? 'RUDA'}</span>
        <span aria-hidden="true">·</span>
        <span>{scene.zone ?? 'Tour Location'}</span>
        <span className="vt-location-caption__counter">
          {pad(sceneNumber)} / {pad(totalScenes)}
        </span>
      </div>
      <h1>{scene.name}</h1>
    </div>
  );
}

export default function ModernTourChrome({
  currentScene,
  onOpenGallery,
  canAccessGallery = true,
}) {
  const navigate = useNavigate();

  const sceneIndex = useMemo(() => getSceneIndex(currentScene?.id), [currentScene?.id]);
  const sceneNum   = sceneIndex >= 0 ? sceneIndex + 1 : 1;




  if (!currentScene) return null;

  return (
    <>
      <div className="vt-topbar">
        <Brand onClick={() => navigate('/landing')} />
      </div>

      <SceneCaption
        scene={currentScene}
        sceneNumber={sceneNum}
        totalScenes={TOUR_DATA.scenes.length}
      />

      {canAccessGallery ? (
        <button
          type="button"
          className="vt-location-tab"
          onClick={onOpenGallery}
          aria-label="See all locations"
        >
          <GalleryOpenIcon />
          <span>See all locations</span>
        </button>
      ) : null}
    </>
  );
}
