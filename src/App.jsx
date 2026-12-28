import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import "./App.css";

const API_BASE_URL = "http://localhost:3001";

function BusinessModel3D({ businessName, businessProduct }) {
  const [angle, setAngle] = useState(-25);
  const [zoom, setZoom] = useState(1);
  const [dragStart, setDragStart] = useState(null);
  const [dragAngle, setDragAngle] = useState(-25);
  const floors = Math.max(
    2,
    Math.min(
      5,
      /hotel|office|tower|apartment|hospital/i.test(businessProduct) ? 4 : 2,
    ),
  );
  const windows = Array.from({ length: floors * 5 }, (_, i) => i);
  const box = (w, h, d, color, x = 0, y = 0, z = 0) => ({
    position: "absolute",
    width: w,
    height: h,
    left: "50%",
    top: "50%",
    background: color,
    transform: `translate(-50%,-50%) translate3d(${x}px,${y}px,${z}px)`,
    transformStyle: "preserve-3d",
    boxShadow:
      "inset 0 0 18px rgba(255,255,255,.12), 0 8px 22px rgba(0,0,0,.18)",
  });
  async function loadSubscriptionConfig() {
    try {
      setSubscriptionConfig(null);
      setSubscriptionMessage("");

      const response = await fetch(`${API_BASE_URL}/api/subscription/config`);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load payment information.");
      }

      setSubscriptionConfig(data);
    } catch (error) {
      setSubscriptionMessage(error.message);
    }
  }

  // SUBMIT BANK TRANSFER REQUEST
  async function submitSubscriptionRequest() {
    if (!session?.access_token) {
      setSubscriptionMessage("Please sign in first.");
      return;
    }

    if (!selectedPlan || !transferReference.trim()) {
      setSubscriptionMessage(
        "Select a plan and enter your transfer reference.",
      );
      return;
    }

    setSubscriptionLoading(true);
    setSubscriptionMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/subscription-requests`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            plan: selectedPlan,
            transfer_reference: transferReference.trim(),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) throw new Error(data.error);

      setSubscriptionMessage(data.message);
      setTransferReference("");
      setSelectedPlan("");
    } catch (error) {
      setSubscriptionMessage(error.message);
    } finally {
      setSubscriptionLoading(false);
    }
  }
  return (
    <div className="bv-card" style={{ marginTop: 14 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <div>
          <h3 style={{ marginBottom: 5 }}>🏗️ Interactive 3D Building Model</h3>
          <p className="bv-muted" style={{ margin: 0 }}>
            A real-time 3D geometric concept. Drag to turn it; use the controls
            to explore.
          </p>
        </div>
        <span className="bv-muted">{floors} floors · 3D model</span>
      </div>
      <div
        onPointerDown={(e) => {
          setDragStart(e.clientX);
          setDragAngle(angle);
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (dragStart !== null)
            setAngle(
              Math.max(
                -160,
                Math.min(160, dragAngle + (e.clientX - dragStart) * 0.65),
              ),
            );
        }}
        onPointerUp={() => setDragStart(null)}
        onPointerCancel={() => setDragStart(null)}
        style={{
          height: 340,
          marginTop: 14,
          borderRadius: 16,
          overflow: "hidden",
          position: "relative",
          background:
            "radial-gradient(ellipse at 50% 38%,#243e70 0%,#101a38 55%,#080e20 100%)",
          display: "grid",
          placeItems: "center",
          touchAction: "pan-y",
          cursor: dragStart === null ? "grab" : "grabbing",
        }}
      >
        <div
          style={{
            position: "absolute",
            bottom: 34,
            left: "12%",
            right: "12%",
            height: 44,
            background: "linear-gradient(90deg,#0c7da0,#40d5dc,#08769a)",
            borderRadius: "50%",
            filter: "blur(1px)",
            opacity: 0.8,
            boxShadow: "0 0 30px #16b9d5",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 20,
            left: "8%",
            right: "8%",
            height: 28,
            background: "#182d39",
            transform: "perspective(300px) rotateX(58deg)",
            borderRadius: 8,
          }}
        />
        <div
          style={{
            width: 250,
            height: 190,
            position: "relative",
            transformStyle: "preserve-3d",
            transform: `scale(${zoom}) rotateX(-9deg) rotateY(${angle}deg)`,
            transition: dragStart === null ? "transform .18s ease" : "none",
          }}
        >
          <div
            style={{
              ...box(
                218,
                150,
                130,
                "linear-gradient(110deg,#e5edf5,#b9cbdc 55%,#8ea8c0)",
                0,
                0,
                0,
              ),
              transform: "translate(-50%,-50%) translateZ(65px)",
            }}
          />
          <div
            style={{
              ...box(
                130,
                150,
                1,
                "linear-gradient(90deg,#6f879f,#263e5d)",
                109,
                0,
                0,
              ),
              transform: "translate(-50%,-50%) rotateY(90deg) translateZ(65px)",
            }}
          />
          <div
            style={{
              ...box(
                218,
                130,
                1,
                "linear-gradient(135deg,#f8fbff,#9eb5cb)",
                0,
                -75,
                0,
              ),
              transform: "translate(-50%,-50%) rotateX(90deg) translateZ(65px)",
            }}
          />
          <div
            style={{
              ...box(218, 130, 1, "#526d88", 0, 75, 0),
              transform: "translate(-50%,-50%) rotateX(90deg) translateZ(65px)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 196,
              height: 128,
              transform: "translate(-50%,-50%) translateZ(66px)",
              display: "grid",
              gridTemplateColumns: "repeat(5,1fr)",
              gridTemplateRows: `repeat(${floors},1fr)`,
              gap: 8,
              padding: 10,
              boxSizing: "border-box",
            }}
          >
            {windows.map((i) => (
              <div
                key={i}
                style={{
                  background:
                    "linear-gradient(135deg,#b8efff,#23618c 65%,#102b50)",
                  border: "2px solid #edf6ff",
                  boxShadow: "0 0 8px rgba(93,203,255,.35)",
                }}
              />
            ))}
          </div>
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 44,
              height: 65,
              transform: "translate(-50%,-50%) translate3d(0,42px,67px)",
              background: "linear-gradient(90deg,#263c5a,#9bb8d2)",
              border: "3px solid #f4f7fb",
              borderBottom: 0,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 90,
              height: 5,
              transform: "translate(-50%,-50%) translate3d(0,-77px,72px)",
              background: "#ffd36a",
              boxShadow: "0 0 12px #ffca54",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 36,
              height: 36,
              transform: "translate(-50%,-50%) translate3d(0,-95px,0)",
              background: "#e9f0f8",
              border: "3px solid #8ba4bd",
            }}
          />
        </div>
        <div
          style={{
            position: "absolute",
            top: 12,
            left: 14,
            color: "#c9dcff",
            fontSize: 12,
          }}
        >
          DRAG TO ROTATE · CONCEPT MODEL
        </div>
        <div
          style={{
            position: "absolute",
            bottom: 12,
            right: 14,
            color: "#c9dcff",
            fontSize: 12,
          }}
        >
          {businessName || "Your Business"}{" "}
        </div>
      </div>
      <div
        className="bv-3d-controls"
        style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}
      >
        <button type="button" onClick={() => setAngle((a) => a - 25)}>
          ↶ Rotate left
        </button>
        <button type="button" onClick={() => setAngle(0)}>
          ⌂ Front view
        </button>
        <button type="button" onClick={() => setAngle((a) => a + 25)}>
          Rotate right ↷
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.45, z + 0.1))}
        >
          ＋ Zoom in
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.7, z - 0.1))}
        >
          － Zoom out
        </button>
      </div>
      <p className="bv-muted" style={{ marginBottom: 0 }}>
        This is a manipulable 3D concept model built from geometric shapes, not
        a surveyed architectural model or construction plan. The AI building
        image above remains the visual reference.
      </p>
    </div>
  );
}

function InteriorDesignStudio({ businessName, businessProduct }) {
  const [room, setRoom] = useState(
    /hotel|resort|guest/i.test(businessProduct)
      ? "Luxury Suite"
      : /restaurant|cafe|food/i.test(businessProduct)
        ? "Restaurant"
        : "Reception",
  );
  const [style, setStyle] = useState("Modern luxury");
  const [angle, setAngle] = useState(-18);
  const [zoom, setZoom] = useState(1);
  const [furniture, setFurniture] = useState(true);
  const [drag, setDrag] = useState(null);
  const [startAngle, setStartAngle] = useState(-18);
  const palette =
    style === "Warm natural"
      ? {
          wall: "#b99b78",
          floor: "#795b43",
          accent: "#d8b77d",
          light: "#f7dcae",
        }
      : style === "Minimal"
        ? {
            wall: "#d7dce5",
            floor: "#687487",
            accent: "#9baec5",
            light: "#f4f7ff",
          }
        : {
            wall: "#c8d4e2",
            floor: "#34465d",
            accent: "#d5b36b",
            light: "#d8f3ff",
          };
  const roomOptions = [
    "Reception",
    "Luxury Suite",
    "Restaurant",
    "Meeting Room",
  ];
  return (
    <div className="bv-card" style={{ marginTop: 14 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <div>
          <div
            style={{
              color: "#a78bfa",
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: 1,
            }}
          >
            NEXTGEN SPATIAL DESIGN
          </div>
          <h3 style={{ margin: "5px 0" }}>🛋️ Interior Design Studio</h3>
          <p className="bv-muted" style={{ margin: 0 }}>
            Explore a room concept, change its style and arrange the visual
            layout.
          </p>
        </div>
        <span className="bv-status">LIVE ROOM PREVIEW</span>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
        {roomOptions.map((r) => (
          <button
            type="button"
            key={r}
            onClick={() => setRoom(r)}
            style={{
              padding: "9px 13px",
              borderRadius: 10,
              border: room === r ? "1px solid #a78bfa" : "1px solid #34415f",
              background: room === r ? "#473477" : "#151f38",
              color: "white",
              cursor: "pointer",
            }}
          >
            {r}
          </button>
        ))}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0,1.7fr) minmax(210px,1fr)",
          gap: 14,
          marginTop: 14,
        }}
      >
        <div
          onPointerDown={(e) => {
            setDrag(e.clientX);
            setStartAngle(angle);
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (drag !== null) setAngle(startAngle + (e.clientX - drag) * 0.55);
          }}
          onPointerUp={() => setDrag(null)}
          onPointerCancel={() => setDrag(null)}
          style={{
            minHeight: 330,
            position: "relative",
            overflow: "hidden",
            borderRadius: 16,
            background:
              "radial-gradient(ellipse at 50% 28%,#455c83,#17233e 62%,#0b1224)",
            display: "grid",
            placeItems: "center",
            cursor: drag === null ? "grab" : "grabbing",
            touchAction: "pan-y",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 12,
              left: 14,
              color: "#d9e5ff",
              fontSize: 11,
              letterSpacing: 1,
            }}
          >
            INTERACTIVE ROOM · DRAG TO ROTATE
          </div>
          <div
            style={{
              position: "relative",
              width: 260,
              height: 210,
              transformStyle: "preserve-3d",
              transform: `scale(${zoom}) rotateY(${angle}deg) rotateX(-5deg)`,
              transition: drag === null ? "transform .15s ease" : "none",
            }}
          >
            <div
              style={{
                position: "absolute",
                width: 250,
                height: 160,
                left: 5,
                top: 40,
                background: palette.wall,
                border: "5px solid #e9edf5",
                boxShadow: "inset 0 0 25px #34445b",
                transform: "translateZ(-52px)",
              }}
            />
            <div
              style={{
                position: "absolute",
                width: 250,
                height: 160,
                left: 5,
                top: 40,
                background: palette.wall,
                border: "5px solid #e9edf5",
                transform: "rotateY(90deg) translateZ(73px) translateX(73px)",
              }}
            />
            <div
              style={{
                position: "absolute",
                width: 250,
                height: 150,
                left: 5,
                top: 112,
                background: palette.floor,
                border: "4px solid #b9c5d5",
                transform: "rotateX(90deg) translateZ(-75px)",
                boxShadow: "0 0 30px #0a1225",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 92,
                top: 65,
                width: 76,
                height: 62,
                background: "linear-gradient(145deg,#bdeaff,#39739a)",
                border: "6px solid #f1f4fa",
                boxShadow: "0 0 18px #8ddcff",
                transform: "translateZ(2px)",
              }}
            >
              <div
                style={{ height: 3, background: "#f1f4fa", marginTop: 27 }}
              />
              <div
                style={{
                  width: 3,
                  height: "100%",
                  background: "#f1f4fa",
                  position: "absolute",
                  left: "50%",
                  top: 0,
                }}
              />
            </div>
            <div
              style={{
                position: "absolute",
                left: 25,
                top: 135,
                width: 210,
                height: 8,
                background: palette.accent,
                transform: "translateZ(5px)",
                boxShadow: `0 0 16px ${palette.accent}`,
              }}
            />
            {furniture && (
              <>
                <div
                  style={{
                    position: "absolute",
                    left: 72,
                    top: 132,
                    width: 112,
                    height: 42,
                    background: room === "Restaurant" ? "#6b4a36" : "#d4dbe5",
                    borderRadius: room === "Restaurant" ? 4 : 12,
                    border: "3px solid #f2e5cf",
                    transform: "translateZ(22px)",
                    boxShadow: "0 12px 14px #101827",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: 92,
                    top: 118,
                    width: 70,
                    height: 22,
                    background: palette.accent,
                    borderRadius: 6,
                    transform: "translateZ(28px)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: 34,
                    top: 153,
                    width: 22,
                    height: 35,
                    background: "#9b7655",
                    borderRadius: 5,
                    transform: "translateZ(12px)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: 196,
                    top: 148,
                    width: 24,
                    height: 40,
                    background: "#547e69",
                    borderRadius: "50% 50% 6px 6px",
                    transform: "translateZ(12px)",
                  }}
                />
              </>
            )}
            <div
              style={{
                position: "absolute",
                left: 118,
                top: 18,
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: palette.light,
                boxShadow: `0 0 28px ${palette.light}`,
                transform: "translateZ(10px)",
              }}
            />
          </div>
          <div
            style={{
              position: "absolute",
              bottom: 12,
              right: 14,
              color: "#d9e5ff",
              fontSize: 12,
            }}
          >
            {room} · {businessName || "Your business"}
          </div>
        </div>
        <div
          style={{
            background: "#111a30",
            border: "1px solid #2a3858",
            borderRadius: 16,
            padding: 14,
          }}
        >
          <h4 style={{ margin: "0 0 10px" }}>Design controls</h4>
          <label
            style={{
              display: "block",
              fontSize: 12,
              color: "#b9c5df",
              marginBottom: 6,
            }}
          >
            Interior style
          </label>
          <select
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            style={{
              width: "100%",
              padding: 10,
              borderRadius: 9,
              background: "#202d49",
              color: "white",
              border: "1px solid #435274",
              marginBottom: 14,
            }}
          >
            <option>Modern luxury</option>
            <option>Warm natural</option>
            <option>Minimal</option>
          </select>
          <button
            type="button"
            onClick={() => setFurniture((v) => !v)}
            style={{
              width: "100%",
              padding: 10,
              borderRadius: 9,
              background: furniture ? "#473477" : "#202d49",
              color: "white",
              border: "1px solid #59658a",
              marginBottom: 12,
              cursor: "pointer",
            }}
          >
            {furniture ? "✓ Furniture visible" : "＋ Show furniture"}
          </button>
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}
          >
            <button type="button" onClick={() => setAngle((a) => a - 25)}>
              ↶ Turn left
            </button>
            <button type="button" onClick={() => setAngle((a) => a + 25)}>
              Turn right ↷
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.35, z + 0.1))}
            >
              ＋ Zoom
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setAngle(-18);
              }}
            >
              Reset view
            </button>
          </div>
          <p
            className="bv-muted"
            style={{ fontSize: 12, marginBottom: 0, marginTop: 12 }}
          >
            Concept preview only. Final layouts, accessibility, fire safety and
            building services need qualified professional review.
          </p>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [activeTool, setActiveTool] = useState("NextGen Chat");
  // NEXTGEN ACCOUNT SYSTEM
  const [session, setSession] = useState(null);
  useEffect(() => {
    if (session) {
      console.log("SESSION CHECK:", {
        hasAccessToken: !!session.access_token,
        tokenType: session.access_token?.split(".").length,
        userEmail: session.user?.email,
      });
    }
  }, [session]);
  const [authMode, setAuthMode] = useState("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  async function submitSubscriptionRequestFixed() {
    if (!session?.access_token) {
      setSubscriptionMessage("Please sign in first.");
      return;
    }

    if (!selectedPlan || !transferReference.trim()) {
      setSubscriptionMessage(
        "Select a plan and enter your transfer reference.",
      );
      return;
    }

    setSubscriptionLoading(true);
    setSubscriptionMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/subscription-requests`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            plan: selectedPlan,
            transfer_reference: transferReference.trim(),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Payment request failed.");
      }

      setSubscriptionMessage(data.message);
      setTransferReference("");
      setSelectedPlan("");
    } catch (error) {
      setSubscriptionMessage(error.message);
    } finally {
      setSubscriptionLoading(false);
    }
  }

  async function testSubscriptionRequest() {
    if (!session?.access_token) {
      setSubscriptionMessage("Please sign in first.");
      return;
    }

    if (!selectedPlan) {
      setSubscriptionMessage("Select a plan first.");
      return;
    }

    setSubscriptionLoading(true);
    setSubscriptionMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/test-subscription-requests`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ plan: selectedPlan }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Test failed.");
      }

      setSubscriptionMessage(data.message);
    } catch (error) {
      setSubscriptionMessage(error.message);
    } finally {
      setSubscriptionLoading(false);
    }
  }

  // SUBSCRIPTION STATE
  const [subscriptionConfig, setSubscriptionConfig] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState("");
  const [transferReference, setTransferReference] = useState("");
  const [subscriptionMessage, setSubscriptionMessage] = useState("");
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);
  const [paymentRequests, setPaymentRequests] = useState([]);

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const [imagePrompt, setImagePrompt] = useState("");
  const [generatedImage, setGeneratedImage] = useState("");
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState("");

  const [code, setCode] = useState("// Write your code here...");
  const [language, setLanguage] = useState("JavaScript");
  const [codeResult, setCodeResult] = useState("");
  const [codeLoading, setCodeLoading] = useState(false);

  const [studyQuestion, setStudyQuestion] = useState("");
  const [studySubject, setStudySubject] = useState("Biology");
  const [studyAnswer, setStudyAnswer] = useState("");
  const [studyLoading, setStudyLoading] = useState(false);

  // NEXTGEN QUIZ
  const [quizTopic, setQuizTopic] = useState("");
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizChoice, setQuizChoice] = useState("");
  const [quizScore, setQuizScore] = useState(0);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState("");
  const [quizFinished, setQuizFinished] = useState(false);

  const [voiceText, setVoiceText] = useState("");
  const [voiceStatus, setVoiceStatus] = useState("Ready to listen");
  const [isListening, setIsListening] = useState(false);

  // WAEC / JAMB PRACTICE
  const [examType, setExamType] = useState("WAEC");
  const [examSubject, setExamSubject] = useState("Biology");
  const [examTopic, setExamTopic] = useState("");
  const [examQuestions, setExamQuestions] = useState([]);
  const [examIndex, setExamIndex] = useState(0);
  const [examChoice, setExamChoice] = useState("");
  const [examScore, setExamScore] = useState(0);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examLoading, setExamLoading] = useState(false);
  const [examError, setExamError] = useState("");
  const [examFinished, setExamFinished] = useState(false);

  const [researchTopic, setResearchTopic] = useState("");
  const [researchAnswer, setResearchAnswer] = useState("");
  const [researchLoading, setResearchLoading] = useState(false);

  // BUSINESS VISION BUILDER
  const [businessName, setBusinessName] = useState("");
  const [businessProduct, setBusinessProduct] = useState("");
  const [businessAudience, setBusinessAudience] = useState("");
  const [businessDetails, setBusinessDetails] = useState("");
  const [businessResult, setBusinessResult] = useState("");
  const [businessBuildingImage, setBusinessBuildingImage] = useState("");
  const [buildingViewAngle, setBuildingViewAngle] = useState(0);
  const [businessLoading, setBusinessLoading] = useState(false);
  const [businessImageLoading, setBusinessImageLoading] = useState(false);
  const [businessError, setBusinessError] = useState("");
  const [brandAssets, setBrandAssets] = useState([]);
  const [brandKitLoading, setBrandKitLoading] = useState(false);
  const [brandKitError, setBrandKitError] = useState("");

  const tools = [
    ["✦", "NextGen Chat", "Have intelligent conversations"],
    ["▧", "NextGen Image", "Create images from ideas"],
    ["⌘", "NextGen Code", "Build and understand code"],
    ["▤", "NextGen Study", "Learn difficult subjects"],
    ["🎯", "WAEC/JAMB Practice", "Prepare for school examinations"],
    ["◉", "NextGen Voice", "Your voice assistant"],
    ["⌕", "NextGen Research", "Explore information"],
    ["▣", "NextGen Workspace", "Create and manage documents"],
    ["▰", "Business Studio", "AI tools for small businesses"],
    ["♛", "Subscription", "View NEXTGEN AI plans"],
  ];
  // SUPABASE ACCOUNT CONNECTION
  useEffect(() => {
    let mounted = true;

    async function loadSession() {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error("SESSION ERROR:", error.message);
        return;
      }

      if (mounted) {
        setSession(data.session);
      }
    }

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (mounted) {
        setSession(newSession);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);
  // SHARED AI CONNECTION
  async function askAI(prompt) {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: prompt }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI request failed.");
    }

    return data.reply;
  }

  // NEXTGEN CHAT
  async function sendMessage(e) {
    e.preventDefault();

    if (!message.trim() || isLoading) return;

    const userMessage = message.trim();

    setMessages((old) => [...old, { sender: "You", text: userMessage }]);

    setMessage("");
    setIsLoading(true);

    try {
      const reply = await askAI(userMessage);

      setMessages((old) => [...old, { sender: "NextGen AI", text: reply }]);
    } catch (error) {
      setMessages((old) => [
        ...old,
        {
          sender: "NextGen AI",
          text: error.message || "Connection failed. Check your backend.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  // NEXTGEN IMAGE
  async function generateImage(e) {
    e.preventDefault();

    if (!imagePrompt.trim() || imageLoading) return;

    setImageLoading(true);
    setImageError("");
    setGeneratedImage("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/images`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: imagePrompt.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Image generation failed.");
      }

      setGeneratedImage(data.image);
    } catch (error) {
      setImageError(error.message);
    } finally {
      setImageLoading(false);
    }
  }

  // NEXTGEN CODE
  async function analyzeCode() {
    if (!code.trim()) {
      alert("Please write some code first.");
      return;
    }

    setCodeLoading(true);
    setCodeResult("");

    try {
      const answer = await askAI(
        `You are NextGen Code, an expert programming assistant.

        Programming language: ${language}

        Analyze the following code.
        Explain what it does, identify mistakes, and suggest improvements.

        CODE:
        ${code}`,
      );

      setCodeResult(answer);
    } catch (error) {
      setCodeResult(error.message);
    } finally {
      setCodeLoading(false);
    }
  }

  // NEXTGEN STUDY
  async function askStudyQuestion(e) {
    e.preventDefault();

    if (!studyQuestion.trim() || studyLoading) return;

    setStudyLoading(true);
    setStudyAnswer("");

    try {
      const answer = await askAI(
        `You are NextGen Study, a friendly and patient teacher.

        Subject: ${studySubject}

        Explain this question clearly, step by step.
        Use simple examples where helpful.

        Question: ${studyQuestion}`,
      );

      setStudyAnswer(answer);
    } catch (error) {
      setStudyAnswer(error.message);
    } finally {
      setStudyLoading(false);
    }
  }

  // NEXTGEN QUIZ
  async function generateQuiz(e) {
    e.preventDefault();
    if (!quizTopic.trim() || quizLoading) return;

    setQuizLoading(true);
    setQuizError("");
    setQuizQuestions([]);
    setQuizIndex(0);
    setQuizChoice("");
    setQuizScore(0);
    setQuizSubmitted(false);
    setQuizFinished(false);

    try {
      const answer = await askAI(
        `Create exactly 5 multiple-choice questions for a student studying ${studySubject}.
        Topic: ${quizTopic.trim()}
        Return ONLY valid JSON, with no markdown or extra text, in this exact format:
        [{"question":"Question text","options":["A. ...","B. ...","C. ...","D. ..."],"correctAnswer":"B","explanation":"Short explanation"}]
        The correctAnswer must be only A, B, C, or D.`,
      );

      const cleaned = answer.replace(/```(?:json)?/gi, "").trim();
      const start = cleaned.indexOf("[");
      const end = cleaned.lastIndexOf("]");
      if (start === -1 || end === -1) {
        throw new Error(
          "The AI did not return quiz questions in the expected format. Please try again.",
        );
      }

      const parsed = JSON.parse(cleaned.slice(start, end + 1));
      if (
        !Array.isArray(parsed) ||
        parsed.length !== 5 ||
        parsed.some(
          (q) =>
            !q.question ||
            !Array.isArray(q.options) ||
            q.options.length !== 4 ||
            !["A", "B", "C", "D"].includes(q.correctAnswer),
        )
      ) {
        throw new Error(
          "The quiz format was incomplete. Please generate it again.",
        );
      }

      setQuizQuestions(parsed);
    } catch (error) {
      setQuizError(error.message || "Could not create the quiz.");
    } finally {
      setQuizLoading(false);
    }
  }

  function submitQuizAnswer() {
    if (!quizChoice || quizSubmitted) return;
    const current = quizQuestions[quizIndex];
    if (quizChoice === current.correctAnswer) {
      setQuizScore((score) => score + 1);
    }
    setQuizSubmitted(true);
  }

  function nextQuizQuestion() {
    if (quizIndex === quizQuestions.length - 1) {
      setQuizFinished(true);
      return;
    }
    setQuizIndex((index) => index + 1);
    setQuizChoice("");
    setQuizSubmitted(false);
  }

  function resetQuiz() {
    setQuizQuestions([]);
    setQuizIndex(0);
    setQuizChoice("");
    setQuizScore(0);
    setQuizSubmitted(false);
    setQuizFinished(false);
    setQuizError("");
  }

  // NEXTGEN RESEARCH
  async function searchResearch(e) {
    e.preventDefault();

    if (!researchTopic.trim() || researchLoading) return;

    setResearchLoading(true);
    setResearchAnswer("");

    try {
      const answer = await askAI(
        `You are NextGen Research, a research assistant.

        Explain the following topic in an organized way.
        Include important facts, key ideas and a clear summary.
        Be honest when you are uncertain and do not invent sources.

        Research topic: ${researchTopic}`,
      );

      setResearchAnswer(answer);
    } catch (error) {
      setResearchAnswer(error.message);
    } finally {
      setResearchLoading(false);
    }
  }

  // WAEC / JAMB PRACTICE — AI-GENERATED EXAM-STYLE PRACTICE
  async function generateExamPractice(e) {
    e.preventDefault();
    if (!examTopic.trim() || examLoading) return;

    setExamLoading(true);
    setExamError("");
    setExamQuestions([]);
    setExamIndex(0);
    setExamChoice("");
    setExamScore(0);
    setExamSubmitted(false);
    setExamFinished(false);

    try {
      const answer = await askAI(
        `Create exactly 10 original ${examType}-style practice multiple-choice questions for Nigerian secondary school students.
Subject: ${examSubject}
Topic: ${examTopic.trim()}
Use the level and style appropriate for ${examType}, but do not claim these are official past questions.
Return ONLY valid JSON, no markdown, in this exact format:
[{"question":"Question text","options":["A. ...","B. ...","C. ...","D. ..."],"correctAnswer":"A","explanation":"Brief explanation"}]
Each question must have four plausible options and exactly one correct answer. correctAnswer must be A, B, C, or D.`,
      );

      const cleaned = answer.replace(/```(?:json)?/gi, "").trim();
      const start = cleaned.indexOf("[");
      const end = cleaned.lastIndexOf("]");
      if (start < 0 || end < 0) {
        throw new Error(
          "The AI returned an unexpected format. Please try again.",
        );
      }

      const parsed = JSON.parse(cleaned.slice(start, end + 1));
      if (
        !Array.isArray(parsed) ||
        parsed.length !== 10 ||
        parsed.some(
          (q) =>
            !q.question ||
            !Array.isArray(q.options) ||
            q.options.length !== 4 ||
            !["A", "B", "C", "D"].includes(q.correctAnswer) ||
            !q.explanation,
        )
      ) {
        throw new Error(
          "The practice questions were incomplete. Please generate them again.",
        );
      }
      setExamQuestions(parsed);
    } catch (error) {
      setExamError(error.message || "Could not generate practice questions.");
    } finally {
      setExamLoading(false);
    }
  }

  function submitExamAnswer() {
    if (!examChoice || examSubmitted) return;
    if (examChoice === examQuestions[examIndex].correctAnswer) {
      setExamScore((score) => score + 1);
    }
    setExamSubmitted(true);
  }

  function nextExamQuestion() {
    if (examIndex === examQuestions.length - 1) {
      setExamFinished(true);
      return;
    }
    setExamIndex((index) => index + 1);
    setExamChoice("");
    setExamSubmitted(false);
  }

  function resetExamPractice() {
    setExamQuestions([]);
    setExamIndex(0);
    setExamChoice("");
    setExamScore(0);
    setExamSubmitted(false);
    setExamFinished(false);
    setExamError("");
    setExamTopic("");
  }

  // NEXTGEN VOICE
  function startListening() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceStatus("Speech recognition is not supported. Try Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      setVoiceStatus("Listening...");
    };

    recognition.onresult = (event) => {
      setVoiceText(event.results[0][0].transcript);
      setVoiceStatus("Speech converted to text.");
    };

    recognition.onerror = () => {
      setVoiceStatus("Microphone error. Check browser permissions.");
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  }

  function stopSpeaking() {
    window.speechSynthesis.cancel();
    setVoiceStatus("Speech stopped.");
  }

  function readAloud() {
    if (!voiceText.trim()) {
      setVoiceStatus("Enter or record some text first.");
      return;
    }

    const speech = new SpeechSynthesisUtterance(voiceText);
    speech.lang = "en-US";
    speech.rate = 1;

    speech.onstart = () => setVoiceStatus("NextGen Voice is speaking...");
    speech.onend = () => setVoiceStatus("Finished speaking.");

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
  }

  // BUSINESS VISION BUILDER
  async function createBusinessContent(e) {
    e.preventDefault();
    if (!businessProduct.trim() || businessLoading || businessImageLoading)
      return;
    setBusinessLoading(true);
    setBusinessImageLoading(true);
    setBusinessError("");
    setBusinessResult("");
    setBusinessBuildingImage("");

    const visionPrompt = `Act as a practical business strategist and brand architect. Create a detailed, realistic business vision blueprint.
Business idea: ${businessProduct}
Proposed name: ${businessName || "Suggest suitable names"}
Target customers: ${businessAudience || "Identify likely customers"}
Location, budget and preferences: ${businessDetails || "Not provided"}
Use clear headings: 1. Business concept and vision. 2. Brand identity: name ideas, slogan, personality, three brand colours with reasons, and a detailed logo concept. 3. Building concept: suitable building type, architectural style, exterior materials, signage, entrance, parking/access and landscaping. 4. Interior layout: customer areas, reception, work areas, storage and circulation. 5. Products/services. 6. Target customers and customer experience. 7. Operations and staff. 8. Marketing launch plan. 9. Startup cost categories to investigate locally, without inventing prices. 10. Risks, permits and next steps. Be specific. Mark assumptions. Do not guarantee success or profit. State that this is a concept, not approved architectural or engineering plans.`;

    const imagePrompt = `Photorealistic professional architectural concept rendering of a proposed ${businessProduct} business building. ${businessName ? "Business name: " + businessName + "." : "Tasteful generic business signage."} ${businessDetails || ""} Show one attractive, realistic exterior building that suits this exact business, with welcoming entrance, suitable windows, professional materials, subtle landscaping and a clean commercial environment. Bright daylight, eye-level three-quarter front view, realistic proportions, high-quality architectural visualization. Inspirational concept only, not a construction blueprint. No collage, no watermark, no gibberish text.`;

    const textTask = (async () => {
      try {
        const result = await askAI(visionPrompt);
        setBusinessResult(
          typeof result === "string" ? result : JSON.stringify(result, null, 2),
        );
      } catch (error) {
        setBusinessError(
          error.message || "Could not create the business blueprint.",
        );
      } finally {
        setBusinessLoading(false);
      }
    })();

    const imageTask = (async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/images`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: imagePrompt }),
        });
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.error || "Building image generation failed.");
        setBusinessBuildingImage(data.image);
      } catch (error) {
        setBusinessError((old) =>
          old ? old + "\\n" + error.message : error.message,
        );
      } finally {
        setBusinessImageLoading(false);
      }
    })();
    await Promise.all([textTask, imageTask]);
  }

  // PROFESSIONAL BRAND CREATOR
  async function generateBrandKit() {
    if (!businessProduct.trim() || brandKitLoading) return;
    setBrandKitLoading(true);
    setBrandKitError("");
    setBrandAssets([]);
    const brand = businessName || "a distinctive new brand";
    const designs = [
      {
        title: "Professional Logo",
        prompt: `Create a premium, clean, memorable professional logo design for ${brand}, a business described as: ${businessProduct}. Use a distinctive symbol and legible brand name, polished vector identity presentation, transparent or plain light background, elegant typography, no mockup, no watermark.`,
      },
      {
        title: "Business Card",
        prompt: `Create a realistic premium business card design for ${brand}, business: ${businessProduct}. Show front and back card design, elegant typography, coordinated brand colours, tasteful placeholder contact details only, no real phone number or address, professional print design mockup, no watermark.`,
      },
      {
        title: "Staff Uniform",
        prompt: `Create a professional staff uniform concept for ${brand}, business: ${businessProduct}. Show a coordinated practical uniform on neutral mannequin models, tasteful small logo placement, front view, clean studio background, inclusive professional presentation, no watermark.`,
      },
      {
        title: "Product & Social Branding",
        prompt: `Create a premium brand application board for ${brand}, business: ${businessProduct}. Show suitable product packaging or service collateral alongside matching social media post design examples, consistent logo, typography and colour palette, polished professional brand presentation, no gibberish text, no watermark.`,
      },
    ];
    try {
      const generated = [];
      for (const design of designs) {
        const response = await fetch(`${API_BASE_URL}/api/images`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: design.prompt }),
        });
        const data = await response.json();
        if (!response.ok || !data.image)
          throw new Error(data.error || `Could not generate ${design.title}.`);
        generated.push({ title: design.title, image: data.image });
        setBrandAssets([...generated]);
      }
    } catch (error) {
      setBrandKitError(
        error.message || "Brand kit generation failed. You can try again.",
      );
    } finally {
      setBrandKitLoading(false);
    }
  }

  async function handleLogout() {
    setAuthError("");
    setAuthMessage("");

    const { error } = await supabase.auth.signOut();

    if (error) {
      setAuthError(error.message);
    } else {
      setSession(null);
      setAuthMessage("You have signed out.");
      setActiveTool("NextGen Chat");
    }
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>
          NEXTGEN<span>AI</span>
        </h2>

        <p className="side-label">YOUR AI ECOSYSTEM</p>

        {tools.map(([icon, name]) => (
          <button
            key={name}
            className={activeTool === name ? "active" : ""}
            onClick={() => setActiveTool(name)}
          >
            <span>{icon}</span> {name}
          </button>
        ))}

        <div className="sidebar-bottom">
          <p>YOUR FUTURE STARTS HERE.</p>
          <small>© 2027 NEXTGEN TECHNOLOGIES</small>
        </div>
      </aside>

      <main className="main">
        <header>
          <div>
            <span className="online-dot"></span>
            NEXTGEN AI ECOSYSTEM
          </div>
          <button
            className="profile"
            onClick={() => {
              setAuthError("");
              setAuthMessage("");
              setActiveTool("My Account");
            }}
          >
            My Account
          </button>
        </header>
        {/* MY ACCOUNT */}
        {activeTool === "My Account" && (
          <section className="welcome">
            <span className="tag">NEXTGEN ACCOUNT CENTER</span>

            <h1>
              My <span>Account.</span>
            </h1>

            {session ? (
              <div className="study-workspace">
                <h2>Welcome to NEXTGEN AI!</h2>

                <p>Your account is active.</p>

                <p>
                  <strong>Email:</strong> {session.user.email}
                </p>

                <button className="study-button" onClick={handleLogout}>
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="study-workspace">
                <h2>
                  {authMode === "login" ? "Sign In" : "Create Your Account"}
                </h2>

                <form onSubmit={handleAuth}>
                  <input
                    className="research-input"
                    type="email"
                    placeholder="Email address"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    required
                  />

                  <input
                    className="research-input"
                    type="password"
                    placeholder="Password (at least 6 characters)"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    minLength={6}
                    required
                    style={{ marginTop: 12 }}
                  />

                  <button
                    className="study-button"
                    type="submit"
                    disabled={authLoading}
                  >
                    {authLoading
                      ? "Please wait..."
                      : authMode === "login"
                        ? "Sign In"
                        : "Create Account"}
                  </button>
                </form>

                <button
                  className="study-button"
                  type="button"
                  onClick={() => {
                    setAuthMode(authMode === "login" ? "signup" : "login");
                    setAuthError("");
                    setAuthMessage("");
                  }}
                  style={{ marginTop: 12 }}
                >
                  {authMode === "login"
                    ? "Create a new account"
                    : "Already have an account? Sign in"}
                </button>
              </div>
            )}

            {authError && (
              <p className="chat-note" role="alert">
                {authError}
              </p>
            )}

            {authMessage && <p className="chat-note">{authMessage}</p>}
          </section>
        )}
        {/* SUBSCRIPTION PLANS */}
        {activeTool === "Subscription" && (
          <section className="subscription-page">
            <style>{`
              .subscription-page{width:100%;max-width:1180px;margin:0 auto;padding:34px 22px 48px;box-sizing:border-box;color:#eef2ff}
              .subscription-hero{text-align:center;margin:0 auto 34px;max-width:720px}
              .subscription-eyebrow{display:inline-flex;align-items:center;gap:8px;padding:8px 13px;border:1px solid rgba(167,139,250,.35);border-radius:999px;background:rgba(139,92,246,.12);color:#c4b5fd;font-size:11px;font-weight:800;letter-spacing:1.5px}
              .subscription-hero h1{font-size:clamp(34px,5vw,54px);line-height:1.08;margin:18px 0 12px;letter-spacing:-1.8px;color:#f8fafc}
              .subscription-hero h1 span{background:linear-gradient(90deg,#a78bfa,#67e8f9);-webkit-background-clip:text;background-clip:text;color:transparent}
              .subscription-hero p{color:#aab5d0;font-size:15px;line-height:1.7;margin:0}
              .subscription-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;align-items:stretch}
              .subscription-card{position:relative;display:flex;flex-direction:column;min-width:0;padding:27px 24px 24px;border:1px solid #293653;border-radius:22px;background:linear-gradient(155deg,rgba(27,39,67,.98),rgba(13,21,40,.98));box-shadow:0 18px 45px rgba(0,0,0,.2);overflow:hidden;transition:transform .2s ease,border-color .2s ease,box-shadow .2s ease}
              .subscription-card:hover{transform:translateY(-5px);border-color:#6573a4;box-shadow:0 22px 48px rgba(0,0,0,.3)}
              .subscription-card.pro{border:1px solid #9b87ff;background:linear-gradient(155deg,rgba(61,48,112,.72),rgba(16,24,48,.98) 62%);box-shadow:0 18px 50px rgba(104,80,220,.18)}
              .subscription-card.pro:before{content:"";position:absolute;inset:0 0 auto;height:3px;background:linear-gradient(90deg,#a78bfa,#67e8f9)}
              .subscription-popular{position:absolute;top:17px;right:17px;padding:6px 9px;border-radius:999px;background:#a78bfa;color:#17132e;font-size:9px;font-weight:900;letter-spacing:1px}
              .subscription-plan-icon{width:44px;height:44px;display:grid;place-items:center;border-radius:14px;background:rgba(148,163,184,.13);font-size:21px;margin-bottom:19px}
              .subscription-card.pro .subscription-plan-icon{background:rgba(167,139,250,.2)}
              .subscription-card h2{font-size:23px;margin:0 0 8px;color:#f8fafc}
              .subscription-description{min-height:48px;color:#aab5d0;font-size:13px;line-height:1.6;margin:0 0 20px}
              .subscription-price{font-size:32px;font-weight:850;letter-spacing:-1px;color:#fff;margin:0 0 4px}
              .subscription-price small{font-size:12px;font-weight:500;letter-spacing:0;color:#9aa8c6}
              .subscription-divider{height:1px;background:rgba(148,163,184,.17);margin:21px 0}
              .subscription-includes{font-size:11px;font-weight:800;letter-spacing:1.1px;color:#c4cce0;margin:0 0 14px}
              .subscription-features{list-style:none;padding:0;margin:0 0 25px;display:grid;gap:13px;color:#d5dced;font-size:13px;line-height:1.4}
              .subscription-features li{display:flex;align-items:flex-start;gap:10px}
              .subscription-check{flex:0 0 18px;width:18px;height:18px;display:grid;place-items:center;border-radius:50%;background:rgba(52,211,153,.13);color:#6ee7b7;font-size:11px;font-weight:900}
              .subscription-action{width:100%;margin-top:auto;padding:13px 16px;border:1px solid #425171;border-radius:12px;background:#202d49;color:#e8edff;font-size:13px;font-weight:800;cursor:not-allowed;opacity:.9}
              .subscription-card.pro .subscription-action{border:0;background:linear-gradient(90deg,#8b5cf6,#6366f1);color:white}
              .subscription-note{display:flex;align-items:flex-start;gap:11px;max-width:760px;margin:26px auto 0;padding:15px 17px;border:1px solid rgba(148,163,184,.17);border-radius:14px;background:rgba(15,23,42,.55);color:#9eabc7;font-size:12px;line-height:1.6}
              .subscription-note span{font-size:17px}
              @media(max-width:850px){.subscription-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.subscription-card.pro{order:-1}}
              @media(max-width:570px){.subscription-page{padding:25px 14px 36px}.subscription-grid{grid-template-columns:1fr;gap:15px}.subscription-card{padding:23px 20px}.subscription-description{min-height:0}.subscription-hero{margin-bottom:25px}}
            `}</style>
            <div className="subscription-hero">
              <span className="subscription-eyebrow">✦ NEXTGEN MEMBERSHIP</span>
              <h1>
                Choose your <span>next level.</span>
              </h1>
              <p>
                Find the plan that fits the way you learn, create and get things
                done. Start with the essentials and explore what is coming next.
              </p>
            </div>

            <div className="subscription-grid">
              <article className="subscription-card">
                <div className="subscription-plan-icon">✧</div>
                <h2>Free</h2>
                <p className="subscription-description">
                  Explore the NEXTGEN AI experience.
                </p>
                <p className="subscription-price">
                  ₦0 <small>/ month</small>
                </p>
                <div className="subscription-divider" />
                <p className="subscription-includes">WHAT'S INCLUDED</p>
                <ul className="subscription-features">
                  <li>
                    <span className="subscription-check">✓</span>AI chat access
                  </li>
                  <li>
                    <span className="subscription-check">✓</span>Basic study
                    support
                  </li>
                  <li>
                    <span className="subscription-check">✓</span>Available tools
                  </li>
                </ul>
                <button className="subscription-action" disabled>
                  ✓ Free plan
                </button>
              </article>

              {[
                {
                  id: "pro",
                  name: "Pro",
                  icon: "✦",
                  description:
                    "More room for ambitious ideas and productivity.",
                  features: [
                    "Expanded AI usage",
                    "More creative tools",
                    "Enhanced productivity",
                  ],
                },
                {
                  id: "business",
                  name: "Business",
                  icon: "▥",
                  description: "A workspace for teams and organisations.",
                  features: [
                    "Team-oriented tools",
                    "Business productivity",
                    "Shared workspace",
                  ],
                },
              ].map((plan) => (
                <article
                  className={`subscription-card ${plan.id === "pro" ? "pro" : ""}`}
                  key={plan.id}
                >
                  {plan.id === "pro" && (
                    <span className="subscription-popular">POPULAR</span>
                  )}

                  <div className="subscription-plan-icon">{plan.icon}</div>
                  <h2>{plan.name}</h2>
                  <p className="subscription-description">{plan.description}</p>

                  <p className="subscription-price">
                    {subscriptionConfig?.prices?.[plan.id]
                      ? `₦${subscriptionConfig.prices[plan.id].toLocaleString("en-NG")}`
                      : "Price unavailable"}
                    <small> / month</small>
                  </p>

                  <div className="subscription-divider" />
                  <p className="subscription-includes">FEATURES</p>

                  <ul className="subscription-features">
                    {plan.features.map((feature) => (
                      <li key={feature}>
                        <span className="subscription-check">✓</span>
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <button
                    className="subscription-action"
                    type="button"
                    style={{ cursor: "pointer" }}
                    onClick={async () => {
                      setSelectedPlan(plan.id);
                      setSubscriptionMessage("");
                      await loadSubscriptionConfig();
                    }}
                  >
                    Choose {plan.name}
                  </button>
                </article>
              ))}
            </div>

            {selectedPlan && (
              <div className="subscription-note" style={{ display: "block" }}>
                <h3>Bank Transfer — {selectedPlan.toUpperCase()}</h3>

                {!subscriptionConfig ? (
                  <p>Loading payment information...</p>
                ) : (
                  <>
                    <p>
                      <strong>Bank:</strong>{" "}
                      {subscriptionConfig.bankName || "Not configured"}
                    </p>
                    <p>
                      <strong>Account name:</strong>{" "}
                      {subscriptionConfig.accountName || "Not configured"}
                    </p>
                    <p>
                      <strong>Account number:</strong>{" "}
                      {subscriptionConfig.accountNumber || "Not configured"}
                    </p>

                    <p>
                      <strong>Amount:</strong> ₦
                      {Number(
                        subscriptionConfig.prices?.[selectedPlan] || 0,
                      ).toLocaleString("en-NG")}
                    </p>

                    {!subscriptionConfig.bankName ||
                    !subscriptionConfig.accountName ||
                    !subscriptionConfig.accountNumber ||
                    !subscriptionConfig.prices?.[selectedPlan] ? (
                      <p>
                        Payment instructions are not configured yet. Please
                        check back later.
                      </p>
                    ) : (
                      <>
                        <p>
                          After an authorised adult has configured the account
                          details, follow the transfer instructions and enter
                          your transfer reference below.
                        </p>

                        <input
                          type="text"
                          value={transferReference}
                          onChange={(event) =>
                            setTransferReference(event.target.value)
                          }
                          placeholder="Enter transfer reference"
                          maxLength={120}
                          style={{
                            width: "100%",
                            padding: "13px",
                            margin: "12px 0",
                            borderRadius: "10px",
                            border: "1px solid #425171",
                            background: "#101a30",
                            color: "white",
                            boxSizing: "border-box",
                          }}
                        />

                        <button
                          className="subscription-action"
                          type="button"
                          style={{ cursor: "pointer" }}
                          disabled={subscriptionLoading}
                          onClick={submitSubscriptionRequestFixed}
                        >
                          {subscriptionLoading
                            ? "Submitting..."
                            : "Submit payment reference"}
                        </button>

                        <button
                          className="subscription-action"
                          type="button"
                          style={{ cursor: "pointer", marginTop: 10 }}
                          disabled={subscriptionLoading}
                          onClick={testSubscriptionRequest}
                        >
                          {subscriptionLoading
                            ? "Testing..."
                            : "TEST SUBSCRIPTION — NO PAYMENT"}
                        </button>
                      </>
                    )}
                  </>
                )}
              </div>
            )}

            <div className="subscription-plans">
              <div className="subscription-card">
                <h2>Pro Plan</h2>
                <h1>₦20,000/month</h1>

                <button type="button" onClick={() => setSelectedPlan("pro")}>
                  {selectedPlan === "pro" ? "Selected ✓" : "Choose Pro"}
                </button>
              </div>

              <div className="subscription-card">
                <h2>Business Plan</h2>
                <h1>₦50,000/month</h1>

                <button
                  type="button"
                  onClick={() => setSelectedPlan("business")}
                >
                  {selectedPlan === "business"
                    ? "Selected ✓"
                    : "Choose Business"}
                </button>
              </div>
            </div>

            {subscriptionMessage && (
              <div className="subscription-note">{subscriptionMessage}</div>
            )}

            <div className="subscription-note">
              <span>ⓘ</span>
              <div>
                <strong style={{ color: "#dce5f8" }}>
                  Payment verification
                </strong>
                <br />
                Bank transfers are reviewed manually. A subscription is
                activated only after an authorised administrator verifies the
                payment.
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveTool("Admin Dashboard");
                loadAdminRequests();
              }}
            >
              Open Admin Dashboard
            </button>
          </section>
        )}

        {/* ADMIN DASHBOARD */}
        {activeTool === "Admin Dashboard" && (
          <section className="welcome">
            <h1>Admin Dashboard</h1>

            <p>
              Review subscription payment requests. Verify each bank deposit
              independently before approving.
            </p>

            <button type="button" onClick={loadAdminRequests}>
              Refresh Requests
            </button>

            {paymentRequests.length === 0 ? (
              <p>No pending payment requests.</p>
            ) : (
              paymentRequests.map((request) => (
                <div className="message" key={request.id}>
                  <p>
                    <strong>Plan:</strong> {request.plan}
                  </p>
                  <p>
                    <strong>User ID:</strong> {request.user_id}
                  </p>
                  <p>
                    <strong>Transfer Reference:</strong>{" "}
                    {request.transfer_reference}
                  </p>
                  <p>
                    <strong>Date:</strong>{" "}
                    {request.created_at
                      ? new Date(request.created_at).toLocaleString()
                      : "Not provided"}
                  </p>

                  <button
                    type="button"
                    onClick={() => handleAdminDecision(request.id, "approve")}
                  >
                    Approve after bank verification
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAdminDecision(request.id, "reject")}
                  >
                    Reject
                  </button>
                </div>
              ))
            )}

            {subscriptionMessage && <p role="alert">{subscriptionMessage}</p>}
          </section>
        )}
        {/* CHAT */}
        {activeTool === "NextGen Chat" && (
          <section className="chat-page">
            <div className="chat-heading">
              <span className="tag">NEXTGEN INTELLIGENCE</span>
              <h1>Your ideas start here.</h1>
              <p>Welcome to NextGen Chat. What would you like to explore?</p>
            </div>

            <div className="messages">
              {messages.length === 0 ? (
                <div className="empty-chat">
                  <span>✦</span>
                  <h2>Start a conversation</h2>
                  <p>Type your first message below.</p>
                </div>
              ) : (
                messages.map((item, index) => (
                  <div
                    className={`message ${
                      item.sender === "You" ? "user-message" : ""
                    }`}
                    key={index}
                  >
                    <strong>{item.sender}</strong>
                    <p>{item.text}</p>
                  </div>
                ))
              )}

              {isLoading && (
                <div className="message">
                  <strong>NextGen AI</strong>
                  <p>Thinking...</p>
                </div>
              )}
            </div>

            <form className="message-form" onSubmit={sendMessage}>
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Message NextGen AI..."
                disabled={isLoading}
              />
              <button disabled={isLoading}>
                {isLoading ? "Thinking..." : "Send ↑"}
              </button>
            </form>
          </section>
        )}

        {/* IMAGE */}
        {activeTool === "NextGen Image" && (
          <section className="welcome">
            <span className="tag">NEXTGEN CREATIVE STUDIO</span>

            <h1>
              Create beyond
              <br />
              <span>imagination.</span>
            </h1>

            <p>Turn your ideas into amazing images.</p>

            <form className="message-form" onSubmit={generateImage}>
              <input
                value={imagePrompt}
                onChange={(e) => setImagePrompt(e.target.value)}
                placeholder="Describe the image you want..."
              />
              <button type="submit" disabled={imageLoading}>
                {imageLoading ? "Creating..." : "Create Image ✦"}
              </button>
            </form>

            {imageError && <p className="chat-note">{imageError}</p>}

            {imageLoading && (
              <p className="chat-note">Creating your image...</p>
            )}

            {generatedImage && (
              <div style={{ margin: "28px auto", maxWidth: "760px" }}>
                <h2>Your generated image</h2>
                <img
                  src={generatedImage}
                  alt="Generated by NextGen AI"
                  style={{
                    display: "block",
                    width: "100%",
                    borderRadius: "18px",
                    marginTop: "16px",
                  }}
                />
                <a
                  href={generatedImage}
                  download="nextgen-ai-image.png"
                  style={{ display: "inline-block", marginTop: "14px" }}
                >
                  Download image
                </a>
              </div>
            )}

            <div className="tools-grid">
              <div className="tool-card">
                <span className="tool-icon">🎨</span>
                <h3>Creative Art</h3>
                <p>Bring your creative ideas to life.</p>
              </div>
              <div className="tool-card">
                <span className="tool-icon">🌆</span>
                <h3>Realistic Images</h3>
                <p>Create realistic visual concepts.</p>
              </div>
              <div className="tool-card">
                <span className="tool-icon">✨</span>
                <h3>Digital Designs</h3>
                <p>Explore new design possibilities.</p>
              </div>
            </div>
          </section>
        )}

        {/* CODE */}
        {activeTool === "NextGen Code" && (
          <section className="welcome">
            <span className="tag">NEXTGEN DEVELOPER STUDIO</span>

            <h1>
              Build something
              <br />
              <span>extraordinary.</span>
            </h1>

            <p>Your AI programming assistant.</p>

            <div className="code-workspace">
              <div className="code-toolbar">
                <strong>CODE EDITOR</strong>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                >
                  <option>JavaScript</option>
                  <option>Python</option>
                  <option>HTML</option>
                  <option>CSS</option>
                  <option>Java</option>
                  <option>C++</option>
                </select>
              </div>

              <textarea
                className="code-editor"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck="false"
              />

              <button
                className="code-button"
                onClick={analyzeCode}
                disabled={codeLoading}
              >
                {codeLoading ? "Analyzing..." : "✦ Analyze My Code"}
              </button>

              {codeResult && (
                <div className="message" style={{ marginTop: "20px" }}>
                  <strong>NextGen Code Analysis</strong>
                  <p style={{ whiteSpace: "pre-wrap" }}>{codeResult}</p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* STUDY */}
        {activeTool === "NextGen Study" && (
          <section className="welcome">
            <span className="tag">NEXTGEN LEARNING CENTER</span>

            <h1>
              Learn smarter.
              <br />
              <span>Go further.</span>
            </h1>

            <p>Your personal AI learning assistant.</p>

            <div className="study-workspace">
              <h2>What are you studying today?</h2>

              <select
                className="study-select"
                value={studySubject}
                onChange={(e) => setStudySubject(e.target.value)}
              >
                <option>Biology</option>
                <option>Physics</option>
                <option>Chemistry</option>
                <option>Mathematics</option>
                <option>Further Mathematics</option>
                <option>English Language</option>
                <option>Computer Studies</option>
                <option>Other</option>
              </select>

              <form onSubmit={askStudyQuestion}>
                <textarea
                  className="study-input"
                  value={studyQuestion}
                  onChange={(e) => setStudyQuestion(e.target.value)}
                  placeholder="Type your question here..."
                />

                <button className="study-button" disabled={studyLoading}>
                  {studyLoading
                    ? "Preparing explanation..."
                    : "✦ Explain with NextGen AI"}
                </button>
              </form>

              {studyAnswer && (
                <div className="message" style={{ marginTop: "20px" }}>
                  <strong>NextGen Study</strong>
                  <p style={{ whiteSpace: "pre-wrap" }}>{studyAnswer}</p>
                  <div
                    className="quiz-panel"
                    style={{
                      marginTop: "30px",
                      paddingTop: "24px",
                      borderTop: "1px solid #514080",
                    }}
                  >
                    <h2>Practice Quiz</h2>
                    <p>
                      Choose a topic and let NextGen AI create a 5-question
                      quiz.
                    </p>
                    <form
                      onSubmit={generateQuiz}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "stretch",
                        gap: "12px",
                        width: "100%",
                      }}
                    >
                      <input
                        className="research-input"
                        style={{
                          display: "block",
                          width: "100%",
                          minWidth: 0,
                          boxSizing: "border-box",
                          margin: 0,
                        }}
                        value={quizTopic}
                        onChange={(e) => setQuizTopic(e.target.value)}
                        placeholder="Enter a quiz topic, e.g. Photosynthesis"
                        disabled={quizLoading}
                      />
                      <button
                        className="study-button"
                        type="submit"
                        style={{
                          display: "block",
                          width: "fit-content",
                          maxWidth: "100%",
                          margin: 0,
                          position: "relative",
                          zIndex: 2,
                          cursor: quizLoading ? "wait" : "pointer",
                        }}
                        disabled={quizLoading || !quizTopic.trim()}
                      >
                        {quizLoading
                          ? "Creating quiz..."
                          : "✦ Generate 5 Questions"}
                      </button>
                    </form>

                    {quizError && (
                      <p className="chat-note" role="alert">
                        {quizError}
                      </p>
                    )}

                    {quizQuestions.length > 0 && !quizFinished && (
                      <div className="message" style={{ marginTop: "20px" }}>
                        <p>
                          Question {quizIndex + 1} of {quizQuestions.length} ·
                          Score: {quizScore}
                        </p>
                        <h3>{quizQuestions[quizIndex].question}</h3>
                        <div
                          style={{
                            display: "grid",
                            gap: "10px",
                            marginTop: "16px",
                          }}
                        >
                          {quizQuestions[quizIndex].options.map(
                            (option, index) => {
                              const letter = ["A", "B", "C", "D"][index];
                              const isCorrect =
                                quizQuestions[quizIndex].correctAnswer ===
                                letter;
                              const isSelected = quizChoice === letter;
                              return (
                                <button
                                  type="button"
                                  key={letter}
                                  onClick={() =>
                                    !quizSubmitted && setQuizChoice(letter)
                                  }
                                  disabled={quizSubmitted}
                                  aria-pressed={isSelected}
                                  style={{
                                    padding: "12px",
                                    textAlign: "left",
                                    borderRadius: "10px",
                                    border: isSelected
                                      ? "2px solid #a78bfa"
                                      : "1px solid #514080",
                                    background:
                                      quizSubmitted && isCorrect
                                        ? "#174b36"
                                        : isSelected
                                          ? "#35245c"
                                          : "#211936",
                                    color: "white",
                                    cursor: quizSubmitted
                                      ? "default"
                                      : "pointer",
                                  }}
                                >
                                  {option}
                                </button>
                              );
                            },
                          )}
                        </div>

                        {quizSubmitted && (
                          <p
                            style={{
                              whiteSpace: "pre-wrap",
                              marginTop: "16px",
                            }}
                          >
                            {quizChoice ===
                            quizQuestions[quizIndex].correctAnswer
                              ? "Correct!"
                              : `Not quite. The correct answer is ${quizQuestions[quizIndex].correctAnswer}.`}
                            {"\n"}
                            {quizQuestions[quizIndex].explanation}
                          </p>
                        )}

                        {!quizSubmitted ? (
                          <button
                            className="study-button"
                            onClick={submitQuizAnswer}
                            disabled={!quizChoice}
                          >
                            Submit Answer
                          </button>
                        ) : (
                          <button
                            className="study-button"
                            onClick={nextQuizQuestion}
                          >
                            {quizIndex === quizQuestions.length - 1
                              ? "See Final Score"
                              : "Next Question"}
                          </button>
                        )}
                      </div>
                    )}

                    {quizFinished && (
                      <div className="message" style={{ marginTop: "20px" }}>
                        <h3>Quiz complete!</h3>
                        <p>
                          Your score: {quizScore} out of {quizQuestions.length}
                        </p>
                        <button className="study-button" onClick={resetQuiz}>
                          Try Another Quiz
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="tools-grid">
              <div className="tool-card">
                <span className="tool-icon">📚</span>
                <h3>Learn Topics</h3>
                <p>Understand difficult topics step by step.</p>
              </div>
              <div className="tool-card">
                <span className="tool-icon">✍️</span>
                <h3>Practice Questions</h3>
                <p>Improve your knowledge with practice.</p>
              </div>
              <div className="tool-card">
                <span className="tool-icon">🎯</span>
                <h3>Exam Preparation</h3>
                <p>Prepare for important examinations.</p>
              </div>
            </div>
          </section>
        )}

        {/* WAEC / JAMB PRACTICE */}
        {activeTool === "WAEC/JAMB Practice" && (
          <section className="welcome">
            <span className="tag">NEXTGEN EXAM PREPARATION</span>
            <h1>
              Prepare. Practise. <span>Improve.</span>
            </h1>
            <p>
              Build confidence with original AI-generated exam-style practice
              questions.
            </p>

            <div className="study-workspace">
              <h2>Set up your practice</h2>
              <p>
                These are practice questions, not verified official past
                questions.
              </p>

              <form
                onSubmit={generateExamPractice}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                  width: "100%",
                }}
              >
                <label>Examination</label>
                <select
                  className="study-select"
                  value={examType}
                  onChange={(e) => setExamType(e.target.value)}
                >
                  <option>WAEC</option>
                  <option>JAMB</option>
                </select>

                <label>Subject</label>
                <select
                  className="study-select"
                  value={examSubject}
                  onChange={(e) => setExamSubject(e.target.value)}
                >
                  <option>Biology</option>
                  <option>Physics</option>
                  <option>Chemistry</option>
                  <option>Mathematics</option>
                  <option>Further Mathematics</option>
                  <option>English Language</option>
                  <option>Computer Studies</option>
                </select>

                <label>Topic</label>
                <input
                  className="research-input"
                  value={examTopic}
                  onChange={(e) => setExamTopic(e.target.value)}
                  placeholder="e.g. Cell structure, motion, algebra"
                  disabled={examLoading}
                  style={{ width: "100%", boxSizing: "border-box" }}
                />

                <button
                  className="study-button"
                  type="submit"
                  disabled={examLoading || !examTopic.trim()}
                >
                  {examLoading
                    ? "Preparing your questions..."
                    : "✦ Start 10-Question Practice"}
                </button>
              </form>

              {examError && (
                <p className="chat-note" role="alert">
                  {examError}
                </p>
              )}

              {examQuestions.length > 0 && !examFinished && (
                <div className="message" style={{ marginTop: "22px" }}>
                  <p>
                    {examType} · {examSubject} · Question {examIndex + 1} of 10
                    · Score: {examScore}
                  </p>
                  <h3>{examQuestions[examIndex].question}</h3>
                  <div
                    style={{ display: "grid", gap: "10px", marginTop: "16px" }}
                  >
                    {examQuestions[examIndex].options.map((option, index) => {
                      const letter = ["A", "B", "C", "D"][index];
                      const correct =
                        examQuestions[examIndex].correctAnswer === letter;
                      const selected = examChoice === letter;
                      return (
                        <button
                          type="button"
                          key={letter}
                          onClick={() =>
                            !examSubmitted && setExamChoice(letter)
                          }
                          disabled={examSubmitted}
                          style={{
                            padding: "12px",
                            textAlign: "left",
                            borderRadius: "10px",
                            border: selected
                              ? "2px solid #a78bfa"
                              : "1px solid #514080",
                            background:
                              examSubmitted && correct
                                ? "#174b36"
                                : selected
                                  ? "#35245c"
                                  : "#211936",
                            color: "white",
                            cursor: examSubmitted ? "default" : "pointer",
                          }}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>

                  {examSubmitted && (
                    <p style={{ whiteSpace: "pre-wrap", marginTop: "16px" }}>
                      {examChoice === examQuestions[examIndex].correctAnswer
                        ? "Correct!"
                        : `Not quite. The correct answer is ${examQuestions[examIndex].correctAnswer}.`}
                      {"\n"}
                      {examQuestions[examIndex].explanation}
                    </p>
                  )}

                  {!examSubmitted ? (
                    <button
                      className="study-button"
                      type="button"
                      onClick={submitExamAnswer}
                      disabled={!examChoice}
                    >
                      Submit Answer
                    </button>
                  ) : (
                    <button
                      className="study-button"
                      type="button"
                      onClick={nextExamQuestion}
                    >
                      {examIndex === examQuestions.length - 1
                        ? "Finish Practice"
                        : "Next Question"}
                    </button>
                  )}
                </div>
              )}

              {examFinished && (
                <div className="message" style={{ marginTop: "22px" }}>
                  <h2>Practice complete!</h2>
                  <p>
                    Your score: {examScore} out of {examQuestions.length}
                  </p>
                  <p>
                    {examScore >= 8
                      ? "Great work! Keep practising."
                      : examScore >= 5
                        ? "Good effort. Review the explanations and try again."
                        : "Keep learning. Review the explanations and practise again."}
                  </p>
                  <button
                    className="study-button"
                    type="button"
                    onClick={resetExamPractice}
                  >
                    Start Another Practice
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* BUSINESS VISION BUILDER */}
        {activeTool === "Business Studio" && (
          <section
            style={{
              color: "#f7f8ff",
              background: "linear-gradient(145deg,#050b20,#10163b 55%,#160b3c)",
              borderRadius: "22px",
              padding: "22px",
              minHeight: "80vh",
              border: "1px solid #28366f",
            }}
          >
            <style>{`
              .bv-head{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:18px}
              .bv-title{font-size:clamp(24px,3vw,34px);font-weight:800;margin:0}.bv-sub{color:#b9c5e9;margin:7px 0 0}
              .bv-status{background:#092b50;border:1px solid #087fd4;border-radius:30px;padding:12px 18px;color:#eaf7ff;font-weight:700}
              .bv-form{display:grid;grid-template-columns:1fr auto;gap:14px;align-items:center;background:#101d43;border:1px solid #293d79;border-radius:16px;padding:16px;margin-bottom:16px}
              .bv-form textarea,.bv-form input{background:#08132e;color:white;border:1px solid #354b86;border-radius:10px;padding:12px;width:100%;box-sizing:border-box;font:inherit}
              .bv-form textarea{min-height:68px;resize:vertical}.bv-fields{display:grid;grid-template-columns:1fr 1fr;gap:10px}
              .bv-button{background:linear-gradient(100deg,#5425ff,#a516ff);color:white;border:0;border-radius:28px;padding:15px 22px;font-weight:800;cursor:pointer;white-space:nowrap}
              .bv-grid{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(300px,1fr);gap:15px}
              .bv-card{background:linear-gradient(145deg,#0c1a3d,#101637);border:1px solid #293c77;border-radius:16px;padding:17px;min-width:0}
              .bv-card h3{margin:0 0 12px;font-size:18px}.bv-heroimg{width:100%;height:430px;object-fit:cover;border-radius:12px;display:block;background:#07112a}
              .bv-side{display:grid;gap:14px;grid-template-rows:auto 1fr}.bv-brand{display:grid;grid-template-columns:1fr 130px;gap:12px;align-items:center}
              .bv-logo{height:125px;border-radius:12px;background:linear-gradient(145deg,#05070f,#1b1730);border:1px solid #82662a;display:grid;place-items:center;text-align:center;color:#f4c44f;font-weight:900;padding:8px}
              .bv-panels{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:14px}.bv-panel{background:#0c1838;border:1px solid #293c77;border-radius:14px;padding:15px;min-width:0}
              .bv-panel h3{font-size:16px;margin:0 0 10px}.bv-panel p{font-size:13px;line-height:1.55;color:#d6def7;margin:5px 0}
              .bv-brandgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:16px}
              .bv-brandimg{width:100%;height:230px;object-fit:contain;background:#08132e;border-radius:10px;display:block}
              .bv-download{display:inline-block;margin-top:10px;color:#c9b8ff;font-weight:700;text-decoration:none}
              .bv-plan{margin-top:14px;background:linear-gradient(100deg,#24106d,#101b4b);border:1px solid #6437f5;border-radius:15px;padding:18px;display:flex;justify-content:space-between;gap:15px;align-items:center;flex-wrap:wrap}
              .bv-muted{color:#aebce1;font-size:13px}.bv-full{white-space:pre-wrap;line-height:1.7;color:#e4eaff;font-size:14px;max-height:600px;overflow:auto}
              @media(max-width:900px){.bv-grid{grid-template-columns:1fr}.bv-panels{grid-template-columns:repeat(2,minmax(0,1fr))}.bv-heroimg{height:320px}}
              @media(max-width:600px){.bv-brandgrid{grid-template-columns:1fr}.bv-form{grid-template-columns:1fr}.bv-fields{grid-template-columns:1fr}.bv-panels{grid-template-columns:1fr}.bv-brand{grid-template-columns:1fr 110px}.bv-heroimg{height:250px}}
            `}</style>
            <div className="bv-head">
              <div>
                <div
                  style={{
                    color: "#a78bfa",
                    fontWeight: 800,
                    letterSpacing: 1,
                  }}
                >
                  ✦ NEXTGEN BUSINESS STUDIO
                </div>
                <h1 className="bv-title">Business Vision Builder</h1>
                <p className="bv-sub">
                  Turn your idea into a complete business concept with building
                  design, brand identity and strategy.
                </p>
              </div>
              <div className="bv-status">
                {businessResult || businessBuildingImage
                  ? "✓ Your business concept is ready"
                  : "✦ Ready to build your vision"}
              </div>
            </div>
            <form className="bv-form" onSubmit={createBusinessContent}>
              <div>
                <label
                  style={{ display: "block", fontWeight: 800, marginBottom: 8 }}
                >
                  💡 Your Business Idea
                </label>
                <textarea
                  value={businessProduct}
                  onChange={(e) => setBusinessProduct(e.target.value)}
                  placeholder="Example: I want to build a modern luxury hotel in Lagos with a swimming pool, restaurant and rooftop lounge."
                  required
                />
                <div className="bv-fields" style={{ marginTop: 10 }}>
                  <input
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Business name (optional)"
                  />
                  <input
                    value={businessAudience}
                    onChange={(e) => setBusinessAudience(e.target.value)}
                    placeholder="Target customers (optional)"
                  />
                  <input
                    style={{ gridColumn: "1 / -1" }}
                    value={businessDetails}
                    onChange={(e) => setBusinessDetails(e.target.value)}
                    placeholder="Location, budget and preferred style (optional)"
                  />
                </div>
              </div>
              <button
                className="bv-button"
                type="submit"
                disabled={
                  businessLoading ||
                  businessImageLoading ||
                  !businessProduct.trim()
                }
              >
                {businessLoading || businessImageLoading
                  ? "Creating your vision…"
                  : "✧ Create My Business  →"}
              </button>
            </form>
            {(businessLoading || businessImageLoading) && (
              <div className="bv-card" style={{ marginBottom: 14 }}>
                ✨ {businessLoading ? "Building your business strategy…" : ""}{" "}
                {businessImageLoading
                  ? "Designing your building concept image…"
                  : ""}
              </div>
            )}
            {businessError && (
              <div
                className="bv-card"
                role="alert"
                style={{
                  marginBottom: 14,
                  color: "#ffb9c5",
                  whiteSpace: "pre-wrap",
                }}
              >
                {businessError}
              </div>
            )}
            {(businessBuildingImage || businessResult) && (
              <>
                <div className="bv-grid">
                  <div className="bv-card">
                    <h3>🏙️ Your Business Building</h3>
                    {businessBuildingImage ? (
                      <img
                        className="bv-heroimg"
                        src={businessBuildingImage}
                        alt="AI-generated business building concept"
                      />
                    ) : (
                      <div
                        className="bv-heroimg"
                        style={{
                          display: "grid",
                          placeItems: "center",
                          color: "#9eadd8",
                        }}
                      >
                        Building concept image unavailable yet
                      </div>
                    )}
                    <p className="bv-muted">
                      AI architectural concept only — not approved construction
                      or engineering plans.
                    </p>
                  </div>
                  <div className="bv-side">
                    <div className="bv-card">
                      <h3>👑 Your Business Overview</h3>
                      <div className="bv-brand">
                        <div>
                          <p>
                            <b>Business Name:</b>
                            <br />
                            {businessName ||
                              "AI-suggested name appears in your blueprint"}
                          </p>
                          <p>
                            <b>Brand Identity:</b>
                            <br />
                            Logo direction, slogan and brand colours are
                            included in your blueprint.
                          </p>
                          <p>
                            <b>Business Idea:</b>
                            <br />
                            {businessProduct}
                          </p>
                        </div>
                        <div className="bv-logo">
                          ✦<br />
                          {businessName || "YOUR BRAND"}
                          <br />
                          <small>LOGO CONCEPT</small>
                        </div>
                      </div>
                    </div>
                    <div className="bv-card">
                      <h3>🏢 Building Concept</h3>
                      <p>
                        Your building image and blueprint describe a suitable
                        exterior, entrance, interior layout and customer spaces
                        for this business.
                      </p>
                      <p>
                        ✓ Exterior design direction
                        <br />✓ Interior layout ideas
                        <br />✓ Customer experience
                        <br />✓ Facilities and services
                      </p>
                    </div>
                  </div>
                </div>
                {businessBuildingImage && (
                  <BusinessModel3D
                    businessName={businessName}
                    businessProduct={businessProduct}
                  />
                )}
                <InteriorDesignStudio
                  businessName={businessName}
                  businessProduct={businessProduct}
                />
                <div className="bv-panels">
                  <div className="bv-panel">
                    <h3>⚙️ Business Structure</h3>
                    <p>Business type and model</p>
                    <p>Ownership and legal structure to investigate</p>
                    <p>Target customers and revenue streams</p>
                  </div>
                  <div className="bv-panel">
                    <h3>📊 Market Strategy</h3>
                    <p>Customer needs and positioning</p>
                    <p>Brand promotion and digital marketing</p>
                    <p>Partnerships and customer care</p>
                  </div>
                  <div className="bv-panel">
                    <h3>🚀 Launch Plan</h3>
                    <p>1. Research location and requirements</p>
                    <p>2. Plan and prepare the business</p>
                    <p>3. Set up operations and promote</p>
                    <p>4. Launch and improve</p>
                  </div>
                  <div className="bv-panel">
                    <h3>⭐ Success Factors</h3>
                    <p>Clear business identity</p>
                    <p>Strong customer experience</p>
                    <p>Responsible budgeting and planning</p>
                    <p>Consistent quality</p>
                  </div>
                </div>
                <div className="bv-card" style={{ marginTop: 14 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 12,
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <h3 style={{ marginBottom: 5 }}>
                        🎨 Professional Brand Creator
                      </h3>
                      <p className="bv-muted" style={{ margin: 0 }}>
                        Generate a coordinated visual identity for your
                        business.
                      </p>
                    </div>
                    <button
                      className="bv-button"
                      type="button"
                      onClick={generateBrandKit}
                      disabled={brandKitLoading}
                    >
                      {brandKitLoading
                        ? "Creating your brand kit…"
                        : "✦ Generate Brand Kit"}
                    </button>
                  </div>
                  {brandKitLoading && (
                    <p className="bv-muted">
                      Creating your logo, business card, staff uniform and brand
                      campaign one by one. This may take a few minutes.
                    </p>
                  )}
                  {brandKitError && (
                    <p role="alert" style={{ color: "#ffb9c5" }}>
                      {brandKitError}
                    </p>
                  )}
                  {brandAssets.length > 0 && (
                    <div className="bv-brandgrid">
                      {brandAssets.map((asset, index) => (
                        <div className="bv-panel" key={asset.title}>
                          <h3>{asset.title}</h3>
                          <img
                            src={asset.image}
                            alt={asset.title + " concept"}
                            className="bv-brandimg"
                          />
                          <a
                            className="bv-download"
                            href={asset.image}
                            download={`nextgen-${asset.title.toLowerCase().replaceAll(" ", "-")}.png`}
                          >
                            ↓ Save image
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {businessResult && (
                  <div className="bv-card" style={{ marginTop: 14 }}>
                    <h3>📋 Complete Business Blueprint</h3>
                    <div className="bv-full">{businessResult}</div>
                    <button
                      className="bv-button"
                      style={{ marginTop: 14 }}
                      type="button"
                      onClick={() =>
                        navigator.clipboard.writeText(businessResult)
                      }
                    >
                      Copy Business Plan
                    </button>
                  </div>
                )}
                <div className="bv-plan">
                  <div>
                    <h2 style={{ margin: "0 0 5px", color: "#ffd34f" }}>
                      🏆 Your Business Vision is Ready!
                    </h2>
                    <span className="bv-muted">
                      Use this concept to plan your next steps and consult
                      qualified local professionals.
                    </span>
                  </div>
                  <button
                    className="bv-button"
                    type="button"
                    onClick={() =>
                      navigator.clipboard.writeText(businessResult)
                    }
                  >
                    ↓ Copy Business Plan
                  </button>
                </div>
              </>
            )}
            {!businessResult && !businessBuildingImage && (
              <div
                className="bv-card"
                style={{ textAlign: "center", padding: 30 }}
              >
                <div style={{ fontSize: 42 }}>🏙️</div>
                <h2>Build Your Dream Business</h2>
                <p className="bv-muted">
                  Enter your idea above and NEXTGEN AI will create a building
                  concept image and a complete business blueprint.
                </p>
              </div>
            )}
            <p className="bv-muted" style={{ marginTop: 14 }}>
              Business ideas are AI-generated starting points. Verify costs,
              permits, safety and construction plans with qualified local
              professionals.
            </p>
          </section>
        )}

        {/* VOICE */}
        {activeTool === "NextGen Voice" && (
          <section className="welcome">
            <span className="tag">NEXTGEN VOICE TECHNOLOGY</span>

            <h1>
              Your voice.
              <br />
              <span>Your intelligence.</span>
            </h1>

            <p>Speak and listen with NextGen Voice.</p>

            <div className="voice-workspace">
              <div className="voice-circle">
                <span>🎙️</span>
              </div>

              <h2>Voice Assistant</h2>
              <p className="voice-status">{voiceStatus}</p>

              <button
                className="voice-button"
                onClick={startListening}
                disabled={isListening}
              >
                {isListening ? "Listening..." : "🎙️ Start Listening"}
              </button>

              <textarea
                className="voice-input"
                value={voiceText}
                onChange={(e) => setVoiceText(e.target.value)}
                placeholder="Your spoken words will appear here..."
              />

              <div className="voice-controls">
                <button onClick={readAloud}>🔊 Read Aloud</button>
                <button onClick={stopSpeaking}>■ Stop Speaking</button>
                <button onClick={() => setVoiceText("")}>Clear Text</button>
              </div>
            </div>

            <p className="chat-note">
              Voice recognition and playback use your browser.
            </p>
          </section>
        )}

        {/* RESEARCH */}
        {activeTool === "NextGen Research" && (
          <section className="welcome">
            <span className="tag">NEXTGEN RESEARCH LAB</span>

            <h1>
              Discover more.
              <br />
              <span>Understand everything.</span>
            </h1>

            <p>Your AI research assistant.</p>

            <div className="research-workspace">
              <h2>What would you like to research?</h2>

              <form onSubmit={searchResearch}>
                <input
                  className="research-input"
                  value={researchTopic}
                  onChange={(e) => setResearchTopic(e.target.value)}
                  placeholder="Enter a topic or question..."
                />

                <button className="research-button" disabled={researchLoading}>
                  {researchLoading ? "Researching..." : "🔍 Start Research"}
                </button>
              </form>

              {researchAnswer && (
                <div className="message" style={{ marginTop: "20px" }}>
                  <strong>NextGen Research</strong>
                  <p style={{ whiteSpace: "pre-wrap" }}>{researchAnswer}</p>
                </div>
              )}

              <div className="research-categories">
                <div className="research-card">
                  <span>📚</span>
                  <h3>Topic Exploration</h3>
                  <p>Explore useful research areas.</p>
                </div>
                <div className="research-card">
                  <span>🧠</span>
                  <h3>Understand Ideas</h3>
                  <p>Explore concepts and questions.</p>
                </div>
                <div className="research-card">
                  <span>📝</span>
                  <h3>Research Notes</h3>
                  <p>Organize your research notes.</p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* WORKSPACE */}
        {activeTool === "NextGen Workspace" && (
          <section className="welcome">
            <span className="tag">NEXTGEN WORKSPACE</span>

            <h1>
              One space.
              <br />
              <span>Endless possibilities.</span>
            </h1>

            <p>Choose an AI tool to continue working.</p>

            <div className="tools-grid">
              {tools
                .filter((tool) => tool[1] !== "NextGen Workspace")
                .map(([icon, name, description]) => (
                  <button
                    className="tool-card"
                    key={name}
                    onClick={() => setActiveTool(name)}
                  >
                    <span className="tool-icon">{icon}</span>
                    <h3>{name}</h3>
                    <p>{description}</p>
                    <span className="arrow">↗</span>
                  </button>
                ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
