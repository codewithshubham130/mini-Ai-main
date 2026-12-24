import { useEffect, useRef, useState } from "react";
import { ArrowUp, Sparkles } from "lucide-react";

const particles = Array.from({ length: 34 }, (_, i) => ({
  left: 8 + ((i * 37) % 84),
  top: 8 + ((i * 53) % 84),
  delay: (i % 9) * -0.7,
  duration: 5 + (i % 6),
  size: 2 + (i % 3),
}));

export default function App() {
  const [started, setStarted] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const inputRef = useRef(null);

  useEffect(() => {
    if (started) inputRef.current?.focus();
  }, [started]);

  function begin() {
    if (!started) setStarted(true);
  }

  function sendMessage(event) {
    event.preventDefault();
    const text = input.trim();
    if (!text) return;
    setMessages((items) => [...items, { role: "you", text }]);
    setInput("");
    window.setTimeout(() => {
      setMessages((items) => [...items, {
        role: "krishna",
        text: "Namaste! 🙏 Main Krishna hoon. Aapki baat samajh gaya. Abhi main basic assistant hoon — aap mujhse baat kar sakte hain."
      }]);
    }, 500);
  }

  return (
    <main className={`minimal-home ${started ? "is-started" : ""}`}>
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="particle-field" aria-hidden="true">
        {particles.map((p, i) => <i key={i} style={{
          left: p.left + "%", top: p.top + "%", width: p.size, height: p.size,
          animationDelay: p.delay + "s", animationDuration: p.duration + "s"
        }} />)}
        <div className="particle-orbit orbit-a" />
        <div className="particle-orbit orbit-b" />
        <div className="particle-core"><Sparkles size={27} strokeWidth={1.25} /></div>
      </div>

      <section className="welcome-content">
        <div className="welcome-brand"><span className="brand-star">✳</span> KRISHNA</div>
        {!started ? (
          <>
            <h1>Your space.<br /><span>Your thoughts.</span></h1>
            <p className="welcome-copy">A little curiosity can take you anywhere.</p>
          </>
        ) : (
          <div className="greeting-block">
            <span className="greeting-kicker">A MOMENT FOR YOU</span>
            <h1>Namaste! <span>🙏</span></h1>
            <p className="welcome-copy">Main Krishna hoon. Aaj aap kis baare mein baat karna chahenge?</p>
          </div>
        )}

        <form className="minimal-prompt" onSubmit={sendMessage}>
          <input
            ref={inputRef}
            value={input}
            onFocus={begin}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask anything, or just say hello..."
            aria-label="Message Krishna"
          />
          <button type="submit" aria-label="Send message" disabled={!input.trim()}><ArrowUp size={18} /></button>
        </form>
        <div className="prompt-caption"><span className="status-dot" /> {started ? "I’m here. Take your time." : "CLICK TO BEGIN · NO DISTRACTIONS"}</div>

        {messages.length > 0 && (
          <div className="minimal-chat" aria-live="polite">
            {messages.map((message, index) => (
              <div className={`chat-line ${message.role}`} key={index}>
                <span>{message.role === "you" ? "YOU" : "KRISHNA"}</span>
                <p>{message.text}</p>
              </div>
            ))}
          </div>
        )}
      </section>
      <footer className="minimal-footer"><span>MADE FOR THE MOMENTS OF CURIOSITY</span><span>✦</span><span>KRISHNA AI · 01</span></footer>
    </main>
  );
}
