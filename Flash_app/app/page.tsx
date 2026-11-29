import FlashConsole from "./FlashConsole";
import { TICKER } from "@/lib/flash";

const uses = [
  { n: "1", t: "Pay someone back", d: "Type @ada, type 12, done. No addresses to copy, no networks to pick, no gas to top up." },
  { n: "2", t: "Get paid by link", d: "Make a flash.to link for rent, dinner or an invoice. Anyone can pay it from any chain, even without an account." },
  { n: "3", t: "Bring money in from anywhere", d: "USDC on Ethereum, Arbitrum, Base or Solana lands as HYPE in your balance. One step, one screen." },
  { n: "4", t: "Cash out when you need it", d: "Tap Cash out now and it heads to your bank, card or mobile money in seconds. Or choose next day and pay nothing." },
];

const qa = [
  ["Is it really seconds?", "Sends between FLASH users settle in about a second. Bridging in takes a few seconds. Instant cash-out timing depends on your bank or provider."],
  ["What's a FLASH name?", "A short @name that points to your wallet, so people can pay you without copying a long address."],
  ["Do people need FLASH to pay my link?", "No. A payment link opens in any browser and lets them pay from the wallet and chain they already use."],
  ["What does it cost?", "Sending is free. Instant cash-out is 1%, or free if you hold $FLASH. Next-day cash-out is always free."],
  ["What is $FLASH for?", "Free instant cash-outs, higher daily limits and a cut of the network's fees for holders."],
];

const Mark = ({ size = 30 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="16" fill="#121212" />
    <path d="M18 5 8 18h7l-2 9 11-14h-7z" fill="#FFD400" />
  </svg>
);

export default function Page() {
  const items = [...TICKER, ...TICKER];
  return (
    <>
      <header className="top">
        <a href="#" className="brand" aria-label="FLASH home"><Mark /> <span>flash</span></a>
        <nav aria-label="Main">
          <a href="#uses">Uses</a>
          <a href="#speed">Speed</a>
          <a href="#token">$FLASH</a>
          <a href="#qa">Q&amp;A</a>
        </nav>
        <a href="#app" className="topcta">Open FLASH</a>
      </header>

      <main>
        <section className="hero">
          <p className="kicker"><span className="stampsm">Preview</span> Payments on Hyperliquid</p>
          <h1>HYPE to anyone, <em>in seconds.</em></h1>
          <p className="lede">Send to a name or a payment link. Bridge in from any chain. And when you need cash, tap <b>Cash out now</b> instead of waiting a day.</p>
          <FlashConsole />
          <p className="fine">Preview with sample balances. Nothing here moves real money.</p>
        </section>

        <div className="ticker" aria-label="Recent sends (sample)">
          <div className="track">
            {items.map(([from, to, amt, secs], i) => (
              <span key={i} className="tk"><b>{from}</b> → <b>{to}</b> · {amt} HYPE · <i>{secs}s</i></span>
            ))}
          </div>
        </div>

        <section id="uses" className="block">
          <h2>Money that moves <em>like a message.</em></h2>
          <ol className="uses">
            {uses.map((u) => (
              <li key={u.n}>
                <span className="n">{u.n}</span>
                <div><h3>{u.t}</h3><p>{u.d}</p></div>
              </li>
            ))}
          </ol>
        </section>

        <section id="speed" className="block race">
          <h2>The wait is the problem. <em>So we removed it.</em></h2>
          <div className="lanes" aria-hidden="true">
            <div className="lane">
              <span className="who">FLASH · Cash out now</span>
              <div className="bar"><div className="fill fast" /></div>
              <span className="t">seconds</span>
            </div>
            <div className="lane">
              <span className="who">The usual way</span>
              <div className="bar"><div className="fill slow" /></div>
              <span className="t">a day</span>
            </div>
          </div>
          <p className="side">Same money, same destination. One of them is already in your account while the other is still &ldquo;processing&rdquo;.</p>
        </section>

        <section id="token" className="block token">
          <p className="tokenline">Hold <b>$FLASH</b>. Cash out instantly for free, send more every day, and share in the network&apos;s fees.</p>
        </section>

        <section id="qa" className="block">
          <h2>Fair questions.</h2>
          <div className="qa">
            {qa.map(([q, a]) => (
              <div key={q}><h3>{q}</h3><p>{a}</p></div>
            ))}
          </div>
        </section>
      </main>

      <footer className="foot">
        <a href="#app" className="footcta">Send your first HYPE <span aria-hidden="true">→</span></a>
        <div className="footrow">
          <span className="brand"><Mark size={24} /> <span>flash</span></span>
          <span className="faint small">Crypto values move. Cash-out speed depends on your bank or provider. © {new Date().getFullYear()} FLASH</span>
        </div>
      </footer>
    </>
  );
}
