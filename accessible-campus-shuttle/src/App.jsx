import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppContext } from './AppContext.jsx';
import { Dialog } from './components.jsx';
import { RIDERS, PICKUP_WINDOWS } from './data/mockData.js';
import { runSequence, setSpeed, vibrate, speak } from './sim/simulator.js';
import { Home, Plan, PickupTimes, Waitlist, Review, Booked, Track, OnBoard } from './screens/Booking.jsx';
import { RampAlert, Repick, Agent } from './screens/Recovery.jsx';
import { Walk, AtStop } from './screens/David.jsx';
import { Needs, Help, Report, Trips } from './screens/Account.jsx';
import ReviewerPanel from './ReviewerPanel.jsx';

const SCREENS = {
  home: { C: Home, tab: 'home', name: 'Home' },
  plan: { C: Plan, tab: 'home', name: 'Plan trip' },
  times: { C: PickupTimes, tab: 'home', name: 'Pickup times' },
  waitlist: { C: Waitlist, tab: 'home', name: 'Waitlist' },
  review: { C: Review, tab: 'home', name: 'Review and pay' },
  booked: { C: Booked, tab: 'home', name: 'Booked' },
  track: { C: Track, tab: 'home', name: 'Trip status' },
  alert: { C: RampAlert, tab: 'home', name: 'Ramp alert', recovery: true },
  repick: { C: Repick, tab: 'home', name: 'New pickup point' },
  agent: { C: Agent, tab: 'help', name: 'Talk to a person' },
  onboard: { C: OnBoard, tab: 'home', name: 'On board' },
  walk: { C: Walk, tab: 'home', name: 'Walking directions' },
  stop: { C: AtStop, tab: 'home', name: 'At the stop' },
  needs: { C: Needs, tab: 'needs', name: 'My needs' },
  help: { C: Help, tab: 'help', name: 'Help' },
  report: { C: Report, tab: 'help', name: 'Report a problem' },
  trips: { C: Trips, tab: 'trips', name: 'Trips' },
};
const TABS = [['home', 'Ride'], ['trips', 'Trips'], ['needs', 'My needs'], ['help', 'Help']];

const freshNeeds = () => ({ maya: { ...RIDERS.maya.needs }, david: { ...RIDERS.david.needs } });

