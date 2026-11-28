// Vendored copy of @flagsmith/flagsmith 12.6.0 (this app has no bundler).
import flagsmith from './vendor/flagsmith.mjs';

const FLAG = 'background_theme';
const THEMES = ['library', 'campus']; // first is the control
const TIMEOUT_MS = 3000;
const ID_KEY = 'salary-krillion-id';

let fromFlag = false;

function visitorId() {
  let id = localStorage.getItem(ID_KEY);
  if (!id) {
    id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(ID_KEY, id);
  }
  return id;
}

// Call only when the result is about to be shown: getExperimentFlag records the exposure.
export async function loadTheme(environmentID) {
  const preview = new URLSearchParams(location.search).get('bg');
  if (THEMES.includes(preview)) return preview;

  // Automated browsers are left out, so test runs never reach the experiment data.
  if (!environmentID || navigator.webdriver) return THEMES[0];

  try {
    // `identity` makes init fetch this visitor's flags in one request.
    await Promise.race([
      flagsmith.init({ environmentID, identity: visitorId(), enableEvents: true }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Flagsmith timeout')), TIMEOUT_MS)),
    ]);
    addEventListener('pagehide', () => flagsmith.flushEvents());
    const flag = flagsmith.getExperimentFlag(FLAG);
    if (flag?.enabled && THEMES.includes(flag.value)) {
      fromFlag = true;
      startClock();
      return flag.value;
    }
  } catch (error) {
    console.warn('Flagsmith unavailable, using the default background.', error);
  }
  return THEMES[0];
}

// Flushes at once: the SDK has no keepalive, so events still buffered at tab close can be lost.
export function track(event, value) {
  if (!fromFlag) return;
  flagsmith.trackEvent(event, { value });
  flagsmith.flushEvents();
}

// Time spent = sum of `time_spent` values. Counts visible time only, in 5s steps, up to 10 minutes.
// ponytail: loses the last <5s of a visit; use a keepalive request if that precision matters.
function startClock() {
  const STEP = 5;
  let total = 0;
  const timer = setInterval(() => {
    if (document.hidden) return;
    track('time_spent', STEP);
    if ((total += STEP) >= 600) clearInterval(timer);
  }, STEP * 1000);
}
