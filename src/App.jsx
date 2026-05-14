import PlayableAd from "./game/PlayableAd";
import EndCard from "./game/EndCard";
import EndCardLandscape from "./game/EndCardLandscape";
import { Cta } from "./components/Cta";
import { LandscapeBar } from "./components/LandscapeBar";
import { Header } from "./components/Header";
import Counter from "./game/Counter";
import { IMG } from "./game/assets";
import { useScene } from "./game/scene";
import { useCaughtCount } from "./game/progress";
import useScaleUI from "./hooks/useScaleUI";
import useOrientation from "./hooks/useOrientation";

const TOTAL_TYPES = 10;

function App() {
  const { appRef, wrapperRef, overlayRef } = useScaleUI(420, 820);
  const isLandscape = useOrientation();
  const scene = useScene();
  const onEnd = scene === "end";

  const handleEndSceneClick = () => {
    const mraid = window.mraid || {};
    if (mraid.open && typeof mraid.open === "function") {
      mraid.open();
    } else {
      window.open();
    }
  };
  const caughtCount = useCaughtCount();
  const showGameUI = !onEnd && !isLandscape;
  const showEndPortrait = onEnd && !isLandscape;
  const showEndLandscape = onEnd && isLandscape;

  return (
    <div
      ref={wrapperRef}
      className="app-wrapper"
      style={{
        backgroundImage: `url(${IMG.BG})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div ref={appRef} className="app">
        <PlayableAd />
      </div>

      {/* Fullscreen end-card videos — rendered at viewport scale (outside the
          420x820 stage) so they truly cover the whole screen. */}
      {showEndPortrait && <EndCard />}
      {showEndLandscape && <EndCardLandscape />}

      {/* On the end scene, the entire viewport is one giant CTA. */}
      {onEnd && (
        <div
          role="button"
          aria-label="Shop now"
          tabIndex={0}
          onClick={handleEndSceneClick}
          style={{
            position: "absolute",
            inset: 0,
            background: "transparent",
            cursor: "pointer",
            zIndex: 9999,
            WebkitTapHighlightColor: "transparent",
          }}
        />
      )}

      {/* Frosted bands for the in-game UI only. Hidden on the end scene so
          they don't sit on top of the video. */}
      {!onEnd && <div className="glass-strip glass-strip--top" />}
      {!onEnd && <div className="glass-strip glass-strip--bottom" />}

      {/* Scaled overlay — mirrors .app's transform so children sit at the same
          visual position/size as the stage, but render above the glass strip. */}
      <div ref={overlayRef} className="app app-overlay">
        {showGameUI && (
          <>
            <Header />
            <Counter count={caughtCount} total={TOTAL_TYPES} />
          </>
        )}
      </div>

      {/* In-game CTA docks (hidden on end scene — video carries the CTA). */}
      {!onEnd &&
        (isLandscape ? (
          <LandscapeBar />
        ) : (
          <div className="cta-dock">
            <Cta height={"4vh"} />
          </div>
        ))}
    </div>
  );
}

export default App;
