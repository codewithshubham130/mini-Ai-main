import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowUpRight, CalendarDays, Clock3, Mic, MicOff, Send, Sparkles, Volume2, VolumeX } from "lucide-react";

const SpeechRecognition =
  typeof window !== "undefined"
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

const suggestions = ["Hello Krishna", "What can you do?", "What time is it?", "Tell me a joke"];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function getReply(raw) {
  const q = raw.toLowerCase().trim();
  const time = new Date();

  if (/\b(hi|hello|hey|namaste|नमस्ते|हेलो)\b/.test(q)) return "Namaste! 🙏 Main Krishna hoon. Bataiye, aaj main aapki kya help kar sakta hoon?";
  if (q.includes("your name") || q.includes("who are you") || q.includes("tum kaun") || q.includes("naam kya")) return "Mera naam Krishna hai. Main aapka simple chat assistant hoon. Aap mujhse baat kar sakte hain, time/date pooch sakte hain aur web search karwa sakte hain.";
  if (q.includes("how are you") || q.includes("kaise ho")) return "Main badhiya hoon! 😊 Aap bataiye, aap kaise hain?";
  if (q.includes("thank") || q.includes("धन्यवाद") || q.includes("shukriya")) return "Aapka swagat hai! 😊 Aur kisi cheez mein help chahiye toh bataiye.";
  if (q.includes("help") || q.includes("what can you do") || q.includes("kya kar sakte")) return "Main abhi basic chatbot hoon. Main greetings ka jawab de sakta hoon, time/date bata sakta hoon, simple FAQs mein help kar sakta hoon, aur Google/YouTube/Wikipedia search khol sakta hoon. Real AI answers abhi connected nahi hain.";
  if (q.includes("time") || q.includes("samay") || q.includes("kitne baje")) return "Abhi " + time.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + " baj rahe hain.";
  if (q.includes("date") || q.includes("today") || q.includes("tarikh") || q.includes("aaj ka din")) return "Aaj " + time.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + " hai.";
  if (q.includes("joke") || q.includes("चुटकुला") || q.includes("mazak")) return "Ek computer doctor ke paas gaya. Doctor bola: kya problem hai? Computer bola: mujhe virus ho gaya hai! 😄";
  if (q.includes("weather") || q.includes("mausam")) return "Main abhi live weather check nahi kar sakta. Aapke liye weather search khol deta hoon.";
  if (q.includes("love you")) return "Aww, thank you! 💛 Main yahan aapki help ke liye hoon.";
  if (q.includes("good morning")) return "Good morning! Aapka din shubh ho. ☀️";
  if (q.includes("good night")) return "Good night! Achhe se aaram kijiye. 🌙";
  return "Is baat ka jawab mere paas abhi ready nahi hai, kyunki main filhaal basic chatbot hoon. Aap chahein toh main is topic ko Google par search kar sakta hoon.";
}

