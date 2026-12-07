/**
 * Runs before the page paints so the saved or system theme applies without a flash.
 * Kept as a string because it's inlined in <head>.
 */
export const themeScript = `(function(){try{var t=localStorage.getItem("theme");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;
