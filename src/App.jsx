import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Activity, ArrowUpRight, CalendarDays, Clock3, Command, Globe2, Mic, MicOff, Search, Sparkles, Volume2, VolumeX, Waves } from "lucide-react";

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const suggestions = ["What time is it?", "Open YouTube", "Search for artificial intelligence", "What is the date today?"];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function App() {
  const [listening, setListening] = useState(false);
  const [supported] = useState(Boolean(SpeechRecognition));
  const [transcript, setTranscript] = useState("");
  const [input, setInput] = useState("");
  const [status, setStatus] = useState("Ready when you are");
  const [muted, setMuted] = useState(false);
  const [now, setNow] = useState(new Date());
  const [history, setHistory] = useState([]);
  const recognitionRef = useRef(null);
  const rootRef = useRef(null);
  const orbRef = useRef(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".topbar, .hero-copy, .assistant-card, .suggestions, .footer", {
        y: 24, opacity: 0, duration: 0.85, stagger: 0.12, ease: "power3.out",
      });
      gsap.to(".orb-glow", { scale: 1.12, opacity: 0.72, duration: 2.8, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(".orbit-one", { rotation: 360, duration: 28, repeat: -1, ease: "none" });
      gsap.to(".orbit-two", { rotation: -360, duration: 38, repeat: -1, ease: "none" });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!orbRef.current) return;
    gsap.to(orbRef.current, { scale: listening ? 1.08 : 1, duration: 0.45, ease: "back.out(2)" });
  }, [listening]);

  const speak = useCallback((message) => {
    if (muted || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.rate = 1;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  }, [muted]);

  const runCommand = useCallback((raw) => {
    const message = raw.trim();
    if (!message) return;
    const query = message.toLowerCase();
    setTranscript(message);
    setInput("");
    setHistory((items) => [{ text: message, time: new Date() }, ...items].slice(0, 3));
    setStatus("Working on it");

    let response = "Here is what I found on the web.";
    if (query.includes("time")) {
      response = "The current time is " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    } else if (query.includes("date") || query.includes("day")) {
      response = "Today is " + new Date().toLocaleDateString([], { weekday: "long", month: "long", day: "numeric", year: "numeric" });
    } else if (query.includes("open youtube")) {
      response = "Opening YouTube for you."; window.open("https://youtube.com", "_blank", "noopener,noreferrer");
    } else if (query.includes("open google")) {
      response = "Opening Google."; window.open("https://google.com", "_blank", "noopener,noreferrer");
    } else if (query.includes("open facebook")) {
      response = "Opening Facebook."; window.open("https://facebook.com", "_blank", "noopener,noreferrer");
    } else if (query.includes("wikipedia")) {
      const topic = message.replace(/wikipedia/ig, "").trim();
      response = "Searching Wikipedia for " + (topic || "your topic") + ".";
      window.open("https://en.wikipedia.org/w/index.php?search=" + encodeURIComponent(topic || message), "_blank", "noopener,noreferrer");
    } else if (query.startsWith("search for ") || query.startsWith("google ")) {
      const term = message.replace(/^(search for|google)\s+/i, "");
      response = "Searching the web for " + term + ".";
      window.open("https://www.google.com/search?q=" + encodeURIComponent(term), "_blank", "noopener,noreferrer");
    } else if (query.includes("hello") || query.includes("hey")) {
      response = "Hello! It's lovely to hear from you. How can I help?";
    } else {
      window.open("https://www.google.com/search?q=" + encodeURIComponent(message), "_blank", "noopener,noreferrer");
    }
    setStatus(response);
    speak(response);
  }, [speak]);

  const startListening = () => {
    if (!SpeechRecognition) { setStatus("Voice recognition is not supported in this browser. Try Chrome or Edge."); return; }
    if (listening) { recognitionRef.current?.stop(); return; }
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = "en-IN";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onstart = () => { setListening(true); setStatus("Listening… speak naturally"); setTranscript(""); };
    recognition.onresult = (event) => {
      const text = Array.from(event.results).map((result) => result[0].transcript).join("");
      setTranscript(text);
      if (event.results[event.results.length - 1].isFinal) runCommand(text);
    };
    recognition.onerror = (event) => setStatus(event.error === "not-allowed" ? "Microphone access was blocked. Allow it in your browser settings." : "I couldn't catch that. Please try again.");
    recognition.onend = () => setListening(false);
    try { recognition.start(); } catch { setListening(false); setStatus("Microphone is busy. Please try again."); }
  };

  useEffect(() => () => { recognitionRef.current?.stop(); window.speechSynthesis?.cancel(); }, []);

  return (
    <main className="app-shell" ref={rootRef}>
      <div className="ambient ambient-a" /><div className="ambient ambient-b" />
      <header className="topbar wrap">
        <a className="brand" href="#" aria-label="Krishna home"><span className="brand-mark"><Sparkles size={17} /></span><span>KRISHNA<span className="brand-dot">.</span></span></a>
        <div className="topbar-right"><span className="system-status"><i /> SYSTEM ONLINE</span><button className="sound-toggle" onClick={() => setMuted(!muted)} aria-label={muted ? "Enable voice" : "Mute voice"}>{muted ? <VolumeX size={17}/> : <Volume2 size={17}/>}</button></div>
      </header>

      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> YOUR PERSONAL VOICE ASSISTANT</div>
          <h1>{getGreeting()},<br/><span>I'm Krishna.</span></h1>
          <p className="hero-description">A little voice, a lot of possibility. Ask me anything, find what you need, or let me take you there.</p>
          <div className="hero-meta"><span><Activity size={15}/> Voice powered</span><span><Globe2 size={15}/> Ready to explore</span></div>
        </div>

        <div className="assistant-card">
          <div className="card-topline"><span><Waves size={15}/> KRISHNA CORE</span><span className="live-pill"><i/> LIVE</span></div>
          <div className="orb-stage">
            <div className="orb-glow"/><div className="orbit orbit-one"/><div className="orbit orbit-two"/>
            <div className={`krishna-photo-frame ${listening ? "orb-listening" : ""}`} ref={orbRef}><img className="krishna-photo" src="https://png.pngtree.com/png-clipart/20240330/original/pngtree-lord-krishna-png-image_14718087.png" alt="Lord Krishna" /></div>
            <span className="orb-caption">{listening ? "I'M LISTENING" : "AT YOUR SERVICE"}</span>
          </div>
          <div className="assistant-status"><span className={`status-pulse ${listening ? "active" : ""}`}/><span>{status}</span></div>
          {transcript && <p className="transcript">“{transcript}”</p>}
          <button className={`listen-button ${listening ? "is-listening" : ""}`} onClick={startListening}>
            {listening ? <MicOff size={19}/> : <Mic size={19}/>}<span>{listening ? "Stop listening" : "Start a conversation"}</span><ArrowUpRight size={17}/>
          </button>
          {!supported && <p className="browser-note">Voice input works best in Chrome or Edge. You can still type below.</p>}
          <form className="command-form" onSubmit={(event) => { event.preventDefault(); runCommand(input); }}>
            <Search size={17}/><input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Or type a command…" aria-label="Type a command"/><button type="submit" disabled={!input.trim()} aria-label="Send command"><ArrowUpRight size={18}/></button>
          </form>
        </div>
      </section>

      <section className="suggestions wrap">
        <div className="section-heading"><div><span className="eyebrow">GET STARTED</span><h2>Try asking me</h2></div><span className="hint"><Command size={14}/> Tap a prompt to begin</span></div>
        <div className="suggestion-grid">{suggestions.map((item, index) => <button className="suggestion" key={item} onClick={() => runCommand(item)}><span className="suggestion-index">0{index + 1}</span><span>{item}</span><ArrowUpRight size={16}/></button>)}</div>
      </section>

      <footer className="footer wrap"><div className="footer-left"><span className="footer-logo"><Sparkles size={14}/></span><span>Made to make your day a little easier.</span></div><div className="footer-right"><span><Clock3 size={14}/>{now.toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"})}</span><span><CalendarDays size={14}/>{now.toLocaleDateString([], {day:"2-digit", month:"short", year:"numeric"})}</span></div></footer>
    </main>
  );
}
