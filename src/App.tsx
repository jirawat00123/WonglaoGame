import { type RefObject, useEffect, useRef, useState } from "react";
import { upcomingGames } from "./data/gameCatalog";
import { type WheelCategory, wheelCategories } from "./data/wheelContent";
import {
  chooseWheelRound,
  type DrawHistory,
  getWheelTargetRotation,
  type WheelRound,
} from "./game/wheelEngine";

type Screen = "home" | "wheel-game";
type RoundPhase =
  | "ready"
  | "spinning"
  | "winner-flash"
  | "zooming-in"
  | "showing-result"
  | "zooming-out"
  | "result";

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

function SiteHeader() {
  return (
    <header className="site-header">
      <a aria-label="WonglaoGame หน้าหลัก" className="brand" href="#home">
        <BrandMark />
        <span className="brand-wordmark">
          <strong>Wonglao</strong>
          <span>GAME</span>
        </span>
      </a>
      <p className="header-note">ส่งมือถือวนกันไป</p>
    </header>
  );
}

function WheelCategoryIcon({
  category,
}: {
  category: WheelCategory;
}) {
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

type WheelPhase = "idle" | "spinning" | "flashing" | "zoomIn" | "showCard" | "zoomOut";

type PreparedSpin = {
  winnerIndex: number;
  result: WheelRound;
  rotation: number;
  drawHistory: DrawHistory;
};

type WheelGameState = PreparedSpin & {
  phase: WheelPhase;
  pendingSpin: PreparedSpin | null;
};

type WheelGameAction =
  | { type: "START"; prepared: PreparedSpin; reducedMotion: boolean }
  | { type: "REQUEST_NEXT"; prepared: PreparedSpin; reducedMotion: boolean }
  | { type: "ANIMATION_END" };

const initialWheelGameState: WheelGameState = {
  phase: "idle",
  winnerIndex: -1,
  result: null as unknown as WheelRound,
  rotation: 0,
  drawHistory: {},
  pendingSpin: null,
};

function wheelGameReducer(state: WheelGameState, action: WheelGameAction): WheelGameState {
  switch (action.type) {
    case "START": {
      if (state.phase !== "idle") return state;
      return {
        ...action.prepared,
        phase: action.reducedMotion ? "showCard" : "spinning",
        pendingSpin: null,
      };
    }
    case "REQUEST_NEXT": {
      if (state.phase !== "showCard") return state;
      if (action.reducedMotion) {
        return {
          ...action.prepared,
          phase: "showCard",
          pendingSpin: null,
        };
      }
      return {
        ...state,
        phase: "zoomOut",
        pendingSpin: action.prepared,
      };
    }
    case "ANIMATION_END": {
      if (state.phase === "spinning") {
        return { ...state, phase: "flashing" };
      }
      if (state.phase === "flashing") {
        return { ...state, phase: "zoomIn" };
      }
      if (state.phase === "zoomIn") {
        return { ...state, phase: "showCard" };
      }
      if (state.phase === "zoomOut" && state.pendingSpin) {
        return {
          ...state.pendingSpin,
          phase: "spinning",
          pendingSpin: null,
        };
      }
      return state;
    }
  }
}

function WheelFace({
  rotation,
  phase,
  winnerIndex,
  onSpinTransitionEnd,
  onStageTransitionEnd,
  onFlashAnimationEnd,
}: {
  rotation: number;
  phase: WheelPhase;
  winnerIndex: number;
  onSpinTransitionEnd: () => void;
  onStageTransitionEnd: () => void;
  onFlashAnimationEnd: () => void;
}) {
  const isZoomed = phase === "zoomIn" || phase === "showCard";
  const isZoomingOut = phase === "zoomOut";

  return (
    <div
      className={`wheel-stage${isZoomed ? " is-zoomed" : ""}${isZoomingOut ? " is-zooming-out" : ""}`}
      onTransitionEnd={(event) => {
        if (
          event.target === event.currentTarget &&
          event.propertyName === "transform"
        ) {
          onStageTransitionEnd();
        }
      }}
    >
      <div aria-hidden="true" className="wheel-pointer" />
      <div
        className={`wheel-rotor${phase === "spinning" ? " is-spinning" : ""}`}
        onTransitionEnd={(event) => {
          if (
            event.target === event.currentTarget &&
            event.propertyName === "transform"
          ) {
            onSpinTransitionEnd();
          }
        }}
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        <svg className="wheel-face" viewBox="0 0 360 360">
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
    </>
  );
}

function WheelRulesDialog({
  dialogRef,
  onClose,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  onClose: () => void;
}) {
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
          <li>ส่งมือถือให้คนที่พร้อมอ่านการ์ด แล้วกดหมุนวงล้อ</li>
          <li>ทำตามการ์ดหรือชวนทุกคนในวงเล่นตามข้อความ</li>
          <li>เล่นแบบสมัครใจ ข้ามการ์ดที่ไม่สะดวกได้</li>
          <li>เมื่อพร้อมแล้ว กดหมุนอีกครั้งเพื่อสุ่มรอบใหม่</li>
        </ol>
        <button className="primary-button rules-close-button" onClick={onClose} type="button">
          เข้าใจแล้ว
        </button>
      </div>
    </dialog>
  );
}

