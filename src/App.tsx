import { useEffect, useState } from "react";
import { upcomingGames } from "./data/gameCatalog";

type Screen = "home" | "wheel-preview";

function getScreenFromHash(): Screen {
  return window.location.hash === "#wheel" ? "wheel-preview" : "home";
}

function BrandMark() {
  return (
    <svg
      aria-hidden="true"
      className="brand-mark"
      fill="none"
      viewBox="0 0 48 48"
    >
      <circle cx="24" cy="24" r="21" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M24 4.5A19.5 19.5 0 0 1 42.2 17L24 24V4.5Z"
        fill="currentColor"
      />
      <path
        d="M24 24 42.2 17a19.5 19.5 0 0 1-5.7 21.5L24 24Z"
        fill="currentColor"
        opacity=".72"
      />
      <circle cx="24" cy="24" r="4.2" fill="#28221d" />
    </svg>
  );
}

function WheelIllustration() {
  return (
    <svg
      aria-label="ภาพประกอบวงล้อสุ่ม"
      className="wheel-illustration"
      role="img"
      viewBox="0 0 280 280"
    >
      <circle cx="140" cy="144" r="125" fill="#211b17" opacity=".3" />
      <circle
        cx="140"
        cy="140"
        r="116"
        fill="#342b24"
        stroke="#80603d"
        strokeWidth="2"
      />
      <path d="M140 28A112 112 0 0 1 236.99 84L140 140Z" fill="#d89b4a" />
      <path d="M236.99 84A112 112 0 0 1 236.99 196L140 140Z" fill="#89633c" />
      <path d="M236.99 196A112 112 0 0 1 140 252L140 140Z" fill="#b77b3c" />
      <path d="M140 252A112 112 0 0 1 43.01 196L140 140Z" fill="#594332" />
      <path d="M43.01 196A112 112 0 0 1 43.01 84L140 140Z" fill="#9d7952" />
      <path d="M43.01 84A112 112 0 0 1 140 28L140 140Z" fill="#6f5237" />
      <circle cx="140" cy="140" r="112" fill="none" stroke="#e5c18d" strokeWidth="2" />
      <circle cx="140" cy="140" r="75" fill="none" stroke="#f0d7b0" strokeOpacity=".34" />
      <circle cx="140" cy="140" r="32" fill="#2c241e" stroke="#e0b477" strokeWidth="2" />
      <circle cx="140" cy="140" r="8" fill="#e8c99c" />
      <path d="m140 5 13 25h-26L140 5Z" fill="#f0c27d" />
      <path d="m140 5 13 25h-13V5Z" fill="#d89b4a" />
      <circle cx="140" cy="140" r="120" fill="none" stroke="#d89b4a" strokeOpacity=".35" strokeWidth="1" />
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
        <p className="intro-copy">
          เกมเล่นกับเพื่อนที่ส่งมือถือวนกันไปได้เลย
          ไม่ต้องสมัคร ไม่ต้องตั้งห้อง
        </p>
      </section>

      <section aria-labelledby="featured-title" className="featured-game">
        <div className="featured-copy">
          <p className="featured-kicker">เกมแรก · พร้อมเปิดวง</p>
          <h2 id="featured-title">วงล้อสุ่ม</h2>
          <p className="featured-description">
            หมุนวงล้อ แล้วดูว่าใครได้รับคำสั่งถัดไป
          </p>
        </div>
        <div className="featured-art">
          <WheelIllustration />
        </div>
        <a className="primary-button" href="#wheel">
          <span>ดูวงล้อสุ่ม</span>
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

        <div className="game-rail" aria-label="เกมที่กำลังพัฒนา">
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

function WheelPreviewScreen() {
  return (
    <section aria-labelledby="wheel-preview-title" className="wheel-preview">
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

      <div className="preview-content">
        <div className="preview-art">
          <WheelIllustration />
        </div>
        <p className="eyebrow">เกมแรกของวงนี้</p>
        <h1 id="wheel-preview-title">วงล้อกำลังชงอยู่</h1>
        <p className="preview-copy">
          อีกนิดเดียวก็ได้หมุนกันแล้ว
          ตอนนี้แวะกลับไปดูก่อนว่ามีเกมอะไรเตรียมไว้บ้าง
        </p>
        <a className="secondary-button" href="#home">
          กลับไปหน้าหลัก
        </a>
      </div>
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
        <main>{screen === "home" ? <HomeScreen /> : <WheelPreviewScreen />}</main>
        <footer className="site-footer">
          <BrandMark />
          <p>เล่นให้สนุก ดูแลกันในวง</p>
        </footer>
      </div>
    </div>
  );
}