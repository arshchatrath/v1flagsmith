export const SITE = {
  name: 'Thapar Dive', origin: 'https://thapar-dive.vercel.app',
  repository: 'https://github.com/VulcanEon/openkrillion.com-service',
  description: 'Thapar Dive: a Krillion-style daily trivia game for Thapar Institute (TIET, Patiala). Seven campus prompts, 25 seconds each. Think rare, dive deeper, and share your score.',
  title: 'Thapar Dive — Daily Campus Trivia for TIET',
  languages: ['en', 'zh'], gameplayLanguage: 'en',
  price: { amount: 0, currency: 'USD', label: 'Free to play', checkout: false },
  rounds: 7, previewSeconds: 3, answerSeconds: 25, maxScore: 700, metresPerPoint: 10,
  models: [], credits: false, accounts: false,
  modes: ['daily', 'practice'],
  features: ['Daily seven-prompt trivia', 'Practice dives', 'Six rarity tiers', 'Typo correction with confirmation', 'Animated ocean descent', 'Synthesized sound effects', 'Score and depth report', 'Answer review', 'Local history and streaks', 'Shareable results', 'Low-power and colorblind modes'],
  analytics: { plausible: '' },
  // Flagsmith client-side environment key: public by design. Never put a server-side (ser.) key here.
  flagsmithKey: 'PmCXiHki5s6brcUcratcDx',
};
export const publicConfig = site => ({ name: site.name, origin: site.origin, repository: site.repository, price: site.price, rounds: site.rounds, previewSeconds: site.previewSeconds, answerSeconds: site.answerSeconds, maxScore: site.maxScore, metresPerPoint: site.metresPerPoint, models: site.models, credits: site.credits, accounts: site.accounts, modes: site.modes, features: site.features, languages: site.languages, gameplayLanguage: site.gameplayLanguage });
