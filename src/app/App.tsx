import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Globe3D, CityScreenPos } from "./components/Globe3D";
import { Toaster, toast } from "sonner";
import emailjs from "@emailjs/browser";

const EMAILJS_SERVICE_ID = "service_7vhpoyc";
const EMAILJS_TEMPLATE_ID = "template_xb49s1w";
const EMAILJS_PUBLIC_KEY = "0JK8QymFVfBFy7Xuj";

// ── Design tokens ──────────────────────────────────────────────────────────
const C = {
  bg: "#06060e",
  navy: "#07112a",
  gold: "#C9A84C",
  goldLight: "#E8D5A3",
  cream: "#F0E8D5",
  muted: "rgba(240, 232, 213, 0.52)",
  border: "rgba(201, 168, 76, 0.2)",
  borderHi: "rgba(201, 168, 76, 0.4)",
};

// ── Countdown ─────────────────────────────────────────────────────────────
const LAUNCH = new Date("2028-09-01T06:00:00Z");
function getTimeLeft() {
  const diff = Math.max(0, LAUNCH.getTime() - Date.now());
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
  };
}

// ── Reusable bits ─────────────────────────────────────────────────────────
function EyebrowLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
      <div
        style={{
          width: "2.5rem",
          height: "1px",
          background: C.gold,
          opacity: 0.55,
        }}
      />
      <span
        style={{
          color: C.gold,
          letterSpacing: "0.32em",
          fontSize: "0.58rem",
          opacity: 0.85,
        }}
      >
        {children}
      </span>
      <div
        style={{
          width: "2.5rem",
          height: "1px",
          background: C.gold,
          opacity: 0.55,
        }}
      />
    </div>
  );
}

function EyebrowLeft({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
      <div
        style={{
          width: "2.5rem",
          height: "1px",
          background: C.gold,
          opacity: 0.55,
        }}
      />
      <span
        style={{
          color: C.gold,
          letterSpacing: "0.32em",
          fontSize: "0.58rem",
          opacity: 0.85,
        }}
      >
        {children}
      </span>
    </div>
  );
}

function Diamond({
  size = 6,
  opacity = 0.8,
}: {
  size?: number;
  opacity?: number;
}) {
  return (
    <div
      style={{
        width: size,
        height: size,
        background: C.gold,
        transform: "rotate(45deg)",
        opacity,
        flexShrink: 0,
      }}
    />
  );
}

function OrnamentDivider() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
      <div
        style={{
          flex: 1,
          height: "1px",
          background: `linear-gradient(to right, transparent, ${C.borderHi})`,
        }}
      />
      <Diamond size={5} />
      <Diamond size={7} />
      <Diamond size={5} />
      <div
        style={{
          flex: 1,
          height: "1px",
          background: `linear-gradient(to left, transparent, ${C.borderHi})`,
        }}
      />
    </div>
  );
}

// ── Logo SVG ──────────────────────────────────────────────────────────────
function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" fill="none">
      <circle cx="22" cy="22" r="20" stroke={C.gold} strokeWidth="0.7" />
      <circle
        cx="22"
        cy="22"
        r="13.5"
        stroke={C.gold}
        strokeWidth="0.4"
        opacity="0.5"
      />
      <line
        x1="22"
        y1="2"
        x2="22"
        y2="8"
        stroke={C.gold}
        strokeWidth="0.5"
        opacity="0.6"
      />
      <line
        x1="22"
        y1="36"
        x2="22"
        y2="42"
        stroke={C.gold}
        strokeWidth="0.5"
        opacity="0.6"
      />
      <line
        x1="2"
        y1="22"
        x2="8"
        y2="22"
        stroke={C.gold}
        strokeWidth="0.5"
        opacity="0.6"
      />
      <line
        x1="36"
        y1="22"
        x2="42"
        y2="22"
        stroke={C.gold}
        strokeWidth="0.5"
        opacity="0.6"
      />
      <text
        x="22"
        y="27"
        textAnchor="middle"
        fill={C.gold}
        fontSize="12"
        fontFamily="Cormorant Garamond, serif"
        fontWeight="400"
        letterSpacing="2"
      >
        LV
      </text>
    </svg>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────
