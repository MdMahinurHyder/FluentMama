// Text-to-speech and speech recognition.
export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;
const PREF = "fm_voice_pref";
type Pref = { voice: string; rate: number };
export const getPref = (): Pref => { try { const j = JSON.parse(localStorage.getItem(PREF) || "{}"); return { voice: j.voice || "", rate: typeof j.rate === "number" ? j.rate : 0.95 }; } catch { return { voice: "", rate: 0.95 }; } };
export const setPref = (p: Partial<Pref>) => { try { localStorage.setItem(PREF, JSON.stringify({ ...getPref(), ...p })); } catch { /* ignore */ } };

let cache: SpeechSynthesisVoice[] = [];
export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!canSpeak()) return Promise.resolve([]);
  const v = window.speechSynthesis.getVoices();
  if (v.length) { cache = v; return Promise.resolve(v); }
  return new Promise((res) => {
    const done = () => { cache = window.speechSynthesis.getVoices(); res(cache); };
    window.speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 1500);
  });
}
// Natural / neural / online voices sound far better than the default robotic ones.
const score = (v: SpeechSynthesisVoice) => {
  const n = v.name.toLowerCase(); let s = 0;
  if (/natural|neural/.test(n)) s += 6;
  if (/online/.test(n)) s += 3;
  if (/google/.test(n)) s += 3;
  if (/aria|jenny|guy|sonia|ryan|libby|samantha|ava|allison|serena|daniel|nabanita|pradeep|tanvi/.test(n)) s += 2;
  if (v.lang.toLowerCase().replace("_", "-") === "en-us") s += 1;
  if (/espeak|compact|zira|david|mark|hazel|george/.test(n)) s -= 2;
  if (!v.localService) s += 1;
  return s;
};
export const voicesFor = (lang: string) => {
  if (!cache.length && canSpeak()) cache = window.speechSynthesis.getVoices();
  return cache.filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith(lang.slice(0, 2).toLowerCase())).sort((a, b) => score(b) - score(a));
};
export const pickVoice = (lang: string) => {
  const list = voicesFor(lang);
  const pref = getPref().voice;
  if (lang.toLowerCase().startsWith("en") && pref) { const f = list.find((v) => v.name === pref); if (f) return f; }
  return list[0];
};

let audioEl: HTMLAudioElement | null = null;
export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel();
  if (audioEl) { audioEl.pause(); audioEl = null; }
}

// Reads text aloud with the best available voice. Long text is split into sentences (avoids cut-offs).
export function speakText(text: string, lang = "en-US", rate?: number, onEnd?: () => void) {
  if (!canSpeak()) { onEnd?.(); return; }
  const synth = window.speechSynthesis; synth.cancel();
  const voice = pickVoice(lang);
  const parts = (text.match(/[^.!?।\n]+[.!?।]*/g) || [text]).map((s) => s.trim()).filter(Boolean);
  parts.forEach((p, i) => {
    const u = new SpeechSynthesisUtterance(p);
    u.lang = voice?.lang || lang; if (voice) u.voice = voice;
    u.rate = rate ?? getPref().rate; u.pitch = 1;
    if (i === parts.length - 1) { u.onend = () => onEnd?.(); u.onerror = () => onEnd?.(); } else u.onerror = () => {};
    synth.speak(u);
  });
}

let ttsState: boolean | null = null;
async function serverTtsOn() {
  if (ttsState !== null) return ttsState;
  try { ttsState = (await (await fetch("/api/tts")).json()).enabled === true; } catch { ttsState = false; }
  return ttsState;
}
// Uses the optional high-quality server voice for English when it is enabled, otherwise the browser voice.
export async function speakSmart(text: string, lang = "en-US", onEnd?: () => void) {
  stopSpeaking();
  if (lang.toLowerCase().startsWith("en") && (await serverTtsOn())) {
    try {
      const r = await fetch("/api/tts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
      if (r.ok) {
        const url = URL.createObjectURL(await r.blob()); const a = new Audio(url); audioEl = a;
        a.onended = () => { URL.revokeObjectURL(url); audioEl = null; onEnd?.(); };
        a.onerror = () => { audioEl = null; speakText(text, lang, undefined, onEnd); };
        await a.play(); return;
      }
    } catch { /* fall back to the browser voice */ }
  }
  speakText(text, lang, undefined, onEnd);
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export const getRecognition = (): any | null => {
  if (typeof window === "undefined") return null;
  const R = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  return R ? new R() : null;
};
