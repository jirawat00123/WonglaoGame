import { useEffect, useRef, useState, type RefObject } from "react";
import { wheelCategories, type WheelCategory } from "./data/wheelContent";
import { chooseWheelRound, getWheelTargetRotation, type DrawHistory, type WheelRound } from "./game/wheelEngine";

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

function WheelCategoryIcon({ icon }: { icon: WheelCategory["icon"] }) {
  switch (icon) {
    case "question":
      return (
        <>
          <circle cx="14" cy="14" r="10.5" />
          <path d="M10.8 10.5a3.35 3.35 0 1 1 5.65 2.42c-1.25 1.14-2.45 1.62-2.45 3.55" />
          <path d="M14 19.2h.01" />
        </>
      );
    case "spark":
      return (
        <>
          <path d="m15.2 1.8-10 13h7l-1.2 9.4 9.8-13h-7l1.4-9.4Z" />
          <path d="m4 4 1 2M22 19l1 2" />
        </>
      );
    case "eye":
      return (
        <>
          <path d="M2 14s4.2-7 12-7 12 7 12 7-4.2 7-12 7S2 14 2 14Z" />
          <circle cx="14" cy="14" r="3.5" />
        </>
      );
    case "vote":
      return (
        <>
          <circle cx="9" cy="8" r="3" />
          <circle cx="19" cy="8" r="3" />
          <path d="M2.8 21v-2.2A5.2 5.2 0 0 1 8 13.6h2a5.2 5.2 0 0 1 5.2 5.2V21" />
          <path d="M16 14h1.5a4.8 4.8 0 0 1 4.7 4.8V21" />
        </>
      );
    case "target":
      return (
        <>
          <circle cx="14" cy="14" r="10.5" />
          <circle cx="14" cy="14" r="5.5" />
          <circle cx="14" cy="14" r="1.3" />
          <path d="m16 12 6-6M18 6h4v4" />
        </>
      );
    case "star":
      return (
        <path d="m14 2.4 3.5 7.1 7.8 1.1-5.65 5.5 1.35 7.75L14 20.2l-7 3.65 1.35-7.75L2.7 10.6l7.8-1.1L14 2.4Z" />
      );
  }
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
  const segmentSize = 360 / segmentCount;
  const startAngle = -90 + index * segmentSize;
  const endAngle = startAngle + segmentSize;
  const start = polarPoint(startAngle, 166);
  const end = polarPoint(endAngle, 166);

  return `M 180 180 L ${start.x} ${start.y} A 166 166 0 0 1 ${end.x} ${end.y} Z`;
}

function WheelFace({
  rotation,
  phase,
  winnerId,
  onSpinTransitionEnd,
}: {
  rotation: number;
  phase: RoundPhase;
  winnerId: WheelCategory["id"] | null;
  onSpinTransitionEnd: (propertyName: string) => void;
}) {
  const isZooming = phase === "zooming-in" || phase === "showing-result";
  const isFlashing = phase === "winner-flash";

  return (
    <div className={`wheel-stage${isZooming ? " is-zooming" : ""}`}>
      <div aria-hidden="true" className="wheel-pointer" />
      <div
        className="wheel-rotor"
        onTransitionEnd={(event) => onSpinTransitionEnd(event.propertyName)}
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        <svg
          aria-label={`วงล้อสุ่ม 6 หมวดหมู่: ${wheelCategories.map((category) => category.label).join(", ")}`}
          className="wheel-face"
          role="img"
          viewBox="0 0 360 360"
        >
          <circle cx="180" cy="180" r="174" fill="#241c16" stroke="#d89b4a" strokeWidth="3" />
          {wheelCategories.map((category, index) => {
            const segmentSize = 360 / wheelCategories.length;
            const centerAngle = -90 + index * segmentSize + segmentSize / 2;
            const iconPosition = polarPoint(centerAngle, 105);
            const isWinner = winnerId === category.id && phase !== "spinning";

            return (
              <g
                aria-label={category.label}
                role="group"
                className={`wheel-segment${isWinner ? " is-winner" : ""}${isWinner && isFlashing ? " is-flashing" : ""}`}
                key={category.id}
              >
                <title>{`หมวด ${category.label}`}</title>
                <path
                  d={wheelSegmentPath(index, wheelCategories.length)}
                  fill={wheelColors[index]}
                  stroke="#e4c18d"
                  strokeOpacity=".72"
                  strokeWidth="2"
                />
                <g
                  className="wheel-segment-icon"
                  transform={`translate(${iconPosition.x - 14} ${iconPosition.y - 14})`}
                >
                  <WheelCategoryIcon icon={category.icon} />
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
          {[
            ["02", "จริงหรือกล้า", "เลือกตอบให้จริง หรือรับคำท้า"],
            ["03", "เกมทายใจ", "ลองเดาว่าเพื่อนคิดอะไรอยู่"],
            ["04", "เกมโหวต", "ชี้พร้อมกันว่าใครเข้าข่ายที่สุด"],
            ["05", "เกมท้าทาย", "คำสั่งสนุก ๆ สำหรับคนในวง"],
            ["06", "Deep Talk", "คำถามชวนคุยให้รู้จักกันมากขึ้น"],
          ].map(([number, title, description]) => (
            <article className="upcoming-card" key={number}>
              <div className="upcoming-card-top">
                <span className="game-number">{number}</span>
                <span className="game-status">กำลังชง...</span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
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
    round !== null &&
    (phase === "showing-result" || phase === "zooming-out" || phase === "result");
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