export default function App() {
  const [riderId, setRiderId] = useState('maya');
  const [needsBy, setNeedsBy] = useState(freshNeeds);
  const [nav, setNav] = useState({ screen: 'home', params: null, hist: [], key: 0 });
  const [plan, setPlan] = useState({ when: 'now' });
  const [search, setSearch] = useState({ loading: false, result: null, selected: null, when: null });
  const [trip, setTrip] = useState(null);
  const [variants, setVariants] = useState({ noReplacement: false, offline: false, wrongShuttleFirst: true });
  const [settings, setSettings] = useState({ sound: false, fast: false, autoWalk: true });
  const [cueMsg, setCueMsg] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [scenario, setScenario] = useState('uc1');
  const scenarioTimers = useRef(() => {});
  const cueTimer = useRef(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => { setSpeed(settings.fast ? 0.3 : 1); }, [settings.fast]);

  const go = useCallback((screen, params = null, reset = false) => {
    setNav((n) => ({ screen, params, hist: reset ? [] : [...n.hist, { screen: n.screen, params: n.params }], key: n.key + 1 }));
  }, []);
  const back = useCallback(() => {
    setNav((n) => {
      if (!n.hist.length) return n;
      const prev = n.hist[n.hist.length - 1];
      return { screen: prev.screen, params: prev.params, hist: n.hist.slice(0, -1), key: n.key + 1 };
    });
  }, []);

  // Multi-channel cue: real vibration where supported, optional speech,
  // and an on-screen banner that never covers the screen's actions.
  const cue = useCallback(({ pattern, vib, said, alert }) => {
    if (pattern) vibrate(pattern);
    if (said && settingsRef.current.sound) speak(said);
    setCueMsg({ vib, said, alert, id: Date.now() });
    clearTimeout(cueTimer.current);
    cueTimer.current = setTimeout(() => setCueMsg(null), 7000);
  }, []);
  const runSteps = useCallback((seq, cb) => runSequence(seq, cb), []);
  const confirm = useCallback((opts) => setDialog(opts), []);

  const resetAll = (rid) => {
    scenarioTimers.current();
    setRiderId(rid);
    setPlan({ when: 'now' });
    setSearch({ loading: false, result: null, selected: null, when: null });
    setTrip(null);
    setCueMsg(null);
    setDialog(null);
    try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
  };

  const start = (id) => {
    setScenario(id);
    if (id === 'uc1') { resetAll('maya'); setNav({ screen: 'home', params: null, hist: [], key: nav.key + 1 }); }
    if (id === 'uc3') {
      resetAll('maya');
      const w = PICKUP_WINDOWS.now[0];
      setTrip({ status: 'booked', window: w, bookingId: 'CS-12-4417', armFailure: true });
      setNav({ screen: 'track', params: null, hist: [{ screen: 'home', params: null }], key: nav.key + 1 });
    }
    if (id === 'uc2') {
      resetAll('david');
      setTrip({ status: 'waiting' });
      setNav({ screen: 'home', params: null, hist: [], key: nav.key + 1 });
      scenarioTimers.current = runSequence([{ after: 2500 }], () => {
        setTrip({ status: 'leave' });
        cue({ pattern: [150, 100, 150], vib: 'two short pulses', said: 'Time to leave for Library North pickup, 4 minute walk.' });
      });
    }
  };
  const resetNeeds = () => setNeedsBy(freshNeeds());

  const rider = RIDERS[riderId];
  const needs = needsBy[riderId];
  const setNeeds = (n) => setNeedsBy((all) => ({ ...all, [riderId]: n }));
  const def = SCREENS[nav.screen];
  const Screen = def.C;

  const inRecovery = trip?.status === 'recovering' && (['alert', 'track', 'repick'].includes(nav.screen) || (nav.screen === 'agent' && ['ramp', 'noReplacement', 'curb'].includes(nav.params?.reason)));
  const isTop = ['home', 'needs', 'help', 'trips'].includes(nav.screen) || ['booked', 'onboard'].includes(nav.screen);

  const ctx = useMemo(() => ({
    rider, needs, setNeeds, plan, setPlan, search, setSearch, trip, setTrip, variants, settings,
    go, back, cue, runSteps, confirm, params: nav.params, screenKey: nav.key,
  }), [rider, needs, plan, search, trip, variants, settings, go, back, cue, runSteps, confirm, nav.params, nav.key]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AppContext.Provider value={ctx}>
      <div className="layout">
        <ReviewerPanel scenario={scenario} start={start} variants={variants} setVariants={setVariants}
          settings={settings} setSettings={setSettings} screenName={def.name} rider={rider} resetNeeds={resetNeeds} />
        <div className="phone" aria-label="Campus Shuttle app">
          <div className="screen">
            <div className="statusbar" aria-hidden="true"><span>{rider.now}</span><span>{variants.offline && nav.screen === 'alert' ? 'No signal' : '5G'} · 86%</span></div>
            <header className="appbar">
              {inRecovery ? (
                <span className="recovery-label">Ride recovery · your space is held</span>
              ) : isTop || nav.hist.length === 0 ? (
                <span className="appname">Campus Shuttle</span>
              ) : (
                <button type="button" className="back" onClick={back}>
                  <span aria-hidden="true">‹ </span>Back<span className="sr-only"> to {SCREENS[nav.hist[nav.hist.length - 1].screen].name}</span>
                </button>
              )}
              <button type="button" className="helpbtn" aria-current={def.tab === 'help' ? 'page' : undefined} onClick={() => go('help')}>Help</button>
            </header>
            <div className="cuebar" role="status" aria-live="polite">
              {cueMsg && (
                <div className={`cue${cueMsg.alert ? ' cue-alert' : ''}`} key={cueMsg.id}>
                  {cueMsg.vib && <span className="cue-vib"><span aria-hidden="true">≋ </span>Vibrates: {cueMsg.vib}</span>}
                  {cueMsg.said && <span className="cue-said"><span aria-hidden="true">🔊 </span>Spoken: “{cueMsg.said}”</span>}
                </div>
              )}
            </div>
            <main className="body" key={nav.key}>
              <Screen />
            </main>
            <nav className="tabs" aria-label="App sections">
              {TABS.map(([k, label]) => (
                <button key={k} type="button" className="tab" aria-current={def.tab === k ? 'page' : undefined}
                  onClick={() => go(k, null, true)}>{label}</button>
              ))}
            </nav>
            {dialog && (
              <Dialog {...dialog} onCancel={() => setDialog(null)}
                onConfirm={() => { const f = dialog.onConfirm; setDialog(null); f(); }} />
            )}
          </div>
        </div>
      </div>
    </AppContext.Provider>
  );
}