function WheelGameScreen() {
  const [phase, setPhase] = useState<RoundPhase>("ready");
  const [rotation, setRotation] = useState(0);
  const [round, setRound] = useState<WheelRound | null>(null);
  const [drawHistory, setDrawHistory] = useState<DrawHistory>({});
  const [rulesOpen, setRulesOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (rulesOpen && !dialog.open) dialog.showModal();
    if (!rulesOpen && dialog.open) dialog.close();
  }, [rulesOpen]);

  useEffect(() => {
    if (phase === "ready" || phase === "spinning" || phase === "result") return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shortDelay = reducedMotion ? 120 : undefined;
    const delays: Partial<Record<RoundPhase, number>> = {
      "winner-flash": shortDelay ?? 820,
      "zooming-in": shortDelay ?? 420,
      "showing-result": shortDelay ?? 520,
      "zooming-out": shortDelay ?? 420,
    };
    const nextPhase: Partial<Record<RoundPhase, RoundPhase>> = {
      "winner-flash": "zooming-in",
      "zooming-in": "showing-result",
      "showing-result": "zooming-out",
      "zooming-out": "result",
    };
    const delay = delays[phase];
    const next = nextPhase[phase];

    if (delay === undefined || next === undefined) return;

    const timer = window.setTimeout(() => setPhase(next), delay);
    return () => window.clearTimeout(timer);
  }, [phase]);

  function startSpin() {
    if (phase !== "ready" && phase !== "result") return;

    const nextRound = chooseWheelRound(wheelCategories, drawHistory);
    const winningIndex = wheelCategories.findIndex(
      (category) => category.id === nextRound.category.id,
    );
    const targetRotation = getWheelTargetRotation(rotation, winningIndex, wheelCategories.length);

    setRound(nextRound);
    setDrawHistory(nextRound.nextDrawHistory);
    setRotation(targetRotation);
    setPhase("spinning");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.setTimeout(() => setPhase("winner-flash"), 80);
    }
  }

  function handleWheelTransitionEnd(propertyName: string) {
    if (propertyName === "transform" && phase === "spinning") {
      setPhase("winner-flash");
    }
  }

  const showResult =
    round !== null && (phase === "showing-result" || phase === "zooming-out" || phase === "result");
  const isResolving = phase === "spinning" || phase === "winner-flash" || phase === "zooming-in";
  const statusText: Partial<Record<RoundPhase, string>> = {
    spinning: "วงล้อกำลังหมุน...",
    "winner-flash": "ได้หมวดแล้ว!",
    "zooming-in": "กำลังเปิดผลลัพธ์...",
  };

  return (
    <section aria-labelledby="wheel-game-title" className="wheel-game">
      <a className="back-link" href="#home">
        <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
          <path
            d="M19 12H5m6 6-6-6 6-6"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
        </svg>
        กลับหน้าหลัก
      </a>

      <header className="wheel-game-heading">
        <p className="eyebrow">GROUP · 3 คนขึ้นไป</p>
        <h1 id="wheel-game-title">วงล้อสุ่มหมวดหมู่</h1>
        <p>หมุนหนึ่งครั้ง แล้วรับการ์ดจากหมวดที่ได้</p>
      </header>

      <div className={`wheel-game-layout${showResult ? " has-result" : ""}`}>
        <WheelFace
          onSpinTransitionEnd={handleWheelTransitionEnd}
          phase={phase}
          rotation={rotation}
          winnerId={round?.category.id ?? null}
        />

        {showResult && round && (
          <section aria-live="polite" className="wheel-result-card">
            <p className="result-category">{round.category.label}</p>
            <h2>การ์ดของรอบนี้</h2>
            <p className="result-prompt">{round.card.prompt}</p>
          </section>
        )}
      </div>

      <div className="wheel-controls">
        {phase === "ready" && (
          <>
            <button className="primary-button wheel-main-action" onClick={startSpin} type="button">
              หมุนวงล้อ
            </button>
            <button className="text-button" onClick={() => setRulesOpen(true)} type="button">
              ดูกติกาก่อนเล่น
            </button>
          </>
        )}

        {isResolving && (
          <p aria-live="polite" className="wheel-status">
            {statusText[phase]}
          </p>
        )}

        {phase === "result" && (
          <div className="wheel-result-actions">
            <button className="primary-button wheel-main-action" onClick={startSpin} type="button">
              หมุนอีกครั้ง
            </button>
            <button className="secondary-button" onClick={() => setRulesOpen(true)} type="button">
              ดูกติกา
            </button>
            <a className="text-button home-action" href="#home">
              กลับหน้าหลัก
            </a>
          </div>
        )}
      </div>

      <WheelRulesDialog dialogRef={dialogRef} onClose={() => setRulesOpen(false)} />
    </section>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>(getScreenFromHash);

  useEffect(() => {
    const syncScreen = () => setScreen(getScreenFromHash());
    window.addEventListener("hashchange", syncScreen);

    return () => window.removeEventListener("hashchange", syncScreen);
  }, []);

  return (
    <div className="app-frame">
      <div aria-hidden="true" className="grain-layer" />
      <div className="page-shell">
        <SiteHeader />
        <main>{screen === "home" ? <HomeScreen /> : <WheelGameScreen />}</main>
        <SiteFooter />
      </div>
    </div>
  );
}
