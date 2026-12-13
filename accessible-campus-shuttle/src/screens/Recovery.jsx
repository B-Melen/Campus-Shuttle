import { useEffect, useRef, useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { ScreenTitle, Button, Hero, Steps, Tag } from '../components.jsx';
import { REPLACEMENT, STAFFED_VAN, AGENT, NEW_PICKUP_POINTS, RIDE_LINE, DAVID_TRIP } from '../data/mockData.js';

// UC-3: interrupts trip status when the ramp self-check fails.
export function RampAlert() {
  const { trip, setTrip, variants, go } = useApp();
  const s = trip.window.shuttle;
  const sendReplacement = () => {
    setTrip({ ...trip, vehicle: { ...REPLACEMENT }, trackStep: 0 });
    go('track');
  };
  return (
    <>
      <ScreenTitle>Ramp problem on {s}</ScreenTitle>
      <Hero kind="bad" role="alert" title="This shuttle can't board you.">
        <p>You don't need to go to the curb yet. Your wheelchair space is still held while you choose.</p>
      </Hero>
      {variants.offline && (
        <p className="note-box" role="note"><strong>Your phone has no signal.</strong> The blue help point at {trip.window.where} and the shuttle's outside display are showing and speaking this same alert, with the next accessible arrival. Press the help point to talk to a person.</p>
      )}
      <h2 className="sub">Choose what happens next</h2>
      {variants.noReplacement ? (
        <>
          <Button disabled aria-describedby="no-repl">Send another accessible shuttle</Button>
          <p id="no-repl" className="muted">Not available: no accessible shuttle can reach you within 15 minutes.</p>
          <Button onClick={() => go('agent', { reason: 'noReplacement' })}>Talk to a person now (recommended)</Button>
        </>
      ) : (
        <>
          <Button onClick={sendReplacement}>Send another accessible shuttle · arrives {REPLACEMENT.arrives}</Button>
          <Button variant="secondary" onClick={() => go('agent', { reason: 'ramp' })}>Talk to a person</Button>
        </>
      )}
      <Button variant="secondary" onClick={() => go('repick')}>Choose a different pickup point</Button>
      <p className="muted">We've already reported the fault to maintenance and the support team. You don't need to.</p>
    </>
  );
}

export function Repick() {
  const { trip, setTrip, go, back } = useApp();
  const pick = (p) => {
    setTrip({ ...trip, status: 'recovering', vehicle: { shuttle: 'S-07', arrives: p.pickup, arriveClass: p.id === 'p1' ? '2:24' : '2:27', where: p.name }, trackStep: 0 });
    go('track');
  };
  return (
    <>
      <ScreenTitle>Choose a new pickup point</ScreenTitle>
      <p className="muted">Step-free points near you. Your wheelchair space stays held.</p>
      <div className="options">
        {NEW_PICKUP_POINTS.map((p) => (
          <button key={p.id} type="button" className="opt" onClick={() => pick(p)}>
            <span className="opt-time">{p.name}</span>
            <span className="muted">{p.walk} · pickup {p.pickup}</span>
            <span className="tags"><Tag kind={p.tag[0]}>{p.tag[1]}</Tag></span>
          </button>
        ))}
      </div>
      <Button variant="secondary" onClick={back}>{trip?.status === 'recovering' ? 'Back to recovery options' : 'Keep my current pickup point'}</Button>
    </>
  );
}

const REASONS = {
  ramp: 'the ramp self-check failed on S-12 before pickup.',
  noReplacement: 'the ramp self-check failed on S-12 and no accessible shuttle can reach you within 15 minutes.',
  curb: 'the ramp is deployed, but you still can\'t board at the curb.',
  booking: 'no suitable shuttle was found at 5:00 pm.',
  help: 'you asked for help from the Help tab.',
  stop: 'you asked for help at the stop.',
};

// FR-5: help request with visible status, two channels (call and text chat).
export function Agent() {
  const { rider, needs, trip, params, setTrip, go, cue, runSteps } = useApp();
  const reason = params?.reason || 'help';
  const tripRelated = ['ramp', 'noReplacement', 'curb'].includes(reason);
  const [step, setStep] = useState(0);
  const [channel, setChannel] = useState(null);
  const [callSecs, setCallSecs] = useState(0);
  const [msgs, setMsgs] = useState([]);
  const [draft, setDraft] = useState('');
  const logRef = useRef(null);

  useEffect(() => runSteps([{ after: 1800, s: 1 }, ...(tripRelated ? [{ after: 3000, s: 2 }] : [])], ({ s }) => {
    setStep(s);
    if (s === 1) cue({ pattern: [150], vib: 'one short pulse', said: `${AGENT.name} from ${AGENT.team} is connected.` });
    if (s === 2) cue({ pattern: [500, 150, 150, 150, 500], vib: 'long, short, long', said: `A staffed accessible van is coming. Arrives ${STAFFED_VAN.arrives}.` });
  }), []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (channel !== 'call') return undefined;
    const t = setInterval(() => setCallSecs((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, [channel]);
  useEffect(() => { logRef.current?.scrollTo?.(0, 1e6); }, [msgs]);

  const openChat = () => {
    setChannel('chat');
    if (msgs.length === 0) setMsgs([{ from: 'agent', text: `Hi ${rider.name}, it's ${AGENT.name}. I can see your trip. ${tripRelated ? 'I\'m arranging a vehicle that can board you.' : 'How can I help?'}` }]);
  };
  const send = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setMsgs((m) => [...m, { from: 'me', text }]);
    setDraft('');
    setTimeout(() => setMsgs((m) => [...m, { from: 'agent', text: tripRelated ? `Got it. The van driver knows you need the ramp and securement. It arrives ${STAFFED_VAN.arrives}.` : 'Thanks, I\'m on it. I\'ll update you here.' }]), 1400);
  };

  const needList = ['ramp', 'space', 'audio'].filter((k) => needs[k]).map((k) => ({ ramp: 'ramp', space: 'wheelchair space', audio: 'audio guidance' }[k])).join(' and ');
  const mm = String(Math.floor(callSecs / 60)).padStart(2, '0') + ':' + String(callSecs % 60).padStart(2, '0');

  return (
    <>
      <ScreenTitle>Talk to a person</ScreenTitle>
      <Steps label="Help request status" current={step} items={[
        'Request sent',
        step >= 1 ? `${AGENT.name} from ${AGENT.team} connected` : 'Connecting to an agent',
        tripRelated ? (step >= 2 ? 'Help on the way' : 'Arranging a vehicle') : 'Agent is helping you',
      ]} />
      {step >= 1 && (
        <Hero kind="info">
          <p><strong>{AGENT.name} already sees:</strong> {rider.id === 'david' ? `your pickup at ${DAVID_TRIP.stop}` : 'your pickup at Parkside Hall'}{needList ? `, ${needList} needed` : ''}{rider.id === 'maya' ? ', class at 2:30' : ''}. Why you asked: {REASONS[reason]}</p>
        </Hero>
      )}
      {tripRelated && step >= 2 && (
        <Hero kind="ok" title={`Staffed accessible van ${STAFFED_VAN.vehicle} is coming`}>
          <p>Arrives {STAFFED_VAN.arrives} at {STAFFED_VAN.where}. Arrive Science Complex {STAFFED_VAN.arriveClass}. A staff member will deploy the ramp and help with securement.</p>
          <Button onClick={() => { setTrip({ ...trip, status: 'onboard', vehicle: { ...STAFFED_VAN, shuttle: STAFFED_VAN.vehicle } }); go('onboard', null, true); }}>I'm on board</Button>
        </Hero>
      )}
      <h2 className="sub">Contact {step >= 1 ? AGENT.name : 'support'}</h2>
      <div className="row">
        <Button variant={channel === 'call' ? 'primary' : 'secondary'} aria-pressed={channel === 'call'} onClick={() => { setChannel(channel === 'call' ? null : 'call'); setCallSecs(0); }}>{channel === 'call' ? 'End call' : 'Call'}</Button>
        <Button variant={channel === 'chat' ? 'primary' : 'secondary'} aria-pressed={channel === 'chat'} onClick={() => (channel === 'chat' ? setChannel(null) : openChat())}>Text chat</Button>
      </div>
      {channel === 'call' && <p className="note-box" role="status">Call connected with {AGENT.name} (simulated, no audio) · {mm}</p>}
      {channel === 'chat' && (
        <div className="chat">
          <ul className="chat-log" ref={logRef} aria-live="polite" aria-label="Messages">
            {msgs.map((m, i) => <li key={i} className={`msg msg-${m.from}`}><span className="sr-only">{m.from === 'me' ? 'You:' : `${AGENT.name}:`}</span>{m.text}</li>)}
          </ul>
          <form onSubmit={send} className="chat-form">
            <label htmlFor="chat-input" className="sr-only">Message</label>
            <input id="chat-input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Type a message" autoComplete="off" />
            <Button variant="primary" type="submit">Send</Button>
          </form>
        </div>
      )}
      <p className="fallback">Ride line, 24 hours: <strong>{RIDE_LINE}</strong></p>
    </>
  );
}
