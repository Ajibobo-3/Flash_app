"use client";

import { useEffect, useRef, useState } from "react";
import {
  CHAINS, CONTACTS, HYPE_USD, KIND_LABEL, METHODS, Method, SourceChain, cashOutFee, fmt, makeLink, readRecipient, usd,
} from "@/lib/flash";

type Mode = "send" | "request" | "bridge" | "cashout";
type Receipt = { to: string; kind: string; amt: number; secs: number; note: string };

const MODES: [Mode, string][] = [["send", "Send"], ["request", "Request"], ["bridge", "Bridge in"], ["cashout", "Cash out"]];

function useStopwatch() {
  const [ms, setMs] = useState(0);
  const raf = useRef<number | null>(null);
  const run = (duration: number, done: (secs: number) => void) => {
    const start = performance.now();
    const tick = (t: number) => {
      const e = t - start;
      setMs(Math.min(e, duration));
      if (e < duration) raf.current = requestAnimationFrame(tick);
      else done(duration / 1000);
    };
    raf.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current); }, []);
  return { ms, run };
}

const Bolt = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2 4 14h7l-1.5 8L20 10h-7z" fill="currentColor" /></svg>
);

export default function FlashConsole() {
  const [mode, setMode] = useState<Mode>("send");
  const [balance, setBalance] = useState(48.2);

  // Send
  const [amt, setAmt] = useState("25");
  const [to, setTo] = useState("");
  const [note, setNote] = useState("");
  const [sendStage, setSendStage] = useState<"idle" | "sending" | "done">("idle");
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [sendErr, setSendErr] = useState("");
  const sw = useStopwatch();

  // Request
  const [reqAmt, setReqAmt] = useState("10");
  const [reqNote, setReqNote] = useState("dinner");
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);

  // Bridge
  const [chain, setChain] = useState<SourceChain>("Base");
  const [bridgeUsd, setBridgeUsd] = useState("150");
  const [bridgeStep, setBridgeStep] = useState(-1);

  // Cash out
  const [outAmt, setOutAmt] = useState("10");
  const [method, setMethod] = useState<Method>("Bank account");
  const [instant, setInstant] = useState(true);
  const [holder, setHolder] = useState(false);
  const [outDone, setOutDone] = useState(false);

  const n = (s: string) => Math.max(0, Number(s.replace(/[^0-9.]/g, "")) || 0);
  const rec = readRecipient(to);
  const amount = n(amt);

  const send = () => {
    if (!rec) return setSendErr("Enter a FLASH name like @ada, a flash.to link or a 0x wallet address.");
    if (amount <= 0) return setSendErr("Enter an amount above zero.");
    if (amount > balance) return setSendErr(`You have ${fmt(balance)} HYPE. Bridge in more or send less.`);
    setSendErr("");
    setSendStage("sending");
    const dur = 700 + Math.random() * 600;
    sw.run(dur, (secs) => {
      setBalance((b) => b - amount);
      setReceipt({ to: rec.label, kind: KIND_LABEL[rec.kind], amt: amount, secs, note: note.trim() });
      setSendStage("done");
    });
  };

  const resetSend = () => { setSendStage("idle"); setReceipt(null); setTo(""); setNote(""); };

  const bridge = () => {
    if (n(bridgeUsd) <= 0) return;
    setBridgeStep(0);
    [700, 1500, 2300].forEach((t, i) => setTimeout(() => setBridgeStep(i + 1), t));
    setTimeout(() => setBalance((b) => b + n(bridgeUsd) / HYPE_USD), 2300);
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText("https://" + link); } catch { /* clipboard blocked; link is still visible */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const outUsd = n(outAmt) * HYPE_USD;
  const fee = cashOutFee(outUsd, instant, holder);

  return (
    <div className="console" id="app">
      <div className="consoletop">
        <div className="modes" role="tablist" aria-label="What do you want to do?">
          {MODES.map(([k, l]) => (
            <button key={k} role="tab" aria-selected={mode === k} onClick={() => setMode(k)}>{l}</button>
          ))}
        </div>
        <div className="balance"><span>Balance</span> <b>{fmt(balance)} HYPE</b> <span className="faint">≈ {usd(balance * HYPE_USD)}</span></div>
      </div>

      {mode === "send" && (
        <div className="pane">
          {sendStage !== "done" ? (
            <>
              <div className="sentence">
                <span>Send</span>
                <label className="sr" htmlFor="amt">Amount in HYPE</label>
                <input id="amt" className="inline num" inputMode="decimal" value={amt} onChange={(e) => setAmt(e.target.value)} style={{ width: `${Math.max(2, amt.length + 1)}ch` }} />
                <span>HYPE to</span>
                <label className="sr" htmlFor="to">Recipient</label>
                <input id="to" className="inline who" placeholder="@name" value={to} onChange={(e) => { setTo(e.target.value); setSendErr(""); }} autoComplete="off" spellCheck={false} style={{ width: `${Math.max(6, to.length + 1)}ch` }} />
              </div>
              <div className="meta">
                <span className="faint">≈ {usd(amount * HYPE_USD)}</span>
                {to && <span className={rec ? "kind ok" : "kind"}>{rec ? KIND_LABEL[rec.kind] : "Not recognised yet"}</span>}
              </div>
              <div className="contacts" aria-label="Recent">
                {CONTACTS.map((c) => (
                  <button key={c.handle} onClick={() => { setTo(c.handle); setSendErr(""); }} aria-pressed={to === c.handle}>
                    <span className="av" style={{ background: c.tint }}>{c.name[0]}</span>{c.handle}
                  </button>
                ))}
              </div>
              <label className="sr" htmlFor="note">Note</label>
              <input id="note" className="note" placeholder="Add a note (optional)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={60} />
              {sendErr && <p className="err" role="alert">{sendErr}</p>}
              <div className="actions">
                <button className="go" onClick={send} disabled={sendStage === "sending"}>
                  <Bolt />{sendStage === "sending" ? `Sending… ${(sw.ms / 1000).toFixed(2)}s` : `Send ${amount ? fmt(amount, amount % 1 ? 2 : 0) : ""} HYPE`}
                </button>
                <span className="faint small">No gas to think about. Arrives in about a second.</span>
              </div>
            </>
          ) : receipt && (
            <div className="receipt" role="status">
              <div className="stamp"><Bolt size={22} /> {receipt.secs.toFixed(2)}s</div>
              <p className="big">{fmt(receipt.amt, receipt.amt % 1 ? 2 : 0)} HYPE <em>sent to</em> {receipt.to}</p>
              <dl>
                <div><dt>Sent to</dt><dd>{receipt.kind}</dd></div>
                <div><dt>Worth</dt><dd>{usd(receipt.amt * HYPE_USD)}</dd></div>
                <div><dt>Fee</dt><dd>$0.00</dd></div>
                {receipt.note && <div><dt>Note</dt><dd>{receipt.note}</dd></div>}
              </dl>
              <div className="actions">
                <button className="go" onClick={resetSend}><Bolt />Send another</button>
                <button className="plain" onClick={() => setMode("cashout")}>Cash out instead</button>
              </div>
            </div>
          )}
        </div>
      )}

      {mode === "request" && (
        <div className="pane">
          <div className="sentence">
            <span>Get paid</span>
            <label className="sr" htmlFor="ramt">Amount in HYPE</label>
            <input id="ramt" className="inline num" inputMode="decimal" value={reqAmt} onChange={(e) => { setReqAmt(e.target.value); setLink(""); }} style={{ width: `${Math.max(2, reqAmt.length + 1)}ch` }} />
            <span>HYPE for</span>
            <label className="sr" htmlFor="rnote">What it&apos;s for</label>
            <input id="rnote" className="inline who" placeholder="something" value={reqNote} style={{ width: `${Math.max(6, reqNote.length + 1)}ch` }} onChange={(e) => { setReqNote(e.target.value); setLink(""); }} maxLength={30} />
          </div>
          <p className="faint">Share a link. Anyone can pay it, even if they&apos;ve never used FLASH. They can pay from any chain.</p>
          {link ? (
            <div className="linkbox">
              <span className="url">{link}</span>
              <button className="plain dark" onClick={copy}>{copied ? "Copied" : "Copy link"}</button>
            </div>
          ) : (
            <div className="actions">
              <button className="go" onClick={() => n(reqAmt) > 0 && setLink(makeLink(n(reqAmt), reqNote))} disabled={n(reqAmt) <= 0}><Bolt />Create payment link</button>
            </div>
          )}
        </div>
      )}

      {mode === "bridge" && (
        <div className="pane">
          <div className="sentence">
            <span>Bring</span>
            <label className="sr" htmlFor="busd">Amount in USDC</label>
            <input id="busd" className="inline num" inputMode="decimal" value={bridgeUsd} onChange={(e) => { setBridgeUsd(e.target.value); setBridgeStep(-1); }} style={{ width: `${Math.max(2, bridgeUsd.length + 1)}ch` }} />
            <span>USDC from</span>
            <span className="inline who static">{chain}</span>
          </div>
          <div className="contacts">
            {CHAINS.map((c) => (
              <button key={c} aria-pressed={chain === c} onClick={() => { setChain(c); setBridgeStep(-1); }}>{c}</button>
            ))}
          </div>
          <p className="faint">Lands as ≈ {fmt(n(bridgeUsd) / HYPE_USD)} HYPE. One step, no second app.</p>
          {bridgeStep < 0 ? (
            <div className="actions"><button className="go" onClick={bridge} disabled={n(bridgeUsd) <= 0}><Bolt />Bridge in</button></div>
          ) : (
            <ol className="steps" aria-live="polite">
              {[`Seen on ${chain}`, "Swapped to HYPE", "In your FLASH balance"].map((s, i) => (
                <li key={s} className={bridgeStep > i ? "on" : bridgeStep === i ? "now" : ""}>{s}</li>
              ))}
              {bridgeStep >= 3 && <li className="done">Done in 2.3s. <button className="linkish" onClick={() => setMode("send")}>Send it now</button></li>}
            </ol>
          )}
        </div>
      )}

      {mode === "cashout" && (
        <div className="pane">
          {!outDone ? (
            <>
              <div className="sentence">
                <span>Cash out</span>
                <label className="sr" htmlFor="oamt">Amount in HYPE</label>
                <input id="oamt" className="inline num" inputMode="decimal" value={outAmt} onChange={(e) => setOutAmt(e.target.value)} style={{ width: `${Math.max(2, outAmt.length + 1)}ch` }} />
                <span>HYPE to my</span>
                <span className="inline who static">{method.toLowerCase()}</span>
              </div>
              <div className="contacts">
                {METHODS.map((m) => <button key={m} aria-pressed={method === m} onClick={() => setMethod(m)}>{m}</button>)}
              </div>
              <div className="speed" role="radiogroup" aria-label="Speed">
                <button role="radio" aria-checked={instant} onClick={() => setInstant(true)}>
                  <b><Bolt size={14} /> Now</b><span>Seconds · {holder ? "free with $FLASH" : "1% fee"}</span>
                </button>
                <button role="radio" aria-checked={!instant} onClick={() => setInstant(false)}>
                  <b>Standard</b><span>Next day · free</span>
                </button>
              </div>
              <label className="check">
                <input type="checkbox" checked={holder} onChange={(e) => setHolder(e.target.checked)} /> I hold $FLASH (instant cash-outs are free)
              </label>
              <div className="sum">
                <span>You get</span><b>{usd(outUsd - fee)}</b>
                <span className="faint small">{fee ? `after ${usd(fee)} fee` : "no fee"} · {instant ? "arrives in seconds" : "arrives tomorrow"}</span>
              </div>
              {n(outAmt) > balance && <p className="err" role="alert">You have {fmt(balance)} HYPE.</p>}
              <div className="actions">
                <button className="go" disabled={n(outAmt) <= 0 || n(outAmt) > balance} onClick={() => { setBalance((b) => b - n(outAmt)); setOutDone(true); }}>
                  <Bolt />{instant ? "Cash out now" : "Cash out tomorrow"}
                </button>
              </div>
            </>
          ) : (
            <div className="receipt" role="status">
              <div className="stamp"><Bolt size={22} /> {instant ? "On its way" : "Scheduled"}</div>
              <p className="big">{usd(outUsd - fee)} <em>to your</em> {method.toLowerCase()}</p>
              <p className="faint" style={{ margin: 0 }}>{instant ? "It should land in seconds. We'll ping you when it does." : "It'll land tomorrow. Switch to Now next time to skip the wait."}</p>
              <div className="actions"><button className="go" onClick={() => setOutDone(false)}><Bolt />Done</button></div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
