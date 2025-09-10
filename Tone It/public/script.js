const q = (s, el = document) => el.querySelector(s);
const input = q('#input');
const output = q('#output');
const statusEl = q('#status');
const copyBtn = q('#copy');
const rewriteBtn = q('#rewrite');
const yearEl = q('#year');
const toneButtons = qa('.tone-btn');


let selectedTone = 'balanced';
yearEl.textContent = new Date().getFullYear();


function setTone(tone) {
selectedTone = tone;
toneButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.tone === tone)));
output.classList.remove('formal', 'balanced', 'informal');
output.classList.add(tone);
}


toneButtons.forEach(btn => btn.addEventListener('click', () => setTone(btn.dataset.tone)));


function setBusy(isBusy, msg = '') {
rewriteBtn.disabled = isBusy;
toneButtons.forEach(b => (b.disabled = isBusy));
statusEl.textContent = msg;
}


async function rewrite() {
const text = input.value.trim();
if (!text) {
input.focus();
statusEl.textContent = 'Please enter some text.';
return;
}
try {
setBusy(true, 'Rewriting…');
const res = await fetch('/api/rewrite', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ text, tone: selectedTone })
});
const data = await res.json();
if (!res.ok) throw new Error(data.error || 'Failed to rewrite');
output.textContent = data.result;
statusEl.textContent = 'Done.';
} catch (err) {
console.error(err);
statusEl.textContent = `Error: ${err.message}`;
} finally {
setBusy(false);
}
}


rewriteBtn.addEventListener('click', rewrite);


copyBtn.addEventListener('click', async () => {
const text = output.textContent.trim();
if (!text) return;
try {
await navigator.clipboard.writeText(text);
const prev = copyBtn.textContent;
copyBtn.textContent = 'Copied!';
setTimeout(() => (copyBtn.textContent = prev), 1200);
} catch (err) {
console.error(err);
}
});


// Initialize default tone style for output box
setTone(selectedTone);