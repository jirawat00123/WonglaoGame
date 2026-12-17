import { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import { upcomingGames } from "./data/gameCatalog";
import { type WheelCategory, wheelCategories } from "./data/wheelContent";
import { splitPromptTextForWrapping } from "./game/resultText";
import { chooseWheelRound, type DrawHistory, getWheelTargetRotation } from "./game/wheelEngine";
import { initialWheelGameState, type WheelPhase, wheelGameReducer } from "./game/wheelInteraction";
import { getWheelResultPresentation } from "./game/wheelResultPresentation";

type Screen = "home" | "wheel-game";
function getScreenFromHash(): Screen {
  return window.location.hash === "#wheel" ? "wheel-game" : "home";
}

function BrandMark() {
  return (
    <svg aria-hidden="true" className="brand-mark" fill="none" viewBox="0 0 48 48">
      <circle cx="24" cy="24" r="21" stroke="currentColor" strokeWidth="1.5" />
      <path d="M24 4.5A19.5 19.5 0 0 1 42.2 17L24 24V4.5Z" fill="currentColor" />
      <path d="M24 24 42.2 17a19.5 19.5 0 0 1-5.7 21.5L24 24Z" fill="currentColor" opacity=".72" />
      <circle cx="24" cy="24" r="4.2" fill="#28221d" />
    </svg>
  );
}

function SiteHeader({
  screen,
  navigationDisabled,
  onOpenRules,
}: {
  screen: Screen;
  navigationDisabled: boolean;
  onOpenRules: () => void;
}) {
  if (screen === "wheel-game") {
    return (
      <header className="site-header wheel-site-header">
        <button
          aria-label="กลับหน้าหลัก"
          className="wheel-header-back"
          disabled={navigationDisabled}
          onClick={() => {
            window.location.hash = "#home";
          }}
          type="button"
        >
          <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
            <path
              d="M19 12H5m0 0 6-6m-6 6 6 6"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            />
          </svg>
        </button>
        <div className="wheel-header-brand">
          <span aria-hidden="true" className="wheel-header-monogram">
            1Z
          </span>
          <span className="wheel-header-copy">
            <strong>1ZWonglaoGame</strong>
            <small>GROUP ROULETTE</small>
          </span>
        </div>
        <button
          aria-label="ดูกติกาเกม"
          className="wheel-header-help"
          disabled={navigationDisabled}
          onClick={onOpenRules}
          type="button"
        >
          ?
        </button>
      </header>
    );
  }

  return (
    <header className="site-header">
      <button
        aria-label="WonglaoGame กลับหน้าหลัก"
        className="brand"
        disabled={navigationDisabled}
        onClick={() => {
          window.location.hash = "#home";
        }}
        type="button"
      >
        <BrandMark />
        <span className="brand-wordmark">
          <strong>Wonglao</strong>
          <span>GAME</span>
        </span>
      </button>
      <p className="header-note">ส่งมือถือวนกันไป</p>
    </header>
  );
}

function WheelCategoryIcon({ category }: { category: WheelCategory }) {
  return (
    <svg
      aria-label={`หมวด${category.label}`}
      className="wheel-category-icon"
      height="32"
      role="img"
      viewBox="0 0 32 32"
      width="32"
    >
      <title>{`หมวด${category.label}`}</title>
      <g
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.1"
      >
        {category.icon === "question" && (
          <>
            <circle cx="16" cy="16" r="12" />
            <path d="M12.4 12.5a3.8 3.8 0 1 1 6.4 2.75c-1.4 1.2-2.8 1.85-2.8 4.1" />
            <path d="M16 23.2h.01" />
          </>
        )}
        {category.icon === "spark" && (
          <>
            <path d="m18 2.5-11.5 15h8.2L13.5 29 25 13.8h-8.2L18 2.5Z" />
            <path d="m4 5 1.2 2.2M26.5 22l1.2 2.2" />
          </>
        )}
        {category.icon === "eye" && (
          <>
            <path d="M2.5 16s4.7-8 13.5-8 13.5 8 13.5 8-4.7 8-13.5 8-13.5-8-13.5-8Z" />
            <circle cx="16" cy="16" r="4" />
          </>
        )}
        {category.icon === "vote" && (
          <>
            <circle cx="11" cy="10" r="3.5" />
            <circle cx="22" cy="10" r="3.5" />
            <path d="M3.5 27v-2.5a6 6 0 0 1 6-6h3a6 6 0 0 1 6 6V27" />
            <path d="M19 19h1.5a6 6 0 0 1 6 6V27" />
          </>
        )}
        {category.icon === "target" && (
          <>
            <circle cx="16" cy="16" r="12" />
            <circle cx="16" cy="16" r="6" />
            <circle cx="16" cy="16" r="1.5" />
            <path d="m18.5 13.5 8-8M22 5.5h4.5V10" />
          </>
        )}
        {category.icon === "star" && (
          <path d="m16 2.5 4.1 8.2 9 1.3-6.55 6.4 1.55 9-8.1-4.25-8.1 4.25 1.55-9L2.9 12l9-1.3L16 2.5Z" />
        )}
      </g>
    </svg>
  );
}

const wheelColors = ["#705238", "#9b7042", "#594332", "#b17a3e", "#806044", "#684a32"];

function polarPoint(angle: number, radius: number) {
  const radians = (angle * Math.PI) / 180;
  return {
    x: 180 + Math.cos(radians) * radius,
    y: 180 + Math.sin(radians) * radius,
  };
}

function wheelSegmentPath(index: number, segmentCount: number) {
  const step = 360 / segmentCount;
  const startAngle = -90 - step / 2 + index * step;
  const endAngle = startAngle + step;
  const start = polarPoint(startAngle, 166);
  const end = polarPoint(endAngle, 166);

  return `M 180 180 L ${start.x} ${start.y} A 166 166 0 0 1 ${end.x} ${end.y} Z`;
}

function WheelFace({
  rotation,
  phase,
  winnerIndex,
  isZoomed,
  onSpinTransitionEnd,
  onStageTransitionEnd,
  onFlashAnimationEnd,
}: {
  rotation: number;
  phase: WheelPhase;
  winnerIndex: number;
  isZoomed: boolean;
  onSpinTransitionEnd: () => void;
  onStageTransitionEnd: () => void;
  onFlashAnimationEnd: () => void;
}) {
  const isZoomingOut = phase === "zoomOut";
  const showSpotlight = isZoomed && phase !== "spinning" && phase !== "flashing";

  return (
    <div
      className={`wheel-stage${isZoomed ? " is-zoomed" : ""}${isZoomingOut ? " is-zooming-out" : ""}`}
      onTransitionEnd={(event) => {
        if (event.target === event.currentTarget && event.propertyName === "transform") {
          onStageTransitionEnd();
        }
      }}
    >
      <div aria-hidden="true" className="wheel-pointer" />
      <div
        className={`wheel-rotor${phase === "spinning" ? " is-spinning" : ""}`}
        onTransitionEnd={(event) => {
          if (event.target === event.currentTarget && event.propertyName === "transform") {
            onSpinTransitionEnd();
          }
        }}
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        <svg className="wheel-face" viewBox="0 0 360 360">
          <title>วงล้อสุ่มหมวดหมู่ มี 6 หมวดให้เลือก</title>
          <defs>
            <radialGradient
              cx="180"
              cy="180"
              gradientUnits="userSpaceOnUse"
              id="wheel-winning-light"
              r="166"
            >
              <stop offset="0%" stopColor="#fff1d2" stopOpacity=".88" />
              <stop offset="38%" stopColor="#ffd27d" stopOpacity=".68" />
              <stop offset="100%" stopColor="#d88d3c" stopOpacity=".34" />
            </radialGradient>
          </defs>
          <circle cx="180" cy="180" r="174" fill="#241c16" stroke="#d89b4a" strokeWidth="3" />
          {wheelCategories.map((category, index) => {
            const step = 360 / wheelCategories.length;
            const centerAngle = -90 + index * step;
            const iconPosition = polarPoint(centerAngle, 108);
            const isWinner = winnerIndex === index && phase !== "spinning";

            return (
              <g
                aria-label={`หมวด${category.label}`}
                className={`wheel-segment${isWinner ? " is-winner" : ""}${isWinner && phase === "flashing" ? " is-flashing" : ""}`}
                key={category.id}
                onAnimationEnd={(event) => {
                  if (
                    event.target === event.currentTarget &&
                    event.animationName === "wheel-winner-flash"
                  ) {
                    onFlashAnimationEnd();
                  }
                }}
              >
                <title>{`หมวด${category.label}`}</title>
                <path
                  d={wheelSegmentPath(index, wheelCategories.length)}
                  fill={wheelColors[index]}
                  stroke="#e4c18d"
                  strokeOpacity=".72"
                  strokeWidth="2"
                />
                <g
                  transform={`translate(${iconPosition.x - 16} ${iconPosition.y - 16}) rotate(${centerAngle + 90} 16 16)`}
                >
                  <WheelCategoryIcon category={category} />
                </g>
              </g>
            );
          })}
          {showSpotlight && (
            <>
              <path
                className="wheel-spotlight-wedge"
                d={wheelSegmentPath(winnerIndex, wheelCategories.length)}
                fill="url(#wheel-winning-light)"
              />
              <circle className="wheel-rim-arc" cx="180" cy="180" r="173" />
            </>
          )}
          <circle cx="180" cy="180" r="31" fill="#2b2119" stroke="#e6bd80" strokeWidth="3" />
          <circle cx="180" cy="180" r="7" fill="#f0c27d" />
          <circle cx="180" cy="180" r="22" fill="none" stroke="#e6bd80" strokeOpacity=".45" />
        </svg>
      </div>
    </div>
  );
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <BrandMark />
      <p>เล่นให้สนุก ดูแลกันในวง</p>
    </footer>
  );
}