export default function App() {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [cityPos, setCityPos] = useState<CityScreenPos | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);

  const slides = [
    { src: "/lv8.png", label: "THE SUITE" },
    { src: "/lv9.png", label: "THE SERVICE" },
    { src: "/lv5.png", label: "AIRCRAFT VIEW" },
    { src: "/lv6.png", label: "AIRCRAFT VIEW II" },
    { src: "/lv7.png", label: "AIRCRAFT VIEW III" },
    { src: "/lv10.jpeg", label: "BOARDING DESK VIEW" },
  ];

  useEffect(() => {
    const id = setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    const id = setInterval(
      () => setSlideIndex((i) => (i + 1) % slides.length),
      4500,
    );
    return () => clearInterval(id);
  }, [slides.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || submitted) return;

    emailjs
      .send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        { user_email: email },
        EMAILJS_PUBLIC_KEY,
      )
      .then(() => {
        setSubmitted(true);
        toast.success("Your name has been noted. We'll be in touch.", {
          duration: 4000,
          style: {
            background: "#0a1228",
            border: `1px solid ${C.borderHi}`,
            color: C.goldLight,
            fontFamily: "Cormorant Garamond, serif",
            letterSpacing: "0.05em",
          },
        });
      })
      .catch(() => {
        toast.error("Something went wrong. Please try again.", {
          duration: 4000,
          style: {
            background: "#0a1228",
            border: `1px solid rgba(255,80,80,0.4)`,
            color: C.goldLight,
            fontFamily: "Cormorant Garamond, serif",
            letterSpacing: "0.05em",
          },
        });
      });
  };

  const labelStyle = (visible: boolean): React.CSSProperties => ({
    position: "absolute",
    pointerEvents: "none",
    opacity: visible ? 1 : 0,
    transition: "opacity 0.3s",
    transform: "translate(10px, -50%)",
  });

  return (
    <>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { overflow-x: hidden; max-width: 100%; }
        body { background: ${C.bg}; overflow-x: hidden; max-width: 100%; }
        img { max-width: 100%; display: block; }
        ::placeholder { color: rgba(240,232,213,0.3); }
        input:focus { outline: none; border-color: ${C.borderHi} !important; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: ${C.bg}; }
        ::-webkit-scrollbar-thumb { background: rgba(201,168,76,0.3); }

        /* Responsive Layout Classes */
        .pad-x { padding-left: 3rem; padding-right: 3rem; }
        .pad-y-section { padding-top: 7rem; padding-bottom: 7rem; }
        .nav-container { padding: 1.4rem 3rem; }
        .footer-container { padding: 2.5rem 3rem; }
        .form-row { display: flex; flex-direction: row; width: 100%; }
        .form-input { border-right: none !important; }
        .countdown-row { display: flex; gap: 1.6rem; align-items: flex-end; }
        .hide-mobile { display: flex; }
        .slideshow-box { height: 540px; }

        @media (max-width: 900px) {
          .hero-grid { grid-template-columns: 1fr !important; }
          .hero-globe { height: 60vw !important; min-height: 280px !important; order: -1; }
          .route-grid { grid-template-columns: 1fr !important; }
          .route-connector { display: none !important; }
          .who-grid { grid-template-columns: 1fr !important; gap: 3rem !important; }
          .feat-grid { grid-template-columns: 1fr 1fr !important; }
          .slideshow-box { height: 380px !important; }
        }

        /* Mobile specific overrides */
        @media (max-width: 560px) {
          .feat-grid { grid-template-columns: 1fr !important; }
          .pad-x { padding-left: 1rem !important; padding-right: 1rem !important; }
          .pad-y-section { padding-top: 3.5rem !important; padding-bottom: 3.5rem !important; }
          .nav-container { padding: 0.75rem 1rem !important; }
          .footer-container { padding: 2rem 1rem !important; justify-content: center !important; text-align: center; }

          .form-row { flex-direction: column !important; gap: 0.8rem; }
          .form-input { border-right: 1px solid ${C.border} !important; width: 100%; }
          .form-button { width: 100%; }

          .countdown-row { gap: 0.5rem !important; }
          .hide-mobile { display: none !important; }
          .footer-logo-row { flex-direction: column; gap: 1rem; }
          .hero-globe { height: 55vw !important; min-height: 220px !important; }
          .hero-pt { padding-top: 5rem !important; }
          .slideshow-box { height: clamp(220px, 58vw, 340px) !important; }
          .who-grid { gap: 2rem !important; }
          .route-card-pad { padding: 1.2rem 1.2rem 1.8rem !important; }
        }
      `}</style>

      <Toaster position="top-center" />

      <div
        style={{
          background: C.bg,
          color: C.cream,
          fontFamily: "Inter, sans-serif",
          overflowX: "hidden",
          width: "100%",
        }}
      >
        {/* ── NAVBAR ──────────────────────────────────────────────────── */}
        <nav
          className="nav-container"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 200,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backdropFilter: scrolled ? "blur(20px)" : "none",
            background: scrolled ? "rgba(6,6,14,0.88)" : "transparent",
            borderBottom: `1px solid ${scrolled ? C.border : "transparent"}`,
            transition: "all 0.5s ease",
          }}
        >
          <img
            src="/transparent-logo.png"
            alt="Lux Voyage Airways"
            style={{ height: "clamp(48px, 10vw, 80px)", width: "auto" }}
          />

          <div style={{ display: "flex", alignItems: "center", gap: "2rem" }}>
            <div
              className="hide-mobile"
              style={{ gap: "0.4rem", alignItems: "center" }}
            >
              <div
                style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background: C.gold,
                  opacity: 0.7,
                }}
              />
              <span
                style={{
                  color: C.muted,
                  fontSize: "0.6rem",
                  letterSpacing: "0.2em",
                }}
              >
                LUX — LOS
              </span>
            </div>
            <a
              href="#waitlist"
              style={{
                color: C.gold,
                border: `1px solid ${C.border}`,
                padding: "0.55rem 1.3rem",
                fontSize: "0.58rem",
                letterSpacing: "0.22em",
                textDecoration: "none",
                transition: "all 0.3s",
                whiteSpace: "nowrap",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background =
                  "rgba(201,168,76,0.1)";
                (e.currentTarget as HTMLElement).style.borderColor = C.borderHi;
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background =
                  "transparent";
                (e.currentTarget as HTMLElement).style.borderColor = C.border;
              }}
            >
              REQUEST ACCESS
            </a>
          </div>
        </nav>

        {/* ── HERO ────────────────────────────────────────────────────── */}
        <section
          className="pad-x"
          style={{
            minHeight: "100vh",
            position: "relative",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
          }}
        >
          {/* Background radial glow */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 0,
              background:
                "radial-gradient(ellipse 75% 75% at 65% 50%, rgba(10,24,55,0.85) 0%, #06060e 68%)",
            }}
          />
          {/* Accent lines */}
          <div
            style={{
              position: "absolute",
              top: "18%",
              left: 0,
              right: 0,
              height: "1px",
              background: C.border,
              opacity: 0.35,
              zIndex: 0,
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: "18%",
              left: 0,
              right: 0,
              height: "1px",
              background: C.border,
              opacity: 0.35,
              zIndex: 0,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 0,
              left: "50%",
              width: "1px",
              height: "100%",
              background: C.border,
              opacity: 0.15,
              zIndex: 0,
            }}
          />

          <div
            className="hero-grid hero-pt"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "1rem",
              width: "100%",
              maxWidth: "1400px",
              margin: "0 auto",
              zIndex: 1,
              paddingTop: "6rem",
              paddingBottom: "2rem",
            }}
          >
            {/* Left: Content */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                gap: "1.8rem",
              }}
            >
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1 }}
              >
                <EyebrowLabel>COMING SOON — 2028</EyebrowLabel>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.2 }}
              >
                <h1
                  style={{
                    fontFamily: "Cormorant Garamond, serif",
                    fontSize: "clamp(3.2rem, 10vw, 7rem)",
                    fontWeight: 300,
                    lineHeight: 0.95,
                    letterSpacing: "-0.01em",
                    color: C.cream,
                    marginBottom: "0.15em",
                  }}
                >
                  LUX VOYAGE
                </h1>
                <h1
                  style={{
                    fontFamily: "Cormorant Garamond, serif",
                    fontSize: "clamp(3.2rem, 10vw, 7rem)",
                    fontWeight: 300,
                    lineHeight: 0.95,
                    letterSpacing: "0.22em",
                    color: C.gold,
                  }}
                >
                  AIRWAYS
                </h1>
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.38 }}
                style={{
                  fontFamily: "Cormorant Garamond, serif",
                  fontStyle: "italic",
                  fontSize: "clamp(1.05rem, 1.8vw, 1.45rem)",
                  color: C.muted,
                  letterSpacing: "0.06em",
                }}
              >
                The Subtle Art of Flying Luxury
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.5 }}
                style={{
                  color: C.muted,
                  maxWidth: "420px",
                  lineHeight: 1.85,
                  fontSize: "0.85rem",
                  letterSpacing: "0.025em",
                }}
              >
                A boutique transcontinental experience connecting Luxembourg and
                Lagos. Where European elegance meets West African warmth — at
                40,000 feet.
              </motion.p>

              {/* Countdown */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.62 }}
              >
                <div
                  style={{
                    fontSize: "0.52rem",
                    letterSpacing: "0.35em",
                    color: C.gold,
                    opacity: 0.72,
                    marginBottom: "0.9rem",
                  }}
                >
                  ESTIMATED INAUGURAL FLIGHT
                </div>
                <div className="countdown-row">
                  {[
                    { val: timeLeft.days, label: "DAYS" },
                    { val: timeLeft.hours, label: "HOURS" },
                    { val: timeLeft.minutes, label: "MINUTES" },
                    { val: timeLeft.seconds, label: "SECONDS" },
                  ].map(({ val, label }, i) => (
                    <div
                      key={label}
                      style={{ textAlign: "center", position: "relative" }}
                    >
                      {i > 0 && (
                        <span
                          className="hide-mobile"
                          style={{
                            position: "absolute",
                            left: "-0.95rem",
                            top: "0.1em",
                            fontFamily: "Cormorant Garamond, serif",
                            fontSize: "clamp(1.6rem, 3vw, 2.4rem)",
                            fontWeight: 300,
                            color: C.gold,
                            opacity: 0.4,
                          }}
                        >
                          :
                        </span>
                      )}
                      <div
                        style={{
                          fontFamily: "Cormorant Garamond, serif",
                          fontSize: "clamp(1.8rem, 4vw, 3rem)",
                          fontWeight: 300,
                          color: C.cream,
                          lineHeight: 1,
                          minWidth: "2.5rem",
                          letterSpacing: "-0.01em",
                        }}
                      >
                        {String(val).padStart(2, "0")}
                      </div>
                      <div
                        style={{
                          fontSize: "0.4rem",
                          letterSpacing: "0.22em",
                          color: C.gold,
                          opacity: 0.65,
                          marginTop: "0.4rem",
                        }}
                      >
                        {label}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Email form */}
              <motion.form
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.74 }}
                onSubmit={handleSubmit}
                className="form-row"
                style={{ maxWidth: "440px" }}
              >
                <input
                  type="email"
                  className="form-input"
                  placeholder="Your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={submitted}
                  style={{
                    flex: 1,
                    background: "rgba(255,255,255,0.035)",
                    border: `1px solid ${C.border}`,
                    padding: "0.85rem 1.1rem",
                    color: C.cream,
                    fontSize: "0.8rem",
                    letterSpacing: "0.02em",
                    fontFamily: "Inter, sans-serif",
                  }}
                />
                <button
                  type="submit"
                  className="form-button"
                  disabled={submitted}
                  style={{
                    background: submitted ? "rgba(201,168,76,0.12)" : C.gold,
                    color: submitted ? C.gold : "#06060e",
                    border: submitted ? `1px solid ${C.border}` : "none",
                    padding: "0.85rem 1.4rem",
                    cursor: submitted ? "default" : "pointer",
                    fontSize: "0.58rem",
                    letterSpacing: "0.22em",
                    fontWeight: 500,
                    fontFamily: "Inter, sans-serif",
                    transition: "all 0.3s",
                    whiteSpace: "nowrap",
                  }}
                >
                  {submitted ? "✓ REGISTERED" : "JOIN WAITLIST"}
                </button>
              </motion.form>
            </div>

            {/* Right: 3D Globe */}
            <motion.div
              className="hero-globe"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.6, delay: 0.3 }}
              style={{
                height: "90vh",
                minHeight: "520px",
                position: "relative",
              }}
            >
              <Globe3D onCityPositions={setCityPos} />

              {cityPos && (
                <div
                  style={{
                    ...labelStyle(cityPos.lux.visible),
                    left: cityPos.lux.x,
                    top: cityPos.lux.y,
                  }}
                >
                  <div
                    style={{
                      background: "rgba(6,6,14,0.7)",
                      border: `1px solid ${C.border}`,
                      padding: "0.35rem 0.6rem",
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "0.5rem",
                        letterSpacing: "0.3em",
                        color: C.gold,
                        opacity: 0.85,
                      }}
                    >
                      LUXEMBOURG
                    </div>
                    <div
                      style={{
                        fontSize: "0.42rem",
                        color: C.muted,
                        letterSpacing: "0.1em",
                      }}
                    >
                      49.6°N · 6.1°E
                    </div>
                  </div>
                </div>
              )}

              {cityPos && (
                <div
                  style={{
                    ...labelStyle(cityPos.lagos.visible),
                    left: cityPos.lagos.x,
                    top: cityPos.lagos.y,
                  }}
                >
                  <div
                    style={{
                      background: "rgba(6,6,14,0.7)",
                      border: `1px solid ${C.border}`,
                      padding: "0.35rem 0.6rem",
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "0.5rem",
                        letterSpacing: "0.3em",
                        color: C.gold,
                        opacity: 0.85,
                      }}
                    >
                      LAGOS
                    </div>
                    <div
                      style={{
                        fontSize: "0.42rem",
                        color: C.muted,
                        letterSpacing: "0.1em",
                      }}
                    >
                      6.5°N · 3.4°E
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </section>

        {/* ── ORNAMENT ────────────────────────────────────────────────── */}
        <div className="pad-x">
          <OrnamentDivider />
        </div>

        {/* ── ROUTE SECTION ───────────────────────────────────────────── */}
        <section
          className="pad-y-section pad-x"
          style={{ position: "relative" }}
        >
          <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              style={{ textAlign: "center", marginBottom: "5.5rem" }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  marginBottom: "1.6rem",
                }}
              >
                <EyebrowLabel>THE INAUGURAL ROUTE</EyebrowLabel>
              </div>
              <h2
                style={{
                  fontFamily: "Cormorant Garamond, serif",
                  fontSize: "clamp(2.2rem, 4.5vw, 4rem)",
                  fontWeight: 300,
                  letterSpacing: "0.04em",
                  color: C.cream,
                  marginBottom: "1rem",
                  lineHeight: 1.1,
                }}
              >
                Two Worlds.
                <br />
                <em style={{ color: C.gold, fontStyle: "italic" }}>
                  One Flight.
                </em>
              </h2>
              <p
                style={{
                  color: C.muted,
                  maxWidth: "480px",
                  margin: "0 auto",
                  lineHeight: 1.85,
                  fontSize: "0.85rem",
                  letterSpacing: "0.02em",
                }}
              >
                Our inaugural service bridges the financial heart of Europe with
                the economic powerhouse of West Africa — exclusively, directly,
                luxuriously.
              </p>
            </motion.div>

            {/* Route cards */}
            <div
              className="route-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 80px 1fr",
                gap: "2rem",
                alignItems: "center",
              }}
            >
              {/* Luxembourg */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.9 }}
                viewport={{ once: true }}
                style={{
                  border: `1px solid ${C.border}`,
                  overflow: "hidden",
                  background: `linear-gradient(160deg, rgba(10,22,50,0.6) 0%, rgba(6,6,14,0.6) 100%)`,
                }}
              >
                <div
                  style={{
                    height: "240px",
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  <img
                    src="https://images.unsplash.com/photo-1588336899284-950764f07147?w=700&q=80"
                    alt="Luxembourg City"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      opacity: 0.65,
                      transition: "transform 0.6s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.transform = "scale(1.04)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.transform = "scale(1)")
                    }
                  />
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "linear-gradient(to top, rgba(6,6,14,0.95) 0%, rgba(6,6,14,0.1) 55%)",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      top: "1rem",
                      left: "1.5rem",
                      fontSize: "0.5rem",
                      letterSpacing: "0.35em",
                      color: C.gold,
                      opacity: 0.8,
                    }}
                  >
                    DEPARTURE
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      bottom: "1.2rem",
                      left: "1.8rem",
                      fontFamily: "Cormorant Garamond, serif",
                      fontSize: "0.7rem",
                      letterSpacing: "0.3em",
                      color: C.goldLight,
                    }}
                  >
                    LUX · LUXEMBOURG
                  </div>
                </div>
                <div className="route-card-pad" style={{ padding: "1.8rem 2.2rem 2.4rem" }}>
                  <h3
                    style={{
                      fontFamily: "Cormorant Garamond, serif",
                      fontSize: "2rem",
                      fontWeight: 300,
                      color: C.cream,
                      marginBottom: "0.6rem",
                    }}
                  >
                    Luxembourg City
                  </h3>
                  <p
                    style={{
                      color: C.muted,
                      fontSize: "0.82rem",
                      lineHeight: 1.8,
                      marginBottom: "1.2rem",
                    }}
                  >
                    Europe's premier financial and diplomatic hub. Home to
                    international institutions, investment funds, and refined
                    European culture.
                  </p>
                  <div style={{ display: "flex", gap: "1.5rem" }}>
                    {[
                      ["49.6° N", ""],
                      ["6.1° E", ""],
                      ["Findel Airport", "LUX"],
                    ].map(([v, l]) => (
                      <div key={v}>
                        <div
                          style={{
                            fontSize: "0.58rem",
                            color: C.gold,
                            letterSpacing: "0.15em",
                            opacity: 0.9,
                          }}
                        >
                          {v}
                        </div>
                        {l && (
                          <div
                            style={{
                              fontSize: "0.48rem",
                              color: C.muted,
                              letterSpacing: "0.2em",
                              marginTop: "2px",
                            }}
                          >
                            {l}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* Connector */}
              <div
                className="route-connector"
                style={{
                  textAlign: "center",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <div
                  style={{
                    width: "1px",
                    height: "2.5rem",
                    background: `linear-gradient(to bottom, transparent, ${C.gold})`,
                    opacity: 0.35,
                  }}
                />
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    border: `1px solid ${C.border}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: "rotate(45deg)",
                    background: "rgba(201,168,76,0.06)",
                  }}
                >
                  <span
                    style={{
                      transform: "rotate(-45deg)",
                      fontSize: "1.1rem",
                      color: C.gold,
                    }}
                  >
                    ✈
                  </span>
                </div>
                <div
                  style={{
                    fontSize: "0.45rem",
                    letterSpacing: "0.25em",
                    color: C.muted,
                  }}
                >
                  DIRECT
                </div>
                <div
                  style={{
                    width: "1px",
                    height: "2.5rem",
                    background: `linear-gradient(to bottom, ${C.gold}, transparent)`,
                    opacity: 0.35,
                  }}
                />
              </div>

              {/* Lagos */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.9 }}
                viewport={{ once: true }}
                style={{
                  border: `1px solid ${C.border}`,
                  overflow: "hidden",
                  background: `linear-gradient(160deg, rgba(10,22,50,0.6) 0%, rgba(6,6,14,0.6) 100%)`,
                }}
              >
                <div
                  style={{
                    height: "240px",
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  <img
                    src="https://images.unsplash.com/photo-1770770155448-8461474b4e7a?w=700&q=80"
                    alt="Lagos City"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      opacity: 0.65,
                      transition: "transform 0.6s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.transform = "scale(1.04)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.transform = "scale(1)")
                    }
                  />
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "linear-gradient(to top, rgba(6,6,14,0.95) 0%, rgba(6,6,14,0.1) 55%)",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      top: "1rem",
                      left: "1.5rem",
                      fontSize: "0.5rem",
                      letterSpacing: "0.35em",
                      color: C.gold,
                      opacity: 0.8,
                    }}
                  >
                    ARRIVAL
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      bottom: "1.2rem",
                      left: "1.8rem",
                      fontFamily: "Cormorant Garamond, serif",
                      fontSize: "0.7rem",
                      letterSpacing: "0.3em",
                      color: C.goldLight,
                    }}
                  >
                    LOS · LAGOS
                  </div>
                </div>
                <div className="route-card-pad" style={{ padding: "1.8rem 2.2rem 2.4rem" }}>
                  <h3
                    style={{
                      fontFamily: "Cormorant Garamond, serif",
                      fontSize: "2rem",
                      fontWeight: 300,
                      color: C.cream,
                      marginBottom: "0.6rem",
                    }}
                  >
                    Lagos
                  </h3>
                  <p
                    style={{
                      color: C.muted,
                      fontSize: "0.82rem",
                      lineHeight: 1.8,
                      marginBottom: "1.2rem",
                    }}
                  >
                    West Africa's economic powerhouse. A city of extraordinary
                    energy, culture, and relentless ambition driving a
                    continental renaissance.
                  </p>
                  <div style={{ display: "flex", gap: "1.5rem" }}>
                    {[
                      ["6.5° N", ""],
                      ["3.4° E", ""],
                      ["Murtala Muhammed", "LOS"],
                    ].map(([v, l]) => (
                      <div key={v}>
                        <div
                          style={{
                            fontSize: "0.58rem",
                            color: C.gold,
                            letterSpacing: "0.15em",
                            opacity: 0.9,
                          }}
                        >
                          {v}
                        </div>
                        {l && (
                          <div
                            style={{
                              fontSize: "0.48rem",
                              color: C.muted,
                              letterSpacing: "0.2em",
                              marginTop: "2px",
                            }}
                          >
                            {l}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ── ORNAMENT ────────────────────────────────────────────────── */}
        <div className="pad-x">
          <OrnamentDivider />
        </div>

        {/* ── EXPERIENCE SECTION ──────────────────────────────────────── */}
        <section
          className="pad-y-section pad-x"
          style={{
            position: "relative",
            background:
              "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(10,24,58,0.45) 0%, transparent 70%)",
          }}
        >
          <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              style={{ textAlign: "center", marginBottom: "5rem" }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  marginBottom: "1.6rem",
                }}
              >
                <EyebrowLabel>THE EXPERIENCE</EyebrowLabel>
              </div>
              <h2
                style={{
                  fontFamily: "Cormorant Garamond, serif",
                  fontSize: "clamp(2.2rem, 4.5vw, 4rem)",
                  fontWeight: 300,
                  letterSpacing: "0.04em",
                  color: C.cream,
                  lineHeight: 1.15,
                }}
              >
                Crafted for the Exceptional
              </h2>
            </motion.div>

            {/* Features */}
            <div
              className="feat-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: "1px",
                background: C.border,
              }}
            >
              {[
                {
                  number: "01",
                  title: "Lie-Flat Suites",
                  desc: "Spacious private suites with lie-flat beds, fine linens, and an ambient environment designed for complete rest at altitude.",
                  icon: "⬦",
                },
                {
                  number: "02",
                  title: "Personal Concierge",
                  desc: "A dedicated attendant for every guest. VIP ground handling, priority immigration facilitation, and seamless service from door to door.",
                  icon: "◈",
                },
                {
                  number: "03",
                  title: "Fine Dining Aloft",
                  desc: "A curated culinary journey blending European culinary artistry with West African heritage. Premium champagne and wine selection.",
                  icon: "❦",
                },
                {
                  number: "04",
                  title: "Seamless Transit",
                  desc: "VIP terminal access, streamlined boarding procedures, and minimal congestion — because your time is the ultimate luxury.",
                  icon: "⊕",
                },
              ].map((feat, i) => (
                <motion.div
                  key={feat.number}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: i * 0.12 }}
                  viewport={{ once: true }}
                  style={{
                    background: C.bg,
                    padding: "2.8rem 2rem 2.8rem",
                    position: "relative",
                    cursor: "default",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.background =
                      "rgba(10,22,50,0.8)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.background = C.bg;
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: "2rem",
                    }}
                  >
                    <span
                      style={{
                        color: C.gold,
                        fontSize: "1.6rem",
                        opacity: 0.75,
                      }}
                    >
                      {feat.icon}
                    </span>
                    <span
                      style={{
                        fontFamily: "Cormorant Garamond, serif",
                        fontSize: "0.65rem",
                        letterSpacing: "0.2em",
                        color: C.gold,
                        opacity: 0.35,
                      }}
                    >
                      {feat.number}
                    </span>
                  </div>
                  <h4
                    style={{
                      fontFamily: "Cormorant Garamond, serif",
                      fontSize: "1.3rem",
                      fontWeight: 400,
                      color: C.cream,
                      marginBottom: "0.9rem",
                      letterSpacing: "0.02em",
                    }}
                  >
                    {feat.title}
                  </h4>
                  <p
                    style={{
                      color: C.muted,
                      fontSize: "0.78rem",
                      lineHeight: 1.85,
                    }}
                  >
                    {feat.desc}
                  </p>
                  <div
                    style={{
                      position: "absolute",
                      bottom: 0,
                      left: "2rem",
                      width: "2.5rem",
                      height: "1px",
                      background: C.gold,
                      opacity: 0.4,
                      transition: "width 0.4s",
                    }}
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── ORNAMENT ────────────────────────────────────────────────── */}
        <div className="pad-x">
          <OrnamentDivider />
        </div>

        {/* ── GALLERY SECTION ─────────────────────────────────────────── */}
        <section
          className="pad-y-section pad-x"
          style={{ position: "relative" }}
        >
          <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              style={{ textAlign: "center", marginBottom: "4rem" }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  marginBottom: "1.6rem",
                }}
              >
                <EyebrowLabel>THE ATMOSPHERE</EyebrowLabel>
              </div>
              <h2
                style={{
                  fontFamily: "Cormorant Garamond, serif",
                  fontSize: "clamp(2.2rem, 4.5vw, 4rem)",
                  fontWeight: 300,
                  letterSpacing: "0.04em",
                  color: C.cream,
                  lineHeight: 1.15,
                }}
              >
                A Journey Worth
                <br />
                <em style={{ fontStyle: "italic", color: C.gold }}>
                  Remembering
                </em>
              </h2>
            </motion.div>

            {/* Slideshow */}
            <div
              className="slideshow-box"
              style={{
                position: "relative",
                overflow: "hidden",
                border: `1px solid ${C.border}`,
              }}
            >
              {slides.map((slide, i) => (
                <div
                  key={slide.src}
                  style={{
                    position: "absolute",
                    inset: 0,
                    opacity: i === slideIndex ? 1 : 0,
                    transition: "opacity 1.1s ease",
                    zIndex: i === slideIndex ? 1 : 0,
                  }}
                >
                  <img
                    src={slide.src}
                    alt={slide.label}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "linear-gradient(to top, rgba(6,6,14,0.85) 0%, rgba(6,6,14,0.15) 55%)",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      bottom: "3.5rem",
                      left: "2.5rem",
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "Cormorant Garamond, serif",
                        fontSize: "0.58rem",
                        letterSpacing: "0.35em",
                        color: C.gold,
                        opacity: 0.75,
                        marginBottom: "0.5rem",
                      }}
                    >
                      {slide.label}
                    </div>
                  </div>
                </div>
              ))}

              {/* Prev / Next arrows */}
              {(["prev", "next"] as const).map((dir) => (
                <button
                  key={dir}
                  onClick={() =>
                    setSlideIndex((i) =>
                      dir === "prev"
                        ? (i - 1 + slides.length) % slides.length
                        : (i + 1) % slides.length,
                    )
                  }
                  style={{
                    position: "absolute",
                    top: "50%",
                    [dir === "prev" ? "left" : "right"]: "1.5rem",
                    transform: "translateY(-50%)",
                    zIndex: 10,
                    background: "rgba(6,6,14,0.55)",
                    border: `1px solid ${C.border}`,
                    color: C.gold,
                    width: "2.6rem",
                    height: "2.6rem",
                    cursor: "pointer",
                    fontSize: "1rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backdropFilter: "blur(8px)",
                    transition: "border-color 0.3s, background 0.3s",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor =
                      C.borderHi;
                    (e.currentTarget as HTMLElement).style.background =
                      "rgba(201,168,76,0.1)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor =
                      C.border;
                    (e.currentTarget as HTMLElement).style.background =
                      "rgba(6,6,14,0.55)";
                  }}
                >
                  {dir === "prev" ? "‹" : "›"}
                </button>
              ))}

              {/* Dot indicators */}
              <div
                style={{
                  position: "absolute",
                  bottom: "1.4rem",
                  left: "50%",
                  transform: "translateX(-50%)",
                  zIndex: 10,
                  display: "flex",
                  gap: "0.6rem",
                  alignItems: "center",
                }}
              >
                {slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setSlideIndex(i)}
                    style={{
                      width: i === slideIndex ? "1.8rem" : "0.38rem",
                      height: "0.38rem",
                      background:
                        i === slideIndex ? C.gold : "rgba(201,168,76,0.35)",
                      border: "none",
                      cursor: "pointer",
                      padding: 0,
                      transition: "all 0.4s ease",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── WHO WE SERVE ────────────────────────────────────────────── */}
        <section
          className="pad-y-section pad-x"
          style={{
            borderTop: `1px solid ${C.border}`,
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: `url(https://images.unsplash.com/photo-1772721559246-286e6d986d73?w=1600&q=60)`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              opacity: 0.055,
              zIndex: 0,
            }}
          />
          <div
            style={{
              maxWidth: "1200px",
              margin: "0 auto",
              position: "relative",
              zIndex: 1,
            }}
          >
            <div
              className="who-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "7rem",
                alignItems: "center",
              }}
            >
              <motion.div
                initial={{ opacity: 0, x: -25 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.9 }}
                viewport={{ once: true }}
              >
                <div style={{ marginBottom: "2.2rem" }}>
                  <EyebrowLeft>WHO WE SERVE</EyebrowLeft>
                </div>
                <h2
                  style={{
                    fontFamily: "Cormorant Garamond, serif",
                    fontSize: "clamp(2rem, 3.8vw, 3.4rem)",
                    fontWeight: 300,
                    letterSpacing: "0.02em",
                    color: C.cream,
                    marginBottom: "1.8rem",
                    lineHeight: 1.15,
                  }}
                >
                  For Those Who
                  <br />
                  <em style={{ fontStyle: "italic", color: C.gold }}>
                    Demand More
                  </em>
                </h2>
                <p
                  style={{
                    color: C.muted,
                    lineHeight: 1.85,
                    marginBottom: "1.5rem",
                    fontSize: "0.85rem",
                  }}
                >
                  Lux Voyage Airways is designed for a select group of
                  discerning travelers who understand that the journey itself is
                  an expression of who they are.
                </p>
                <p
                  style={{
                    color: C.muted,
                    lineHeight: 1.85,
                    fontSize: "0.85rem",
                  }}
                >
                  Our philosophy — <em>"The Subtle Art of Luxury"</em> — is
                  woven into every detail. Luxury not as ostentation, but as
                  something quietly, deeply felt.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 25 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.9 }}
                viewport={{ once: true }}
              >
                {[
                  "Corporate Executives & Entrepreneurs",
                  "High-Net-Worth Individuals",
                  "Government Officials & Diplomats",
                  "Private Investors & Financiers",
                  "Luxury Lifestyle Travelers",
                  "African Diaspora Business Leaders",
                ].map((item, i) => (
                  <motion.div
                    key={item}
                    initial={{ opacity: 0, x: 15 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: i * 0.08 }}
                    viewport={{ once: true }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                      padding: "1.05rem 0",
                      borderBottom: `1px solid ${C.border}`,
                    }}
                  >
                    <Diamond size={6} />
                    <span
                      style={{
                        color: "rgba(240,232,213,0.82)",
                        fontSize: "0.85rem",
                        letterSpacing: "0.025em",
                      }}
                    >
                      {item}
                    </span>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        {/* ── FINAL WAITLIST CTA ───────────────────────────────────────── */}
        <section
          id="waitlist"
          className="pad-y-section pad-x"
          style={{
            borderTop: `1px solid ${C.border}`,
            position: "relative",
            textAlign: "center",
            background:
              "radial-gradient(ellipse 90% 70% at 50% 50%, rgba(15,32,72,0.5) 0%, transparent 68%)",
          }}
        >
          {/* Decorative corner lines */}
          <div
            style={{
              position: "absolute",
              top: "3rem",
              left: "3rem",
              width: "3rem",
              height: "3rem",
              borderTop: `1px solid ${C.border}`,
              borderLeft: `1px solid ${C.border}`,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: "3rem",
              right: "3rem",
              width: "3rem",
              height: "3rem",
              borderTop: `1px solid ${C.border}`,
              borderRight: `1px solid ${C.border}`,
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: "3rem",
              left: "3rem",
              width: "3rem",
              height: "3rem",
              borderBottom: `1px solid ${C.border}`,
              borderLeft: `1px solid ${C.border}`,
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: "3rem",
              right: "3rem",
              width: "3rem",
              height: "3rem",
              borderBottom: `1px solid ${C.border}`,
              borderRight: `1px solid ${C.border}`,
            }}
          />

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9 }}
            viewport={{ once: true }}
            style={{ maxWidth: "620px", margin: "0 auto" }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginBottom: "2.2rem",
              }}
            >
              <EyebrowLabel>PRIORITY ACCESS</EyebrowLabel>
            </div>

            <h2
              style={{
                fontFamily: "Cormorant Garamond, serif",
                fontSize: "clamp(2.5rem, 5vw, 5rem)",
                fontWeight: 300,
                color: C.cream,
                letterSpacing: "0.02em",
                marginBottom: "1.2rem",
                lineHeight: 1.05,
              }}
            >
              Be First to
              <br />
              <em style={{ fontStyle: "italic", color: C.gold }}>
                Take Flight
              </em>
            </h2>

            <p
              style={{
                color: C.muted,
                lineHeight: 1.85,
                marginBottom: "3.5rem",
                fontSize: "0.85rem",
                maxWidth: "480px",
                margin: "0 auto 3.5rem",
              }}
            >
              Register your interest to receive exclusive priority access when
              we launch. Be among the first to experience the future of
              transcontinental luxury air travel.
            </p>

            <form
              onSubmit={handleSubmit}
              className="form-row"
              style={{ maxWidth: "500px", margin: "0 auto 1.5rem" }}
            >
              <input
                type="email"
                className="form-input"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={submitted}
                style={{
                  flex: 1,
                  background: "rgba(255,255,255,0.04)",
                  border: `1px solid ${C.border}`,
                  padding: "1rem 1.3rem",
                  color: C.cream,
                  fontSize: "0.85rem",
                  letterSpacing: "0.02em",
                  fontFamily: "Inter, sans-serif",
                }}
              />
              <button
                type="submit"
                className="form-button"
                disabled={submitted}
                style={{
                  background: submitted ? "rgba(201,168,76,0.12)" : C.gold,
                  color: submitted ? C.gold : "#06060e",
                  border: submitted ? `1px solid ${C.border}` : "none",
                  padding: "1rem 2rem",
                  cursor: submitted ? "default" : "pointer",
                  fontSize: "0.62rem",
                  letterSpacing: "0.22em",
                  fontFamily: "Inter, sans-serif",
                  transition: "all 0.3s",
                  whiteSpace: "nowrap",
                }}
              >
                {submitted ? "✓ REGISTERED" : "REQUEST ACCESS"}
              </button>
            </form>

            <p
              style={{
                color: C.muted,
                fontSize: "0.62rem",
                letterSpacing: "0.1em",
                opacity: 0.7,
              }}
            >
              Discretion assured. Your details are held in strict confidence.
            </p>
          </motion.div>
        </section>

        {/* ── FOOTER ──────────────────────────────────────────────────── */}
        <footer
          className="footer-container"
          style={{
            borderTop: `1px solid ${C.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "1.5rem",
          }}
        >
          <div
            className="footer-logo-row"
            style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}
          >
             <img
            src="/transparent-logo.png"
            alt="Lux Voyage Airways"
            style={{ height: "clamp(48px, 10vw, 70px)", width: "auto" }}
          />
          </div>

          <div
            style={{
              color: C.muted,
              fontSize: "0.58rem",
              letterSpacing: "0.12em",
              opacity: 0.7,
              textAlign: "center",
            }}
          >
            © 2026 Lux Voyage Airways. All rights reserved. Made by Oluwanifemi.
          </div>

          <div
            className="hide-mobile"
            style={{ gap: "2rem", alignItems: "center" }}
          >
            <div
              style={{
                color: C.muted,
                fontSize: "0.58rem",
                letterSpacing: "0.18em",
              }}
            >
              LUXEMBOURG
            </div>
            <Diamond size={4} opacity={0.4} />
            <div
              style={{
                color: C.muted,
                fontSize: "0.58rem",
                letterSpacing: "0.18em",
              }}
            >
              LAGOS
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
