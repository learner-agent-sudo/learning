// Shared by the theme switch (client) and the root layout (server).
export const THEME_KEY = 'learning:theme';

// Runs in <head> before first paint, so the page never flashes the wrong
// theme. Mirrors apply() in components/ThemeToggle.tsx.
// It also sets data-wait when there is a place in the address or a reading
// record to show (see globals.css).
export const THEME_SCRIPT = `(function(){try{var c=localStorage.getItem('${THEME_KEY}');var d=c==='dark'||(c!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);if(location.hash.length>1||Object.keys(localStorage).some(function(k){return /^learning:.+:steps:v1$/.test(k)&&localStorage[k].length>2}))document.documentElement.dataset.wait='1';}catch(e){}})();`;
