import { useState } from "react";
import "./App.css";

function App() {
  const [activeTool, setActiveTool] = useState("NextGen Chat");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const [imagePrompt, setImagePrompt] = useState("");
  const [code, setCode] = useState("// Write your code here...");
  const [language, setLanguage] = useState("JavaScript");

  const [studyQuestion, setStudyQuestion] = useState("");
  const [studySubject, setStudySubject] = useState("Biology");

  const [voiceText, setVoiceText] = useState("");
  const [voiceStatus, setVoiceStatus] = useState("Ready to listen");
  const [isListening, setIsListening] = useState(false);
  const [researchTopic, setResearchTopic] = useState("");

  const tools = [
    ["✦", "NextGen Chat", "Have intelligent conversations"],
    ["▧", "NextGen Image", "Create images from ideas"],
    ["⌘", "NextGen Code", "Build and understand code"],
    ["▤", "NextGen Study", "Learn difficult subjects"],
    ["◉", "NextGen Voice", "Your voice assistant"],
    ["⌕", "NextGen Research", "Explore information"],
    ["▣", "NextGen Workspace", "Create and manage documents"],
  ];

  async function sendMessage(e) {
    e.preventDefault();

    if (!message.trim() || isLoading) return;

    const userMessage = message.trim();

    setMessages((old) => [
      ...old,
      { sender: "You", text: userMessage },
    ]);

    setMessage("");
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:3001/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      });

      const data = await response.json();

      setMessages((old) => [
        ...old,
        {
          sender: "NextGen AI",
          text: data.reply || "No response received.",
        },
      ]);
    } catch {
      setMessages((old) => [
        ...old,
        {
          sender: "NextGen AI",
          text: "Connection failed. Check your backend.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function generateImage(e) {
    e.preventDefault();

    if (!imagePrompt.trim()) return;

    alert(
      "Your image prompt is ready. An image-generation service still needs to be connected."
    );
  }

  function analyzeCode() {
    if (!code.trim()) {
      alert("Please write some code first.");
      return;
    }

    alert(
      "Your code is ready for AI analysis. An AI coding service still needs to be connected."
    );
  }

  function askStudyQuestion(e) {
    e.preventDefault();

    if (!studyQuestion.trim()) {
      alert("Please enter a question first.");
      return;
    }

    alert(
      "Your " +
        studySubject +
        " question is ready. Connect the AI service to receive an explanation."
    );
  }

  function searchResearch(e) {
    e.preventDefault();
    if (!researchTopic.trim()) {
      alert("Please enter a research topic first.");
      return;
    }
    alert("Your research topic is ready. Connect an AI research service to search and summarize it.");
  }

  function startListening() {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceStatus(
        "Speech recognition is not supported by this browser. Try Chrome."
      );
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
      const transcript = event.results[0][0].transcript;
      setVoiceText(transcript);
      setVoiceStatus("Your speech has been converted to text.");
    };

    recognition.onerror = () => {
      setVoiceStatus("Microphone error. Check your browser permissions.");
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

    if (!("speechSynthesis" in window)) {
      setVoiceStatus("Read-aloud is not supported by this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(voiceText);
    speech.lang = "en-US";
    speech.rate = 1;

    speech.onstart = () => {
      setVoiceStatus("NextGen Voice is speaking...");
    };

    speech.onend = () => {
      setVoiceStatus("Finished speaking.");
    };

    window.speechSynthesis.speak(speech);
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
          <small>© 2026 NEXTGEN TECHNOLOGIES</small>
        </div>
      </aside>

      <main className="main">
        <header>
          <div>
            <span className="online-dot"></span>
            NEXTGEN AI ECOSYSTEM
          </div>

          <button className="profile">My Account</button>
        </header>

        {activeTool === "NextGen Chat" ? (
          <section className="chat-page">
            <div className="chat-heading">
              <span className="tag">NEXTGEN INTELLIGENCE</span>
              <h1>Your ideas start here.</h1>
              <p>
                Welcome to NextGen Chat. What would you like to explore?
              </p>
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

            <p className="chat-note">
              Real AI responses require an API connection.
            </p>
          </section>
        ) : activeTool === "NextGen Image" ? (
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
                placeholder="Describe the image you want to create..."
              />

              <button type="submit">Create Image ✦</button>
            </form>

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

            <p className="chat-note">
              Image generation requires an image-generation service.
            </p>
          </section>
        ) : activeTool === "NextGen Code" ? (
          <section className="welcome">
            <span className="tag">NEXTGEN DEVELOPER STUDIO</span>

            <h1>
              Build something
              <br />
              <span>extraordinary.</span>
            </h1>

            <p>Your programming workspace.</p>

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
                placeholder="Write your code here..."
              />

              <button className="code-button" onClick={analyzeCode}>
                ✦ Ask NextGen AI to Analyze Code
              </button>
            </div>

            <p className="chat-note">
              Code analysis will activate when an AI coding service is connected.
            </p>
          </section>
        ) : activeTool === "NextGen Study" ? (
          <section className="welcome">
            <span className="tag">NEXTGEN LEARNING CENTER</span>

            <h1>
              Learn smarter.
              <br />
              <span>Go further.</span>
            </h1>

            <p>Your personal learning and study workspace.</p>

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

                <button className="study-button" type="submit">
                  ✦ Explain with NextGen AI
                </button>
              </form>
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

            <p className="chat-note">
              AI-powered explanations require an AI service connection.
            </p>
          </section>
        ) : activeTool === "NextGen Voice" ? (
          <section className="welcome">
            <span className="tag">NEXTGEN VOICE TECHNOLOGY</span>

            <h1>
              Your voice.
              <br />
              <span>Your intelligence.</span>
            </h1>

            <p>Speak, listen and interact with NextGen Voice.</p>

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
                placeholder="Your spoken words will appear here. You can also type..."
              />

              <div className="voice-controls">
                <button onClick={readAloud}>
                  🔊 Read Aloud
                </button>

                <button onClick={stopSpeaking}>
                  ■ Stop Speaking
                </button>

                <button
                  onClick={() => {
                    setVoiceText("");
                    setVoiceStatus("Ready to listen");
                  }}
                >
                  Clear Text
                </button>
              </div>
            </div>

            <p className="chat-note">
              Voice recognition and speech playback use your browser.
              AI conversations require an AI service connection.
            </p>
          </section>
        ) : activeTool === "NextGen Research" ? (
          <section className="welcome">
            <span className="tag">NEXTGEN RESEARCH LAB</span>

            <h1>
              Discover more.<br />
              <span>Understand everything.</span>
            </h1>

            <p>Explore topics, organize ideas and prepare research.</p>

            <div className="research-workspace">
              <h2>What would you like to research?</h2>

              <form onSubmit={searchResearch}>
                <input
                  className="research-input"
                  value={researchTopic}
                  onChange={(e) => setResearchTopic(e.target.value)}
                  placeholder="Enter a topic, question or subject..."
                />
                <button className="research-button" type="submit">
                  🔍 Start Research
                </button>
              </form>

              <div className="research-categories">
                <div className="research-card">
                  <span>📚</span>
                  <h3>Topic Exploration</h3>
                  <p>Break a subject into useful research areas.</p>
                </div>

                <div className="research-card">
                  <span>🧠</span>
                  <h3>Understand Ideas</h3>
                  <p>Explore concepts and important questions.</p>
                </div>

                <div className="research-card">
                  <span>📝</span>
                  <h3>Research Notes</h3>
                  <p>Prepare and organize your research notes.</p>
                </div>
              </div>
            </div>

            <p className="chat-note">
              Live research and AI summaries require an AI research service.
            </p>
          </section>
        ) : (
          <section className="welcome">
            <span className="tag">THE NEXT GENERATION OF AI</span>

            <h1>
              Think beyond.
              <br />
              <span>Build beyond.</span>
            </h1>

            <p>One ecosystem. Endless possibilities.</p>

            <div className="tools-grid">
              {tools.map(([icon, name, description]) => (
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