export default function App() {
  const [listening, setListening] = useState(false);
  const [supported] = useState(Boolean(SpeechRecognition));
  const [input, setInput] = useState("");
  const [muted, setMuted] = useState(false);
  const [now, setNow] = useState(new Date());
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Namaste! 🙏 Main Krishna hoon. Aap mujhse Hindi ya English mein baat kar sakte hain. Aaj main aapki kya help karun?" },
  ]);
  const [status, setStatus] = useState("Ready when you are");
  const recognitionRef = useRef(null);
  const rootRef = useRef(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".future-topbar", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" });
      gsap.fromTo(".live-eyebrow, .stage-content > h1, .stage-subtitle, .prompt-box, .suggestion-heading, .future-suggestions, .conversation-area",
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.75, stagger: 0.09, delay: 0.12, ease: "power3.out" }
      );
      gsap.to(".live-spark", { rotation: 360, duration: 12, repeat: -1, ease: "none" });
      gsap.to(".prompt-box", { boxShadow: "0 18px 60px rgba(0,0,0,.25), 0 0 48px rgba(131,105,221,.15)", duration: 2.8, repeat: -1, yoyo: true, ease: "sine.inOut" });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  useEffect(() => () => {
    recognitionRef.current?.stop();
    if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
  }, []);

  const speak = useCallback((text) => {
    if (muted || typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = /[\u0900-\u097F]/.test(text) ? "hi-IN" : "en-IN";
    utterance.rate = 0.96;
    window.speechSynthesis.speak(utterance);
  }, [muted]);

  const sendMessage = useCallback((raw) => {
    const message = raw.trim();
    if (!message) return;
    setMessages((current) => [...current, { role: "user", text: message }]);
    setInput("");

    const q = message.toLowerCase();
    let reply = getReply(message);
    if (q.includes("open youtube") || q.includes("youtube kholo")) {
      window.open("https://www.youtube.com", "_blank", "noopener,noreferrer");
    } else if (q.includes("open google") || q.includes("google kholo")) {
      window.open("https://www.google.com", "_blank", "noopener,noreferrer");
    } else if (q.includes("open facebook") || q.includes("facebook kholo")) {
      window.open("https://www.facebook.com", "_blank", "noopener,noreferrer");
    } else if (q.includes("wikipedia")) {
      const term = message.replace(/wikipedia/ig, "").trim();
      window.open("https://en.wikipedia.org/wiki/Special:Search?search=" + encodeURIComponent(term || "Krishna"), "_blank", "noopener,noreferrer");
    } else if (q.startsWith("search ") || q.startsWith("search for ") || q.startsWith("google ") || q.includes("weather") || q.includes("mausam")) {
      const term = message.replace(/^(search for|search|google)\s*/i, "").trim() || message;
      window.open("https://www.google.com/search?q=" + encodeURIComponent(term), "_blank", "noopener,noreferrer");
    }

    window.setTimeout(() => {
      setMessages((current) => [...current, { role: "assistant", text: reply }]);
      setStatus("Ready when you are");
      speak(reply);
    }, 250);
  }, [speak]);

  const startListening = useCallback(() => {
    if (!SpeechRecognition) {
      setStatus("Voice input is not supported in this browser");
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "hi-IN";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onstart = () => {
      setListening(true);
      setStatus("Listening… boliye");
    };
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript) sendMessage(transcript);
    };
    recognition.onerror = () => {
      setStatus("Voice input could not start. Please type instead.");
      setListening(false);
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setListening(false);
      setStatus("Voice input is already starting. Please try again.");
    }
  }, [listening, sendMessage]);

  return (
    <main className="app-shell future-app" ref={rootRef}>
      <aside className="app-sidebar">
        <a className="brand" href="#" aria-label="Krishna home"><span className="brand-mark"><Sparkles size={17}/></span><span>krishna<span className="brand-dot">.</span></span></a>
        <button className="new-chat-button" onClick={() => { setMessages([{ role: "assistant", text: "Namaste! 🙏 Main Krishna hoon. Aaj main aapki kya help karun?" }]); setInput(""); }}> <span>＋</span> New thread <kbd>⌘ K</kbd></button>
        <div className="sidebar-label">WORKSPACE</div>
        <a className="sidebar-link active" href="#chat"><span>✳</span> Ask Krishna</a>
        <a className="sidebar-link" href="#discover"><span>⌘</span> Discover</a>
        <div className="sidebar-label recent-label">RECENT</div>
        <div className="recent-empty">Your conversations will appear here.</div>
        <div className="sidebar-bottom">
          <div className="profile-chip"><div className="profile-avatar">K</div><div><strong>Krishna AI</strong><small>Personal workspace</small></div><span className="profile-more">···</span></div>
          <div className="sidebar-version">KRISHNA INTELLIGENCE <span>v1.0</span></div>
        </div>
      </aside>

      <div className="future-main">
        <header className="future-topbar">
          <div className="breadcrumb"><span>Workspace</span><b>/</b><strong>New thread</strong></div>
          <div className="top-actions"><span className="model-pill"><i/> Krishna 1.0 <span>⌄</span></span><button className="sound-toggle" onClick={() => setMuted((value) => !value)} aria-label={muted ? "Enable voice" : "Mute voice"}>{muted ? <VolumeX size={16}/> : <Volume2 size={16}/>}</button></div>
        </header>

        <section className="future-stage" id="chat">
          <div className="stage-content">
            <div className="live-eyebrow"><span className="live-spark">✳</span> YOUR AI SPACE <span className="eyebrow-line"/></div>
            <h1>Where curiosity<br/><span>meets clarity.</span></h1>
            <p className="stage-subtitle">Good questions lead to great ideas. What are we exploring today?</p>

            <div className="prompt-box">
              <form onSubmit={(event) => { event.preventDefault(); sendMessage(input); }}>
                <textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(input); } }} placeholder="Ask anything… explore an idea, solve a problem, or just say hello." aria-label="Ask Krishna anything" rows={3}/>
                <div className="prompt-bottom">
                  <div className="prompt-tools"><span className="prompt-hint">↵ Send</span><span className="prompt-hint">⇧ ↵ New line</span></div>
                  <div className="prompt-actions"><button type="button" className={`voice-link ${listening ? "is-listening" : ""}`} onClick={startListening} aria-label="Voice input">{listening ? <MicOff size={16}/> : <Mic size={16}/>}</button><button type="submit" className="ask-button" disabled={!input.trim()}>Ask Krishna <ArrowUpRight size={15}/></button></div>
                </div>
              </form>
            </div>

            <div className="suggestion-heading"><span>TRY ASKING</span><span className="suggestion-line"/></div>
            <div className="future-suggestions">
              {suggestions.map((item, index) => <button type="button" key={item} onClick={() => sendMessage(item)}><span className="suggestion-symbol">{["✧","◷","⌁","✳"][index]}</span><span>{item}</span><ArrowUpRight size={14}/></button>)}
            </div>

            <div className="conversation-area">
              <div className="conversation-head"><div><span className="conversation-icon"><Sparkles size={15}/></span><strong>Conversation</strong><span className="conversation-count">{messages.length} messages</span></div><span className="conversation-status"><i/>{listening ? "Listening" : status}</span></div>
              <div className="conversation-feed" aria-live="polite">
                {messages.map((message, index) => <div className={`future-message ${message.role}`} key={index}><div className="message-avatar">{message.role === "assistant" ? <Sparkles size={15}/> : "YOU"}</div><div className="message-content"><span className="message-author">{message.role === "assistant" ? "KRISHNA" : "YOU"}</span><p>{message.text}</p></div></div>)}
                <div ref={chatEndRef}/>
              </div>
            </div>
            {!supported && <p className="browser-note">Voice input is best supported in Chrome or Edge.</p>}
            <div className="stage-footnote"><span>✳</span> A thoughtful assistant for your everyday questions <span className="footnote-time">{now.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}</span></div>
          </div>
        </section>
      </div>
    </main>
  );
}
