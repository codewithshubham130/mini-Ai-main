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
    return (
    <main className="app-shell editorial-shell" ref={rootRef}>
      <header className="topbar wrap">
        <a className="brand" href="#" aria-label="Krishna home"><span className="brand-mark"><Sparkles size={16}/></span><span>krishna<span className="brand-dot">.</span></span></a>
        <nav className="site-nav"><a href="#about">About</a><a href="#chat">Chat with me</a></nav>
        <div className="topbar-right"><span className="system-status"><i/> HERE TO HELP</span><button className="sound-toggle" onClick={() => setMuted(!muted)} aria-label={muted ? "Enable voice" : "Mute voice"}>{muted ? <VolumeX size={17}/> : <Volume2 size={17}/>}</button></div>
      </header>

      <section className="editorial-hero wrap" id="about">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line"/> A FRIENDLY LITTLE CHATBOT</div>
          <p className="hero-kicker">A moment of calm in a busy day.</p>
          <h1>{getGreeting()},<br/><span>I'm Krishna.</span></h1>
          <p className="hero-description">Ask me something, say hello, or just start a conversation. I can help with little everyday things in Hindi or English.</p>
          <a className="hero-cta" href="#chat">Let's have a chat <ArrowUpRight size={17}/></a>
          <div className="hero-note"><span className="note-rule"/> Simple, useful, and always happy to help.</div>
        </div>
        <div className="portrait-wrap">
          <div className="portrait-label"><span>॥ श्री कृष्णाय नमः ॥</span><span>01 / YOUR COMPANION</span></div>
          <div className="portrait-art"><img src="https://png.pngtree.com/png-clipart/20240330/original/pngtree-lord-krishna-png-image_14718087.png" alt="Lord Krishna" /></div>
          <div className="portrait-caption"><span className="caption-flower">✳</span><span>A little wisdom. A little warmth.</span></div>
        </div>
      </section>

      <section className="chat-section wrap" id="chat">
        <div className="chat-intro"><div><span className="eyebrow">YOUR CONVERSATION</span><h2>What’s on your mind?</h2></div><span className="chat-online"><i/> Ready to chat</span></div>
        <div className="assistant-card editorial-chat">
          <div className="chat-heading"><div className="chat-avatar-large"><Sparkles size={17}/></div><div><strong>Krishna</strong><span>Your friendly assistant</span></div><span className="chat-time">{now.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}</span></div>
          <div className="chat-panel" aria-live="polite">
            {messages.map((message, index) => <div className={`chat-row ${message.role}`} key={index}><span className="chat-avatar">{message.role === "assistant" ? <Sparkles size={13}/> : "YOU"}</span><div className="chat-bubble">{message.text}</div></div>)}
            <div ref={chatEndRef}/>
          </div>
          <div className="assistant-status"><span className={`status-pulse ${listening ? "active" : ""}`}/><span>{listening ? "Listening… boliye" : status}</span></div>
          <form className="command-form" onSubmit={(event) => { event.preventDefault(); sendMessage(input); }}>
            <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Write a message…" aria-label="Message Krishna"/>
            <button type="submit" disabled={!input.trim()} aria-label="Send message"><Send size={17}/><span>Send</span></button>
          </form>
          <div className="chat-tools"><button className={`voice-link ${listening ? "is-listening" : ""}`} onClick={startListening}>{listening ? <MicOff size={15}/> : <Mic size={15}/>} {listening ? "Stop voice input" : "Speak instead"}</button><span className="bot-disclaimer">Basic chatbot · Not connected to live AI</span></div>
          {!supported && <p className="browser-note">Voice input works best in Chrome or Edge. You can always type a message.</p>}
        </div>
        <div className="quick-prompts"><span>NOT SURE WHERE TO START?</span>{suggestions.map((item) => <button key={item} onClick={() => sendMessage(item)}>{item}<ArrowUpRight size={13}/></button>)}</div>
      </section>

      <footer className="footer wrap"><div className="footer-left"><span className="footer-logo"><Sparkles size={14}/></span><span>Made with care. Take it one question at a time.</span></div><div className="footer-right"><span><Clock3 size={14}/>{now.toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"})}</span><span><CalendarDays size={14}/>{now.toLocaleDateString([], {day:"2-digit", month:"short", year:"numeric"})}</span></div></footer>
    </main>
  );
}
}