function HomeScreen() {
  const [rulesOpen, setRulesOpen] = useState(false);

  return (
    <>
      <section aria-labelledby="home-title" className="intro-section">
        <p className="eyebrow">เกมวงเหล้าของวงเรา</p>
        <h1 id="home-title">
          มือถือเครื่องเดียว
          <br />
          <span>ก็เปิดวงได้</span>
        </h1>
        <p className="intro-copy">เกมเล่นกับเพื่อนที่ส่งมือถือวนกันไปได้เลย ไม่ต้องสมัคร ไม่ต้องตั้งห้อง</p>
      </section>

      <section aria-labelledby="featured-title" className="featured-game">
        <div className="featured-copy">
          <p className="featured-kicker">เกมแรก · พร้อมเปิดวง</p>
          <h2 id="featured-title">วงล้อสุ่ม</h2>
          <p className="featured-description">หมุนเลือกหมวด แล้วรับการ์ดคำสั่งสำหรับทั้งวง</p>
        </div>
        <div aria-hidden="true" className="featured-art">
          <div className="home-wheel-art">
            <div className="home-wheel-art-ring">
              <span>?</span>
              <span>✦</span>
              <span>◉</span>
              <span>◎</span>
              <span>☆</span>
              <span>⌖</span>
            </div>
          </div>
        </div>
        <a className="primary-button" href="#wheel">
          <span>เริ่มเล่นวงล้อ</span>
          <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
            <path
              d="M5 12h13m-5-5 5 5-5 5"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            />
          </svg>
        </a>
        <button className="home-rules-link" onClick={() => setRulesOpen(true)} type="button">
          ดูกติกาก่อนเล่น
        </button>
        <span aria-hidden="true" className="feature-index">
          01
        </span>
      </section>

      <section aria-labelledby="upcoming-title" className="upcoming-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ยังมีอีกหลายเกม</p>
            <h2 id="upcoming-title">กำลังชงเกมอื่นอยู่</h2>
          </div>
          <span className="section-count">ทยอยมาในวงนี้</span>
        </div>

        <div className="game-rail">
          {upcomingGames.map((game, index) => (
            <article
              className={index === 0 ? "upcoming-card upcoming-card-wide" : "upcoming-card"}
              key={game.id}
            >
              <div className="upcoming-card-top">
                <span className="game-number">{String(index + 2).padStart(2, "0")}</span>
                <span className="game-status">{game.note}</span>
              </div>
              <h3>{game.title}</h3>
              <p>{game.description}</p>
            </article>
          ))}
        </div>
        <p className="rail-hint">ปัดดูเกมอื่น ๆ ได้</p>
      </section>
      <WheelRulesDialog open={rulesOpen} onClose={() => setRulesOpen(false)} />
    </>
  );
}

function WheelRulesDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      aria-labelledby="wheel-rules-title"
      className="rules-dialog"
      onClose={onClose}
      ref={dialogRef}
    >
      <div className="rules-dialog-content">
        <p className="eyebrow">ก่อนเริ่มเล่น</p>
        <h2 id="wheel-rules-title">กติกาวงล้อสุ่ม</h2>
        <ol>
          <li>เล่นเป็นกลุ่มตั้งแต่ 3 คนขึ้นไป</li>
          <li>ส่งมือถือให้คนที่พร้อมอ่านการ์ด แล้วแตะวงกลมตรงกลางวงล้อเพื่อสุ่ม</li>
          <li>ทำตามการ์ดหรือชวนทุกคนในวงเล่นตามข้อความ</li>
          <li>เล่นแบบสมัครใจ ข้ามการ์ดที่ไม่สะดวกได้</li>
          <li>เมื่อพร้อมแล้ว แตะวงกลมตรงกลางวงล้อเพื่อสุ่มรอบใหม่</li>
        </ol>
        <button className="primary-button rules-close-button" onClick={onClose} type="button">
          เข้าใจแล้ว
        </button>
      </div>
    </dialog>
  );
}

function WheelGameScreen({
  onAnimatingChange,
  rulesOpen,
  onCloseRules,
}: {
  onAnimatingChange: (isAnimating: boolean) => void;
  rulesOpen: boolean;
  onCloseRules: () => void;
}) {
  const [game, dispatch] = useReducer(wheelGameReducer, initialWheelGameState);
  const resultCardRef = useRef<HTMLElement>(null);
  const resultContentRef = useRef<HTMLDivElement>(null);
  const resultPromptRef = useRef<HTMLParagraphElement>(null);
  const [resultFontSize, setResultFontSize] = useState(80);

  const isAnimating =
    game.phase === "spinning" ||
    game.phase === "flashing" ||
    game.phase === "zoomIn" ||
    game.phase === "zoomOut";
  const isImmersive = game.isZoomed || game.phase === "zoomOut" || game.phase === "resultReady";
  const showCenterContent =
    game.result !== null &&
    (game.isZoomed || game.phase === "zoomOut" || game.phase === "resultReady");
  const resultPresentation = game.result ? getWheelResultPresentation(game.result.card) : null;
  const resultAction = resultPresentation?.action;

  useEffect(() => {
    onAnimatingChange(isAnimating);
  }, [isAnimating, onAnimatingChange]);

  useEffect(
    () => () => {
      onAnimatingChange(false);
    },
    [onAnimatingChange],
  );

  useLayoutEffect(() => {
    const card = resultCardRef.current;
    const content = resultContentRef.current;
    const prompt = resultPromptRef.current;
    const result = game.result;
    if (!card || !content || !prompt || !resultAction || !result) return;

    let disposed = false;
    let animationFrame = 0;
    let lastReport = "";
    const fitPrompt = () => {
      if (disposed) return;

      let nextFontSize = 80;
      const overflowsAvailableFrame = () =>
        content.scrollHeight > content.clientHeight + 1 ||
        content.scrollWidth > content.clientWidth + 1;

      prompt.style.fontSize = `${nextFontSize}px`;
      while (nextFontSize > 32 && overflowsAvailableFrame()) {
        nextFontSize = Math.max(32, nextFontSize - 2);
        prompt.style.fontSize = `${nextFontSize}px`;
      }

      const fits = !overflowsAvailableFrame();
      prompt.dataset.fitFontSize = String(nextFontSize);
      setResultFontSize((previous) => (previous === nextFontSize ? previous : nextFontSize));

      const report =
        result.card.id +
        "|" +
        window.innerWidth +
        "x" +
        window.innerHeight +
        "|" +
        nextFontSize +
        "|" +
        fits;
      if (report !== lastReport) {
        console.info(
          "[WonglaoGame result-fit] " +
            result.card.id +
            ": " +
            nextFontSize +
            "px at " +
            window.innerWidth +
            "x" +
            window.innerHeight +
            "; " +
            (fits ? "fits" : "NEEDS OWNER REVIEW"),
        );
        lastReport = report;
      }
      if (!fits && nextFontSize === 32) {
        console.warn(
          "[WonglaoGame result-fit] " +
            result.card.id +
            " still exceeds the result frame at 32px on " +
            window.innerWidth +
            "x" +
            window.innerHeight +
            ". Stop and request owner review; no text is clipped or truncated.",
        );
      }
    };

    const scheduleFit = () => {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = window.requestAnimationFrame(fitPrompt);
    };
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(scheduleFit);
    observer?.observe(card);
    observer?.observe(content);
    observer?.observe(prompt);
    scheduleFit();
    window.addEventListener("resize", scheduleFit);
    void document.fonts.ready.then(scheduleFit);

    return () => {
      disposed = true;
      observer?.disconnect();
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", scheduleFit);
    };
  }, [game.result, resultAction]);

  useEffect(() => {
    const fallbackDelay: Partial<Record<WheelPhase, number>> = {
      spinning: 5_200,
      flashing: 720,
      zoomIn: 520,
      zoomOut: 520,
    };
    const delay = fallbackDelay[game.phase];
    if (delay === undefined) return;

    const timer = window.setTimeout(
      () => dispatch({ type: "ANIMATION_END", expectedPhase: game.phase }),
      delay,
    );
    return () => window.clearTimeout(timer);
  }, [game.phase]);

  useEffect(() => {
    const isStandaloneApp =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;

    // Keep the edge gesture as a secondary PWA-only fallback; Safari owns its browser-edge Back gesture.
    if (!isStandaloneApp) return;

    const edgeStart = 16;
    const minimumSwipe = 96;
    const maximumVerticalDrift = 48;
    let touchStart: { x: number; y: number } | null = null;

    const handleTouchStart = (event: TouchEvent) => {
      if (isAnimating || event.touches.length !== 1) {
        touchStart = null;
        return;
      }

      const touch = event.touches.item(0);
      touchStart =
        touch && touch.clientX <= edgeStart ? { x: touch.clientX, y: touch.clientY } : null;
    };

    const handleTouchEnd = (event: TouchEvent) => {
      if (!touchStart || isAnimating) {
        touchStart = null;
        return;
      }

      const touch = event.changedTouches.item(0);
      if (!touch) {
        touchStart = null;
        return;
      }

      const horizontalDistance = touch.clientX - touchStart.x;
      const verticalDistance = Math.abs(touch.clientY - touchStart.y);
      touchStart = null;

      if (horizontalDistance >= minimumSwipe && verticalDistance <= maximumVerticalDrift) {
        window.location.hash = "#home";
      }
    };

    const handleTouchCancel = () => {
      touchStart = null;
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("touchcancel", handleTouchCancel, { passive: true });

    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", handleTouchCancel);
    };
  }, [isAnimating]);

  function prepareSpin(currentRotation: number, currentHistory: DrawHistory) {
    const winnerIndex = Math.floor(Math.random() * wheelCategories.length);
    const result = chooseWheelRound(winnerIndex, wheelCategories, currentHistory);
    const rotation = getWheelTargetRotation(currentRotation, winnerIndex, wheelCategories.length);

    return {
      winnerIndex,
      result,
      rotation,
      drawHistory: result.nextDrawHistory,
    };
  }

  function handleSpin() {
    const canStart =
      game.phase === "idle" || game.phase === "resultReady" || game.phase === "resultZoomed";
    if (!canStart) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const prepared = prepareSpin(game.rotation, game.drawHistory);
    dispatch({ type: "SPIN", prepared, reducedMotion });
  }

  function handleSurfaceClick() {
    if (isAnimating) return;
    if ((game.phase === "resultZoomed" || game.phase === "resultReady") && game.isZoomed) {
      dispatch({ type: "ZOOM_OUT" });
    }
  }

  const canSpin =
    game.phase === "idle" || game.phase === "resultReady" || game.phase === "resultZoomed";

  const centerLabel = game.phase === "idle" ? "แตะกลางวงล้อเพื่อสุ่ม" : "หมุนอีกครั้ง";

  const statusText: Partial<Record<WheelPhase, string>> = {
    spinning: "วงล้อกำลังหมุน...",
    flashing: "ช่องที่ได้กำลังกะพริบ...",
    zoomIn: "กำลังซูมเข้าช่องที่ได้...",
    zoomOut: "กำลังซูมออก...",
  };

  const instructionText = isAnimating
    ? statusText[game.phase]
    : game.phase === "idle"
      ? "แตะกลางวงล้อเพื่อสุ่ม"
      : game.phase === "resultZoomed"
        ? "แตะกลางวงล้อเพื่อสุ่มต่อ · แตะที่อื่นเพื่อซูมออก"
        : "แตะกลางวงล้อเพื่อสุ่มต่อ";

  const renderResult =
    game.result !== null &&
    (game.phase === "zoomIn" ||
      game.phase === "resultZoomed" ||
      game.phase === "zoomOut" ||
      game.phase === "resultReady");
  const showResult =
    game.result !== null && (game.phase === "resultZoomed" || game.phase === "resultReady");

  return (
    <>
      <section
        aria-labelledby="wheel-game-title"
        className={`wheel-game${isImmersive ? " is-immersive" : ""}`}
        onClick={handleSurfaceClick}
        onKeyDown={(event) => {
          if (event.key === "Escape") handleSurfaceClick();
        }}
      >
        <header className="wheel-game-heading">
          <p className="eyebrow">GROUP · 3 คนขึ้นไป</p>
          <h1 id="wheel-game-title">วงล้อสุ่มหมวดหมู่</h1>
          <p>หมุนหนึ่งครั้ง แล้วรับการ์ดจากหมวดที่ได้</p>
        </header>

        <div
          className={`wheel-game-layout${isImmersive ? " is-immersive" : ""}${game.isZoomed ? " is-zoomed" : ""}${game.phase === "zoomOut" ? " is-zooming-out" : ""}`}
        >
          <WheelFace
            isZoomed={game.isZoomed || game.phase === "zoomOut"}
            onFlashAnimationEnd={() =>
              dispatch({ type: "ANIMATION_END", expectedPhase: "flashing" })
            }
            onSpinTransitionEnd={() =>
              dispatch({ type: "ANIMATION_END", expectedPhase: "spinning" })
            }
            onStageTransitionEnd={() => {
              if (game.phase === "zoomIn" || game.phase === "zoomOut") {
                dispatch({ type: "ANIMATION_END", expectedPhase: game.phase });
              }
            }}
            phase={game.phase}
            rotation={game.rotation}
            winnerIndex={game.winnerIndex}
          />

          <div
            className={`wheel-center-anchor${game.isZoomed ? " is-zoomed" : ""}${game.phase === "zoomOut" ? " is-zooming-out" : ""}`}
          >
            <button
              aria-label={centerLabel}
              className="wheel-center-control"
              disabled={!canSpin}
              onClick={(event) => {
                event.stopPropagation();
                handleSpin();
              }}
              type="button"
            >
              {showCenterContent && (
                <span aria-hidden="true" className="wheel-center-content">
                  <span className="wheel-hub-monogram">1Z</span>
                  <span>หมุนอีกครั้ง</span>
                </span>
              )}
            </button>
          </div>

          {!game.isZoomed && game.phase !== "zoomOut" && (
            <p aria-live="polite" className={`wheel-instruction${isAnimating ? " is-status" : ""}`}>
              {instructionText}
            </p>
          )}

          {renderResult && game.result && resultPresentation && (
            <section
              aria-live="polite"
              className={`wheel-result-card is-positioned${showResult ? " is-visible" : " is-hidden"}${game.phase === "zoomOut" ? " is-closing" : ""}`}
              ref={resultCardRef}
            >
              <div className="result-card-content" ref={resultContentRef}>
                <div className="result-card-stack">
                  <p className="result-category">{resultPresentation.title}</p>
                  {resultPresentation.condition && (
                    <p className="result-condition">{resultPresentation.condition}</p>
                  )}
                  <p
                    className="result-prompt"
                    data-card-id={game.result.card.id}
                    ref={resultPromptRef}
                    style={{ fontSize: `${resultFontSize}px` }}
                  >
                    {splitPromptTextForWrapping(resultPresentation.action).map((part) => (
                      <span
                        className={part.keepTogether ? "result-prompt-nowrap" : undefined}
                        key={part.key}
                      >
                        {part.text}
                      </span>
                    ))}
                  </p>
                </div>
                <p className="result-hint">แตะที่ว่างเพื่อกลับ</p>
              </div>
            </section>
          )}
        </div>
      </section>
      <WheelRulesDialog open={rulesOpen} onClose={onCloseRules} />
    </>
  );
}

function WheelRulesDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      aria-labelledby="wheel-rules-title"
      className="rules-dialog"
      onClose={onClose}
      ref={dialogRef}
    >
      <div className="rules-dialog-content">
        <p className="eyebrow">ก่อนเริ่มเล่น</p>
        <h2 id="wheel-rules-title">กติกาวงล้อสุ่ม</h2>
        <ol>
          <li>เล่นเป็นกลุ่มตั้งแต่ 3 คนขึ้นไป</li>
          <li>ส่งมือถือให้คนที่พร้อมอ่านการ์ด แล้วแตะวงกลมตรงกลางวงล้อเพื่อสุ่ม</li>
          <li>ทำตามการ์ดหรือชวนทุกคนในวงเล่นตามข้อความ</li>
          <li>เล่นแบบสมัครใจ ข้ามการ์ดที่ไม่สะดวกได้</li>
          <li>เมื่อพร้อมแล้ว แตะวงกลมตรงกลางวงล้อเพื่อสุ่มรอบใหม่</li>
        </ol>
        <button className="primary-button rules-close-button" onClick={onClose} type="button">
          เข้าใจแล้ว
        </button>
      </div>
    </dialog>
  );
}

function WheelGameScreen({
  onAnimatingChange,
  rulesOpen,
  onCloseRules,
}: {
  onAnimatingChange: (isAnimating: boolean) => void;
  rulesOpen: boolean;
  onCloseRules: () => void;
}) {
  const [game, dispatch] = useReducer(wheelGameReducer, initialWheelGameState);
  const resultCardRef = useRef<HTMLElement>(null);
  const resultContentRef = useRef<HTMLDivElement>(null);
  const resultPromptRef = useRef<HTMLParagraphElement>(null);
  const [resultFontSize, setResultFontSize] = useState(80);

  const isAnimating =
    game.phase === "spinning" ||
    game.phase === "flashing" ||
    game.phase === "zoomIn" ||
    game.phase === "zoomOut";
  const isImmersive = game.isZoomed || game.phase === "zoomOut" || game.phase === "resultReady";
  const showCenterContent =
    game.result !== null &&
    (game.isZoomed || game.phase === "zoomOut" || game.phase === "resultReady");
  const resultPresentation = game.result ? getWheelResultPresentation(game.result.card) : null;
  const resultAction = resultPresentation?.action;

  useEffect(() => {
    onAnimatingChange(isAnimating);
  }, [isAnimating, onAnimatingChange]);

  useEffect(
    () => () => {
      onAnimatingChange(false);
    },
    [onAnimatingChange],
  );

  useLayoutEffect(() => {
    const card = resultCardRef.current;
    const content = resultContentRef.current;
    const prompt = resultPromptRef.current;
    const result = game.result;
    if (!card || !content || !prompt || !resultAction || !result) return;

    let disposed = false;
    let animationFrame = 0;
    let lastReport = "";
    const fitPrompt = () => {
      if (disposed) return;

      let nextFontSize = 80;
      const overflowsAvailableFrame = () =>
        content.scrollHeight > content.clientHeight + 1 ||
        content.scrollWidth > content.clientWidth + 1;

      prompt.style.fontSize = `${nextFontSize}px`;
      while (nextFontSize > 32 && overflowsAvailableFrame()) {
        nextFontSize = Math.max(32, nextFontSize - 2);
        prompt.style.fontSize = `${nextFontSize}px`;
      }

      const fits = !overflowsAvailableFrame();
      prompt.dataset.fitFontSize = String(nextFontSize);
      setResultFontSize((previous) => (previous === nextFontSize ? previous : nextFontSize));

      const report =
        result.card.id +
        "|" +
        window.innerWidth +
        "x" +
        window.innerHeight +
        "|" +
        nextFontSize +
        "|" +
        fits;
      if (report !== lastReport) {
        console.info(
          "[WonglaoGame result-fit] " +
            result.card.id +
            ": " +
            nextFontSize +
            "px at " +
            window.innerWidth +
            "x" +
            window.innerHeight +
            "; " +
            (fits ? "fits" : "NEEDS OWNER REVIEW"),
        );
        lastReport = report;
      }
      if (!fits && nextFontSize === 32) {
        console.warn(
          "[WonglaoGame result-fit] " +
            result.card.id +
            " still exceeds the result frame at 32px on " +
            window.innerWidth +
            "x" +
            window.innerHeight +
            ". Stop and request owner review; no text is clipped or truncated.",
        );
      }
    };

    const scheduleFit = () => {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = window.requestAnimationFrame(fitPrompt);
    };
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(scheduleFit);
    observer?.observe(card);
    observer?.observe(content);
    observer?.observe(prompt);
    scheduleFit();
    window.addEventListener("resize", scheduleFit);
    void document.fonts.ready.then(scheduleFit);

    return () => {
      disposed = true;
      observer?.disconnect();
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", scheduleFit);
    };
  }, [game.result, resultAction]);

  useEffect(() => {
    const fallbackDelay: Partial<Record<WheelPhase, number>> = {
      spinning: 5_200,
      flashing: 720,
      zoomIn: 520,
      zoomOut: 520,
    };
    const delay = fallbackDelay[game.phase];
    if (delay === undefined) return;

    const timer = window.setTimeout(
      () => dispatch({ type: "ANIMATION_END", expectedPhase: game.phase }),
      delay,
    );
    return () => window.clearTimeout(timer);
  }, [game.phase]);

  useEffect(() => {
    const isStandaloneApp =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;

    // Keep the edge gesture as a secondary PWA-only fallback; Safari owns its browser-edge Back gesture.
    if (!isStandaloneApp) return;

    const edgeStart = 16;
    const minimumSwipe = 96;
    const maximumVerticalDrift = 48;
    let touchStart: { x: number; y: number } | null = null;

    const handleTouchStart = (event: TouchEvent) => {
      if (isAnimating || event.touches.length !== 1) {
        touchStart = null;
        return;
      }

      const touch = event.touches.item(0);
      touchStart =
        touch && touch.clientX <= edgeStart ? { x: touch.clientX, y: touch.clientY } : null;
    };

    const handleTouchEnd = (event: TouchEvent) => {
      if (!touchStart || isAnimating) {
        touchStart = null;
        return;
      }

      const touch = event.changedTouches.item(0);
      if (!touch) {
        touchStart = null;
        return;
      }

      const horizontalDistance = touch.clientX - touchStart.x;
      const verticalDistance = Math.abs(touch.clientY - touchStart.y);
      touchStart = null;

      if (horizontalDistance >= minimumSwipe && verticalDistance <= maximumVerticalDrift) {
        window.location.hash = "#home";
      }
    };

    const handleTouchCancel = () => {
      touchStart = null;
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("touchcancel", handleTouchCancel, { passive: true });

    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", handleTouchCancel);
    };
  }, [isAnimating]);

  function prepareSpin(currentRotation: number, currentHistory: DrawHistory) {
    const winnerIndex = Math.floor(Math.random() * wheelCategories.length);
    const result = chooseWheelRound(winnerIndex, wheelCategories, currentHistory);
    const rotation = getWheelTargetRotation(currentRotation, winnerIndex, wheelCategories.length);

    return {
      winnerIndex,
      result,
      rotation,
      drawHistory: result.nextDrawHistory,
    };
  }

  function handleSpin() {
    const canStart =
      game.phase === "idle" || game.phase === "resultReady" || game.phase === "resultZoomed";
    if (!canStart) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const prepared = prepareSpin(game.rotation, game.drawHistory);
    dispatch({ type: "SPIN", prepared, reducedMotion });
  }

  function handleSurfaceClick() {
    if (isAnimating) return;
    if ((game.phase === "resultZoomed" || game.phase === "resultReady") && game.isZoomed) {
      dispatch({ type: "ZOOM_OUT" });
    }
  }

  const canSpin =
    game.phase === "idle" || game.phase === "resultReady" || game.phase === "resultZoomed";

  const centerLabel = game.phase === "idle" ? "แตะกลางวงล้อเพื่อสุ่ม" : "หมุนอีกครั้ง";

  const statusText: Partial<Record<WheelPhase, string>> = {
    spinning: "วงล้อกำลังหมุน...",
    flashing: "ช่องที่ได้กำลังกะพริบ...",
    zoomIn: "กำลังซูมเข้าช่องที่ได้...",
    zoomOut: "กำลังซูมออก...",
  };

  const instructionText = isAnimating
    ? statusText[game.phase]
    : game.phase === "idle"
      ? "แตะกลางวงล้อเพื่อสุ่ม"
      : game.phase === "resultZoomed"
        ? "แตะกลางวงล้อเพื่อสุ่มต่อ · แตะที่อื่นเพื่อซูมออก"
        : "แตะกลางวงล้อเพื่อสุ่มต่อ";

  const renderResult =
    game.result !== null &&
    (game.phase === "zoomIn" ||
      game.phase === "resultZoomed" ||
      game.phase === "zoomOut" ||
      game.phase === "resultReady");
  const showResult =
    game.result !== null && (game.phase === "resultZoomed" || game.phase === "resultReady");

  return (
    <>
      <section
      aria-labelledby="wheel-game-title"
      className={`wheel-game${isImmersive ? " is-immersive" : ""}`}
      onClick={handleSurfaceClick}
      onKeyDown={(event) => {
        if (event.key === "Escape") handleSurfaceClick();
      }}
    >
      <header className="wheel-game-heading">
        <p className="eyebrow">GROUP · 3 คนขึ้นไป</p>
        <h1 id="wheel-game-title">วงล้อสุ่มหมวดหมู่</h1>
        <p>หมุนหนึ่งครั้ง แล้วรับการ์ดจากหมวดที่ได้</p>
      </header>

      <div
        className={`wheel-game-layout${isImmersive ? " is-immersive" : ""}${game.isZoomed ? " is-zoomed" : ""}${game.phase === "zoomOut" ? " is-zooming-out" : ""}`}
      >
        <WheelFace
          isZoomed={game.isZoomed || game.phase === "zoomOut"}
          onFlashAnimationEnd={() => dispatch({ type: "ANIMATION_END", expectedPhase: "flashing" })}
          onSpinTransitionEnd={() => dispatch({ type: "ANIMATION_END", expectedPhase: "spinning" })}
          onStageTransitionEnd={() => {
            if (game.phase === "zoomIn" || game.phase === "zoomOut") {
              dispatch({ type: "ANIMATION_END", expectedPhase: game.phase });
            }
          }}
          phase={game.phase}
          rotation={game.rotation}
          winnerIndex={game.winnerIndex}
        />

        <div
          className={`wheel-center-anchor${game.isZoomed ? " is-zoomed" : ""}${game.phase === "zoomOut" ? " is-zooming-out" : ""}`}
        >
          <button
            aria-label={centerLabel}
            className="wheel-center-control"
            disabled={!canSpin}
            onClick={(event) => {
              event.stopPropagation();
              handleSpin();
            }}
            type="button"
          >
            {showCenterContent && (
              <span aria-hidden="true" className="wheel-center-content">
                <span className="wheel-hub-monogram">1Z</span>
                <span>หมุนอีกครั้ง</span>
              </span>
            )}
          </button>
        </div>

        {!game.isZoomed && game.phase !== "zoomOut" && (
          <p aria-live="polite" className={`wheel-instruction${isAnimating ? " is-status" : ""}`}>
            {instructionText}
          </p>
        )}

        {renderResult && game.result && resultPresentation && (
          <section
            aria-live="polite"
            className={`wheel-result-card is-positioned${showResult ? " is-visible" : " is-hidden"}${game.phase === "zoomOut" ? " is-closing" : ""}`}
            ref={resultCardRef}
          >
            <div className="result-card-content" ref={resultContentRef}>
              <div className="result-card-stack">
                <p className="result-category">{resultPresentation.title}</p>
                {resultPresentation.condition && (
                  <p className="result-condition">{resultPresentation.condition}</p>
                )}
                <p
                  className="result-prompt"
                  data-card-id={game.result.card.id}
                  ref={resultPromptRef}
                  style={{ fontSize: `${resultFontSize}px` }}
                >
                  {splitPromptTextForWrapping(resultPresentation.action).map((part) => (
                    <span
                      className={part.keepTogether ? "result-prompt-nowrap" : undefined}
                      key={part.key}
                    >
                      {part.text}
                    </span>
                  ))}
                </p>
              </div>
              <p className="result-hint">แตะที่ว่างเพื่อกลับ</p>
            </div>
          </section>
        )}
      </div>
      </section>
      <WheelRulesDialog open={rulesOpen} onClose={onCloseRules} />
    </>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>(getScreenFromHash);
  const [wheelAnimating, setWheelAnimating] = useState(false);
  const [wheelRulesOpen, setWheelRulesOpen] = useState(false);

  useEffect(() => {
    const syncScreen = () => setScreen(getScreenFromHash());
    window.addEventListener("hashchange", syncScreen);

    return () => window.removeEventListener("hashchange", syncScreen);
  }, []);

  useEffect(() => {
    if (screen !== "wheel-game") return;

    document.documentElement.classList.add("wheel-screen-active");
    document.body.classList.add("wheel-screen-active");

    return () => {
      document.documentElement.classList.remove("wheel-screen-active");
      document.body.classList.remove("wheel-screen-active");
    };
  }, [screen]);

  return (
    <div className="app-frame">
      <div aria-hidden="true" className="grain-layer" />
      <div className={`page-shell${screen === "wheel-game" ? " page-shell-wheel" : ""}`}>
        <SiteHeader
          navigationDisabled={screen === "wheel-game" && wheelAnimating}
          onOpenRules={() => setWheelRulesOpen(true)}
          screen={screen}
        />
        <main>
          {screen === "home" ? (
            <HomeScreen />
          ) : (
            <WheelGameScreen
              onAnimatingChange={setWheelAnimating}
              onCloseRules={() => setWheelRulesOpen(false)}
              rulesOpen={wheelRulesOpen}
            />
          )}
        </main>
        {screen === "home" && <SiteFooter />}
      </div>
    </div>
  );
}
