import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Activity, ArrowUpRight, CalendarDays, Clock3, Command, Globe2, Mic, MicOff, Search, Send, Sparkles, Volume2, VolumeX, Waves } from "lucide-react";

const SpeechRecognition = typeof window !== "undefined" ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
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
  if (q.includes("joke") || q.includes(" चुटकुला") || q.includes("mazak")) return "Ek computer doctor ke paas gaya. Doctor bola: kya problem hai? Computer bola: mujhe virus ho gaya hai! 😄";
  if (q.includes("weather") || q.includes("mausam")) return "Main abhi live weather check nahi kar sakta. Aapke liye weather search khol deta hoon.";
  if (q.includes("open youtube") || q.includes("youtube kholo")) return "Bilkul! YouTube khol raha hoon. 🎬";
  if (q.includes("open google") || q.includes("google kholo")) return "Google khol raha hoon.";
  if (q.includes("open facebook") || q.includes("facebook kholo")) return "Facebook khol raha hoon.";
  if (q.includes("wikipedia")) return "Wikipedia par search khol raha hoon.";
  if (q.startsWith("search ") || q.startsWith("search for ") || q.startsWith("google ")) return "Aapke liye web par search kar raha hoon.";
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
  const [messages, setMessages] = useState([{ role: "assistant", text: "Namaste! 🙏 Main Krishna hoon. Aap mujhse Hindi ya English mein baat kar sakte hain. Aaj main aapki kya help karun?" }]);
  const [status, setStatus] = useState("Ready when you are");
  const recognitionRef = useRef(null);
  const rootRef = useRef(null);
  const orbRef = useRef(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".topbar, .hero-copy, .assistant-card, .suggestions, .footer", { y: 24, opacity: 0, duration: 0.85, stagger: 0.12, ease: "power3.out" });
      gsap.to(".orb-glow", { scale: 1.12, opacity: 0.72, duration: 2.8, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(".orbit-one", { rotation: 360, duration: 28, repeat: -1, ease: "none" });
      gsap.to(".orbit-two", { rotation: -360, duration: 38, repeat: -1, ease: "none" });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (orbRef.current) gsap.to(orbRef.current, { scale: listening ? 1.08 : 1, duration: 0.45, ease: "back.out(2)" });
  }, [listening]);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages]);

  const speak = useCallback((message) => {
    if (muted || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.rate = 1;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  }, [muted]);

  const sendMessage = useCallback((raw) => {
    const message = raw.trim();
    if (!message) return;
    const q = message.toLowerCase();
    const reply = getReply(message);
    setMessages((items) => [...items, { role: "user", text: message }, { role: "assistant", text: reply }]);
    setInput("");
    setStatus("Ready when you are");

    if (q.includes("open youtube") || q.includes("youtube kholo")) window.open("https://youtube.com", "_blank", "noopener,noreferrer");
    else if (q.includes("open google") || q.includes("google kholo")) window.open("https://google.com", "_blank", "noopener,noreferrer");
    else if (q.includes("open facebook") || q.includes("facebook kholo")) window.open("https://facebook.com", "_blank", "noopener,noreferrer");
    else if (q.includes("wikipedia")) {
      const topic = message.replace(/wikipedia/ig, "").trim();
      window.open("https://en.wikipedia.org/w/index.php?search=" + encodeURIComponent(topic || message), "_blank", "noopener,noreferrer");
    } else if (q.startsWith("search ") || q.startsWith("search for ") || q.startsWith("google ")) {
      const term = message.replace(/^(search for|search|google)\s+/i, "");
      window.open("https://www.google.com/search?q=" + encodeURIComponent(term), "_blank", "noopener,noreferrer");
    } else if (q.includes("weather") || q.includes("mausam")) window.open("https://www.google.com/search?q=weather", "_blank", "noopener,noreferrer");
    speak(reply);
  }, [speak]);

  const startListening = () => {
    if (!SpeechRecognition) { setStatus("Voice input ke liye Chrome ya Edge use karein. Aap type bhi kar sakte hain."); return; }
    if (listening) { recognitionRef.current?.stop(); return; }
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = "hi-IN";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onstart = () => { setListening(true); setStatus("Listening… boliye"); };
    recognition.onresult = (event) => sendMessage(event.results[0][0].transcript);
    recognition.onerror = (event) => setStatus(event.error === "not-allowed" ? "Microphone permission allow karein." : "Awaaz clear nahi aayi. Dobara try karein.");
    recognition.onend = () => setListening(false);
    try { recognition.start(); } catch { setListening(false); setStatus("Microphone busy hai. Dobara try karein."); }
  };

  useEffect(() => () => { recognitionRef.current?.stop(); window.speechSynthesis?.cancel(); }, []);

  return (
    <main className="app-shell" ref={rootRef}>
      <div className="ambient ambient-a" /><div className="ambient ambient-b" />
      <header className="topbar wrap">
        <a className="brand" href="#" aria-label="Krishna home"><span className="brand-mark"><Sparkles size={17} /></span><span>KRISHNA<span className="brand-dot">.</span></span></a>
        <div className="topbar-right"><span className="system-status"><i /> CHAT MODE</span><button className="sound-toggle" onClick={() => setMuted(!muted)} aria-label={muted ? "Enable voice" : "Mute voice"}>{muted ? <VolumeX size={17}/> : <Volume2 size={17}/>}</button></div>
      </header>

      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> YOUR PERSONAL CHAT ASSISTANT</div>
          <h1>{getGreeting()},<br/><span>I'm Krishna.</span></h1>
          <p className="hero-description">Aapka apna chat companion. Hindi ya English mein baat karein, main madad karne ki koshish karunga.</p>
          <div className="hero-meta"><span><Activity size={15}/> Chat ready</span><span><Globe2 size={15}/> Web shortcuts</span></div>
        </div>

        <div className="assistant-card">
          <div className="card-topline"><span><Waves size={15}/> KRISHNA CHAT</span><span className="live-pill"><i/> ONLINE</span></div>
          <div className="orb-stage">
            <div className="orb-glow"/><div className="orbit orbit-one"/><div className="orbit orbit-two"/>
            <div className={`krishna-photo-frame ${listening ? "orb-listening" : ""}`} ref={orbRef}><img className="krishna-photo" src="https://png.pngtree.com/png-clipart/20240330/original/pngtree-lord-krishna-png-image_14718087.png" alt="Lord Krishna" /></div>
            <span className="orb-caption">{listening ? "I'M LISTENING" : "HERE WITH YOU"}</span>
          </div>
          <div className="chat-panel" aria-live="polite">
            {messages.map((message, index) => <div className={`chat-row ${message.role}`} key={index}><span className="chat-avatar">{message.role === "assistant" ? <Sparkles size={13}/> : "YOU"}</span><div className="chat-bubble">{message.text}</div></div>)}
            <div ref={chatEndRef}/>
          </div>
          <div className="assistant-status"><span className={`status-pulse ${listening ? "active" : ""}`}/><span>{status}</span></div>
          <form className="command-form" onSubmit={(event) => { event.preventDefault(); sendMessage(input); }}>
            <Search size={17}/><input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Message Krishna…" aria-label="Message Krishna"/><button type="submit" disabled={!input.trim()} aria-label="Send message"><Send size={17}/></button>
          </form>
          <button className={`listen-button ${listening ? "is-listening" : ""}`} onClick={startListening}>
            {listening ? <MicOff size={19}/> : <Mic size={19}/>}<span>{listening ? "Stop listening" : "Talk to Krishna"}</span><ArrowUpRight size={17}/>
          </button>
          {!supported && <p className="browser-note">Voice input Chrome/Edge mein best kaam karta hai. Type karke bhi chat kar sakte hain.</p>}
          <p className="bot-disclaimer">Basic chatbot mode · Replies are built-in, not live AI.</p>
        </div>
      </section>

      <section className="suggestions wrap">
        <div className="section-heading"><div><span className="eyebrow">START CHATTING</span><h2>Try asking me</h2></div><span className="hint"><Command size={14}/> Tap a prompt</span></div>
        <div className="suggestion-grid">{suggestions.map((item, index) => <button className="suggestion" key={item} onClick={() => sendMessage(item)}><span className="suggestion-index">0{index + 1}</span><span>{item}</span><ArrowUpRight size={16}/></button>)}</div>
      </section>

      <footer className="footer wrap"><div className="footer-left"><span className="footer-logo"><Sparkles size={14}/></span><span>Made to make your day a little easier.</span></div><div className="footer-right"><span><Clock3 size={14}/>{now.toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"})}</span><span><CalendarDays size={14}/>{now.toLocaleDateString([], {day:"2-digit", month:"short", year:"numeric"})}</span></div></footer>
    </main>
  );
}
