// Netlify Function: Rewrite text into a selected tone with grammar & style improvements


if (!text || typeof text !== 'string' || text.trim().length === 0) {
return new Response(JSON.stringify({ error: 'Please provide non-empty `text`.' }), { status: 400 });
}


const allowedTones = ['formal', 'informal', 'balanced'];
const selectedTone = String(tone || '').toLowerCase();
if (!allowedTones.includes(selectedTone)) {
return new Response(JSON.stringify({ error: 'Invalid `tone`. Use: formal | informal | balanced.' }), { status: 400 });
}


const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
return new Response(JSON.stringify({ error: 'Server misconfigured: missing OPENAI_API_KEY.' }), { status: 500 });
}


const baseUrl = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';


const system = `You are a precise editor. Rewrite user text into the requested tone while:
- correcting grammar, punctuation, and spelling;
- improving clarity and flow;
- keeping original meaning and length roughly similar (\u00b120%);
- avoiding invented facts;
- preserving domain-specific terms.


Style mapping:
- formal: professional, respectful, complete sentences, no slang.
- informal: friendly, conversational, contractions allowed, light emoji only if present in input.
- balanced: clear business-casual, concise, approachable.


Output only the rewritten text, no preface or explanation.`;


const user = `Tone: ${selectedTone}\n\nText to rewrite:\n"""\n${text}\n"""`;


const resp = await fetch(`${baseUrl}/chat/completions`, {
method: 'POST',
headers: {
'Content-Type': 'application/json',
'Authorization': `Bearer ${apiKey}`,
},
body: JSON.stringify({
model,
messages: [
{ role: 'system', content: system },
{ role: 'user', content: user }
],
temperature: 0.4,
max_tokens: 1200,
}),
});


if (!resp.ok) {
const errText = await resp.text();
return new Response(JSON.stringify({ error: `Upstream error: ${errText}` }), { status: resp.status });
}


const data = await resp.json();
const out = data?.choices?.[0]?.message?.content?.trim();


if (!out) {
return new Response(JSON.stringify({ error: 'No response from model.' }), { status: 502 });
}


return new Response(JSON.stringify({ result: out }), {
headers: { 'Content-Type': 'application/json' },
status: 200,
});
} catch (err) {
return new Response(JSON.stringify({ error: err?.message || 'Unknown error' }), { status: 500 });
}
};