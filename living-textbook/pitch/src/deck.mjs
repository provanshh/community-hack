// Builds the pitch deck (pitch/Living-Textbook-Pitch.pptx) with pptxgenjs, then adds slide transitions and
// entrance animations to the PowerPoint XML (pptxgenjs has no animation API).
//   PPTX_LIB=<folder with node_modules containing pptxgenjs and jszip> node deck.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const require = createRequire(path.join(process.env.PPTX_LIB || root, 'package.json'));
const PptxGenJS = require('pptxgenjs');
const JSZip = require('jszip');
const A = (f) => path.join(root, 'assets', f);
const OUT = path.join(root, 'Living-Textbook-Pitch.pptx');

const C = { bg: 'FBF8F1', ink: '1C1B19', mute: '5B5850', yellow: 'FFE98A', y2: 'FFF6CC', red: 'E5484D', blue: '2F6FEB', green: '1E9E6A', purple: '7C5CFF', mint: 'D6F5E6', sky: 'DCE7FF', lilac: 'EBE4FF', rose: 'FFD9DA', white: 'FFFFFF' };
const HEAD = 'Segoe UI Black', BODY = 'Segoe UI';
const shadow = () => ({ type: 'outer', color: C.ink, blur: 0, offset: 4, angle: 45, opacity: 1 });

const pres = new PptxGenJS();
pres.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5 in
pres.title = 'Living Textbook — pitch';
pres.author = 'Vansh Singla, Amulya Singla';
pres.company = 'Living Textbook';

let n = 0; const nm = () => `anim${String(++n).padStart(3, '0')}`; // shapes named anim* fade in, in order

function base(kicker, title, kfill = C.yellow) {
  const s = pres.addSlide();
  s.background = { color: C.bg };
  s.addText('Living Textbook', { x: 0.45, y: 0.22, w: 3, h: 0.35, fontFace: HEAD, fontSize: 13, color: C.ink, objectName: 'static-brand' });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 13.333, h: 0.08, fill: { color: C.red }, line: { color: C.red, width: 0 }, objectName: 'static-bar' });
  if (kicker) s.addText(kicker, { x: 0.6, y: 0.7, w: Math.max(1.8, kicker.length * 0.13 + 0.5), h: 0.45, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.08, fill: { color: kfill }, line: { color: C.ink, width: 1.5 }, shadow: shadow(), fontFace: HEAD, fontSize: 14, color: C.ink, align: 'center', valign: 'middle', objectName: 'static-kicker' });
  if (title) s.addText(title, { x: 0.6, y: 1.25, w: 12.1, h: 0.95, fontFace: HEAD, fontSize: 32, color: C.ink, valign: 'top', objectName: 'static-title' });
  return s;
}
function card(s, x, y, w, h, title, body, { fill = C.white, icon = '', ts = 18, bs = 13, align = 'left' } = {}) {
  const runs = [];
  if (icon) runs.push({ text: icon, options: { fontSize: ts + 8, breakLine: true } });
  runs.push({ text: title, options: { fontFace: HEAD, fontSize: ts, color: C.ink, breakLine: !!body } });
  if (body) runs.push({ text: body, options: { fontFace: BODY, fontSize: bs, color: C.mute } });
  s.addText(runs, { x, y, w, h, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.12, fill: { color: fill }, line: { color: C.ink, width: 1.75 }, shadow: shadow(), align, valign: 'middle', margin: 10, paraSpaceAfter: 2, objectName: nm() });
}
function arrow(s, x1, y1, x2, y2) {
  const x = Math.min(x1, x2), y = Math.min(y1, y2), w = Math.abs(x2 - x1) || 0.001, h = Math.abs(y2 - y1) || 0.001;
  s.addShape(pres.shapes.LINE, { x, y, w, h, flipH: x2 < x1, flipV: y2 < y1, line: { color: C.ink, width: 2.25, endArrowType: 'triangle' }, objectName: nm() });
}
function img(s, file, x, y, w, h, opts = {}) {
  s.addImage({ path: A(file), x, y, w, h, sizing: opts.sizing, rounding: false, objectName: opts.static ? 'static-img' : nm(), ...(opts.extra || {}) });
  if (opts.frame) s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { type: 'none' }, line: { color: C.ink, width: 2 }, objectName: 'static-frame' });
}
function phone(s, file, x, y, h) {
  const w = h / 2;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x - 0.1, y: y - 0.1, w: w + 0.2, h: h + 0.2, rectRadius: 0.3, fill: { color: C.ink }, line: { color: C.ink, width: 1 }, objectName: 'static-phone' });
  s.addImage({ path: A(file), x, y, w, h, sizing: { type: 'cover', w, h }, objectName: nm() });
}
const notes = (s, t) => s.addNotes(t);

// 1 — title
{
  const s = pres.addSlide(); s.background = { color: C.bg };
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 13.333, h: 0.08, fill: { color: C.red }, line: { color: C.red, width: 0 }, objectName: 'static-bar' });
  s.addText('AR on your own book', { x: 0.7, y: 1.2, w: 2.7, h: 0.45, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.08, fill: { color: C.yellow }, line: { color: C.ink, width: 1.5 }, shadow: shadow(), fontFace: HEAD, fontSize: 14, align: 'center', objectName: nm() });
  s.addText('Living Textbook', { x: 0.7, y: 1.8, w: 7, h: 1.1, fontFace: HEAD, fontSize: 54, color: C.ink, objectName: nm() });
  s.addText([{ text: 'Point your phone at any page.\n', options: {} }, { text: 'It comes alive.', options: { color: C.red } }], { x: 0.7, y: 2.9, w: 7, h: 1.3, fontFace: HEAD, fontSize: 30, color: C.ink, valign: 'top', objectName: nm() });
  s.addText('A moving diagram on the paper, a voice tutor you can interrupt, "what if?" sliders, 3D models and a quiz — made by AI from the page in seconds, with every number checked against the book.', { x: 0.7, y: 4.25, w: 6.6, h: 1.0, fontFace: BODY, fontSize: 15, color: C.mute, objectName: nm() });
  s.addText([
    { text: 'Vansh Singla', options: { fontFace: HEAD, fontSize: 15, color: C.ink, breakLine: true } },
    { text: 'linkedin.com/in/provanshh', options: { fontSize: 12, color: C.blue, hyperlink: { url: 'https://www.linkedin.com/in/provanshh' } } },
  ], { x: 0.7, y: 5.6, w: 3.1, h: 0.9, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.1, fill: { color: C.white }, line: { color: C.ink, width: 1.5 }, shadow: shadow(), margin: 10, objectName: nm() });
  s.addText([
    { text: 'Amulya Singla', options: { fontFace: HEAD, fontSize: 15, color: C.ink, breakLine: true } },
    { text: 'in.linkedin.com/in/amulyasingla', options: { fontSize: 12, color: C.blue, hyperlink: { url: 'https://in.linkedin.com/in/amulyasingla' } } },
  ], { x: 4.0, y: 5.6, w: 3.3, h: 0.9, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.1, fill: { color: C.white }, line: { color: C.ink, width: 1.5 }, shadow: shadow(), margin: 10, objectName: nm() });
  img(s, 'site/home.png', 7.75, 1.0, 5.1, 3.19, { frame: true });
  phone(s, 'deck/hero3.jpg', 10.6, 3.0, 3.9);
  notes(s, 'Hook: every student has a textbook, but a printed page cannot move, talk or answer questions. Living Textbook makes the page itself come alive from a phone camera.');
}
// 2 — hook
{
  const s = base('Every student has a textbook', 'But a printed page can\'t…');
  card(s, 0.6, 2.6, 3.6, 1.4, '✗  move', 'A pendulum on paper never swings.', { fill: C.rose, ts: 26 });
  card(s, 0.6, 4.2, 3.6, 1.4, '✗  talk', 'Nobody explains it out loud.', { fill: C.rose, ts: 26 });
  card(s, 0.6, 5.8, 3.6, 1.2, '✗  answer', 'Questions go unanswered.', { fill: C.rose, ts: 26 });
  img(s, 'deck/ohm-page.png', 4.8, 2.4, 3.6, 4.9, { frame: true });
  arrow(s, 8.6, 4.8, 9.4, 4.8);
  phone(s, 'deck/hero3.jpg', 9.8, 2.35, 4.9);
  notes(s, 'What if you could point your phone at it, and the page came alive? Here the Ohm\'s law page from a class 10 science book: the circuit animates on the paper.');
}
// 3 — problem
{
  const s = base('The problem', 'Learning from a flat page is hard', C.rose);
  card(s, 0.6, 2.5, 2.9, 3.6, 'Frozen diagrams', 'Printed pictures can\'t show how things move or change. Students memorise instead of understanding.', { icon: '🧊', ts: 19, align: 'center' });
  card(s, 3.75, 2.5, 2.9, 3.6, 'No tutor at home', 'Millions of students study alone, with no one to ask and no lab to try the experiment.', { icon: '🧑‍🏫', ts: 19, align: 'center' });
  card(s, 6.9, 2.5, 2.9, 3.6, 'AI can be wrong', 'Chatbots answer away from the book, and a wrong number is never caught.', { icon: '🤖', ts: 19, align: 'center' });
  card(s, 10.05, 2.5, 2.9, 3.6, 'One size fits all', 'English-first tools leave out other languages and learners with disabilities.', { icon: '🌐', ts: 19, align: 'center' });
  s.addText('Who feels it: school students studying alone · parents helping with homework · teachers without lab equipment · readers in other languages', { x: 0.6, y: 6.45, w: 12.2, h: 0.5, fontFace: BODY, fontSize: 13, color: C.mute, italic: true, objectName: nm() });
  notes(s, 'Four problems: frozen diagrams, no tutor at home, AI that can be wrong, and one-size-fits-all tools.');
}
// 4 — problem flow
{
  const s = base('What happens today', 'Without help, students just memorise', C.rose);
  const y = 3.0, w = 2.4, h = 1.5;
  card(s, 0.6, y, w, h, 'Student + textbook', '', { icon: '👩‍🎓', align: 'center' }); arrow(s, 3.05, y + 0.75, 3.55, y + 0.75);
  card(s, 3.6, y, w, h, 'Flat diagram', '', { icon: '📄', align: 'center' }); arrow(s, 6.05, y + 0.75, 6.55, y + 0.75);
  card(s, 6.6, y, w, h, 'Doesn\'t understand', '', { icon: '😕', align: 'center' }); arrow(s, 9.05, y + 0.75, 9.55, y + 0.75);
  card(s, 9.6, y, 3.1, h, 'Memorises instead', 'no tutor · no lab · no one to ask', { icon: '🔁', align: 'center' });
  arrow(s, 11.15, y + 1.55, 11.15, y + 2.25);
  card(s, 8.6, y + 2.3, 4.1, 1.25, '❌ Weak understanding', 'lost confidence · lower marks · less curiosity', { fill: C.rose, align: 'center', ts: 20 });
  notes(s, 'The chain today: a student with a flat diagram does not understand, has no one to ask, memorises, and ends with weak understanding.');
}
// 5 — solution
{
  const s = base('Our solution', 'Any page. Any book. Alive in seconds.', C.mint);
  const y = 3.2;
  card(s, 0.6, y, 2.2, 1.6, 'Any printed page', '', { icon: '📖', align: 'center' }); arrow(s, 2.85, y + 0.8, 3.35, y + 0.8);
  card(s, 3.4, y, 2.2, 1.6, 'Phone camera', 'in the browser, no app', { icon: '📱', align: 'center' }); arrow(s, 5.65, y + 0.8, 6.15, y + 0.8);
  card(s, 6.2, y - 0.2, 2.8, 2.0, 'Gemini AI', 'reads the page · builds the lesson · checks every number', { icon: '✨', fill: C.yellow, align: 'center' });
  const outs = [['🎞️  Moving diagram on the paper (AR)', C.white], ['🗣️  Voice tutor you can interrupt', C.white], ['🎚️  "What if?" sliders', C.white], ['📝  Quiz made from the page', C.white], ['✅  Checked against the book', C.mint]];
  outs.forEach(([t, f], i) => { const yy = 2.35 + i * 0.85; arrow(s, 9.05, y + 0.8, 9.6, yy + 0.33); s.addText(t, { x: 9.65, y: yy, w: 3.4, h: 0.66, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.1, fill: { color: f }, line: { color: C.ink, width: 1.5 }, shadow: shadow(), fontFace: HEAD, fontSize: 13, color: C.ink, margin: 6, objectName: nm() }); });
  notes(s, 'The phone takes a photo of the page; Gemini reads it, builds a lesson and checks every number; the reader gets an AR lesson, a voice tutor, sliders, a quiz, and a visible check.');
}
// 6 — how it works (demo)
{
  const s = base('See it work', 'Scan → found → alive, in about 7 seconds', C.sky);
  [['deck/hero1.jpg', '① Point the phone', 'at any page of any book'], ['deck/hero2.jpg', '② AI finds the picture', 'reads every word, number and drawing'], ['deck/hero3.jpg', '③ The page comes alive', 'electrons flow, labels appear on the paper']].forEach(([f, t, b], i) => {
    const x = 0.9 + i * 4.15;
    phone(s, f, x + 0.6, 2.35, 3.6);
    s.addText([{ text: t, options: { fontFace: HEAD, fontSize: 17, breakLine: true } }, { text: b, options: { fontSize: 12, color: C.mute } }], { x, y: 6.15, w: 3.4, h: 0.9, align: 'center', fontFace: BODY, color: C.ink, objectName: nm() });
    if (i < 2) arrow(s, x + 3.0, 4.15, x + 3.9, 4.15);
  });
  notes(s, 'Real recording of the app on a class 10 science page. About 7 seconds to the first moving drawing, about 11 seconds to a checked lesson.');
}
// 7 — features
{
  const s = base('Features', 'More than a picture that moves', C.sky);
  [['deck/steps.jpg', '🗣️ Voice tutor', 'explains step by step; interrupt any time by voice'], ['deck/ask.jpg', '🎚️ What if?', 'change a value, the page and numbers change'], ['deck/turn.jpg', '🧊 3D on your desk', '54 diagrams as 3D models'], ['deck/story.jpg', '🎬 Stories → films', 'in the book\'s style, with choices']].forEach(([f, t, b], i) => {
    const x = 0.6 + i * 3.1;
    const wide = f.includes('turn') || f.includes('story');
    img(s, f, x, 2.45, 2.85, 3.0, { frame: true, sizing: { type: 'cover', w: 2.85, h: 3.0 } });
    s.addText([{ text: t, options: { fontFace: HEAD, fontSize: 16, breakLine: true } }, { text: b, options: { fontSize: 12, color: C.mute } }], { x, y: 5.6, w: 2.85, h: 1.1, align: 'center', fontFace: BODY, color: C.ink, objectName: nm() });
    void wide;
  });
  notes(s, 'The live tutor (Gemini Live) can be interrupted by voice; sliders change the values from the page; 54 diagrams stand on the desk in 3D; story pages become short films.');
}
// 8 — every subject + library
{
  const s = base('Every subject', 'Nothing is prepared in advance', C.sky);
  [['deck/physics.jpg', 'Physics'], ['deck/parabola.jpg', 'Maths'], ['deck/eclipse.jpg', 'Science'], ['deck/timezones.jpg', 'Geography']].forEach(([f, t], i) => {
    const x = 0.6 + i * 2.35;
    img(s, f, x, 2.4, 2.1, 2.9, { frame: true, sizing: { type: 'cover', w: 2.1, h: 2.9 } });
    s.addText(t, { x, y: 5.35, w: 2.1, h: 0.4, align: 'center', fontFace: HEAD, fontSize: 15, objectName: nm() });
  });
  card(s, 10.2, 2.4, 2.6, 1.15, '121', 'school books in the library', { ts: 30, align: 'center' });
  card(s, 10.2, 3.75, 2.6, 1.15, '16,076', 'diagrams, searchable', { ts: 30, align: 'center' });
  card(s, 10.2, 5.1, 2.6, 1.15, 'English & Hindi', 'search, in the browser', { ts: 18, fill: C.yellow, align: 'center' });
  notes(s, 'Lessons on physics, maths, science and geography pages. A library of 121 school books and 16,076 figures searchable in English and Hindi.');
}
// 9 — trust
{
  const s = base('Can you trust it?', 'Every number is checked against the book', C.mint);
  card(s, 0.6, 2.5, 3.0, 0.95, '📄 Printed on the page', 'current = 0.25 A', { ts: 15 });
  card(s, 0.6, 3.75, 3.0, 0.95, '✨ In the lesson', 'current = 0.25 A', { ts: 15 });
  arrow(s, 3.65, 2.97, 4.4, 3.5); arrow(s, 3.65, 4.22, 4.4, 3.7);
  card(s, 4.45, 2.95, 2.2, 1.3, 'Compare', 'value + unit', { icon: '⚖️', fill: C.yellow, align: 'center', ts: 16 });
  arrow(s, 6.7, 3.6, 7.4, 3.6);
  card(s, 7.45, 2.95, 2.4, 1.3, 'Checked', 'the reader can see it', { icon: '✅', fill: C.mint, align: 'center', ts: 16 });
  card(s, 10.2, 2.95, 2.6, 1.3, 'Mismatch?', 'repaired, or not shown', { icon: '🛠️', fill: C.rose, align: 'center', ts: 16 });
  arrow(s, 9.9, 3.6, 10.15, 3.6);
  card(s, 0.6, 5.2, 3.9, 1.5, '27 / 27', 'key numbers read right on 10 test pages', { ts: 34, align: 'center' });
  card(s, 4.75, 5.2, 3.9, 1.5, '234 / 234', 'planted mistakes caught', { ts: 34, align: 'center' });
  card(s, 8.9, 5.2, 3.9, 1.5, '0 / 283', 'photos matched to a wrong page', { ts: 34, align: 'center' });
  notes(s, 'A second model reads every printed number; the checker compares each lesson value with the page. Results from the project evaluation.');
}
// 10 — architecture
{
  const s = base('How it is built', 'One Cloud Run service + Google Gemini', C.lilac);
  card(s, 0.6, 2.6, 3.0, 3.6, 'Phone browser', 'Scanner + AR tracking (MindAR)\nLesson player (PixiJS, Three.js)\nVoice tutor (Web Audio)\nLibrary, search, stories', { icon: '📱', ts: 18 });
  arrow(s, 3.65, 4.4, 4.45, 4.4);
  card(s, 4.5, 2.6, 4.1, 3.6, 'Cloud Run service (Node 24, Hono)', 'Lesson pipeline · number checker\nStory engine · Gemini Live proxy\nPage recognition + search\nREST API + SDK for other apps', { icon: '☁️', fill: C.y2, ts: 18 });
  arrow(s, 8.65, 3.2, 9.25, 2.85); arrow(s, 8.65, 4.4, 9.25, 4.4); arrow(s, 8.65, 5.6, 9.25, 5.95);
  card(s, 9.3, 2.35, 3.5, 1.0, '✨ Gemini on Vertex AI', 'Flash-Lite · Flash · Live · TTS · Embedding · image · video', { ts: 14, bs: 11 });
  card(s, 9.3, 3.9, 3.5, 1.0, '🗄️ Firestore + Cloud Storage', 'lessons, films, progress, media', { ts: 14, bs: 11 });
  card(s, 9.3, 5.45, 3.5, 1.0, '🔐 Firebase Auth · BigQuery', 'Google sign-in · learning analytics', { ts: 14, bs: 11 });
  notes(s, 'One service serves the web app and runs the pipeline, checker, story engine and the Gemini Live proxy. Locally it runs on disk without cloud storage.');
}
// 11 — community impact
{
  const s = base('Community impact', 'A tutor, a lab and a library — on any phone', C.mint);
  card(s, 5.15, 3.45, 3.0, 1.4, 'Living Textbook', '', { icon: '📖', fill: C.yellow, align: 'center', ts: 22 });
  const spokes = [[0.6, 2.4, '👩‍🎓 Students', 'a free tutor for everyone'], [9.7, 2.4, '🧑‍🏫 Teachers', 'a lab on the projector'], [0.6, 3.75, '👪 Parents', 'help with homework'], [9.7, 3.75, '🗣️ Every language', 'Hindi today, Arabic next'], [0.6, 5.1, '♿ Every learner', 'colour blind · dyslexia · low vision · hearing'], [9.7, 5.1, '📱 Any phone', 'just a browser, no app']];
  spokes.forEach(([x, y, t, b]) => { const left = x < 5; arrow(s, left ? 5.1 : 8.2, 4.15, left ? 3.7 : 9.65, y + 0.5); card(s, x, y, 3.05, 1.0, t, b, { ts: 16, bs: 12 }); });
  s.addText('One phone can bring a whole class to life on the projector · lessons are made once and shared, so the next reader gets them instantly', { x: 0.6, y: 6.4, w: 12.2, h: 0.5, fontFace: BODY, fontSize: 13, italic: true, color: C.mute, align: 'center', objectName: nm() });
  notes(s, 'Who benefits: students without tutors, teachers without labs, parents, learners in other languages, and learners with disabilities (colour blindness, dyslexia, low vision, hearing).');
}
// 12 — business model
{
  const s = base('Business model', 'Free to learn. Paid to scale.', C.y2);
  [['🎓', 'Students', 'Freemium', '• free lessons every day\n• premium: unlimited lessons, more tutor time, offline packs', C.white],
   ['🏫', 'Schools', 'Licence per student / year', '• teacher dashboard + progress\n• class videos from any chapter\n• safe, checked content', C.y2],
   ['📚', 'Publishers', 'Partnership + revenue share', '• make their books "alive"\n• new digital value for print\n• pre-made lessons for every page', C.white],
   ['🧩', 'Developers', 'API · pay per lesson', '• REST API + SDK\n• one script tag to embed the scanner\n• usage-based keys', C.white]].forEach(([i, t, p, b, f], k) => {
    const x = 0.6 + k * 3.1;
    s.addText([{ text: i + '\n', options: { fontSize: 30 } }, { text: t + '\n', options: { fontFace: HEAD, fontSize: 22, color: C.ink } }, { text: p + '\n\n', options: { fontFace: HEAD, fontSize: 13, color: C.blue } }, { text: b, options: { fontSize: 12, color: C.mute } }],
      { x, y: 2.45, w: 2.85, h: 4.1, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.12, fill: { color: f }, line: { color: C.ink, width: 1.75 }, shadow: shadow(), valign: 'top', margin: 12, fontFace: BODY, objectName: nm() });
  });
  notes(s, 'Freemium for students; per-student licences for schools; partnerships and revenue share with publishers; usage-based API for learning apps.');
}
// 13 — market size (native charts)
{
  const s = base('Market size', 'A big market, growing fast', C.y2);
  const chart = (x, title, labels, values, color, growth) => {
    s.addText(title, { x, y: 2.35, w: 3.9, h: 0.45, fontFace: HEAD, fontSize: 17, align: 'center', objectName: nm() });
    s.addChart(pres.charts.BAR, [{ name: title, labels, values }], { x, y: 2.8, w: 3.9, h: 3.2, barDir: 'col', chartColors: [color], showValue: true, dataLabelFormatCode: '$#,##0.0#"B"', dataLabelFontSize: 13, dataLabelFontBold: true, catAxisLabelFontSize: 12, valAxisHidden: true, valGridLine: { style: 'none' }, barGapWidthPct: 60, showLegend: false });
    s.addText(growth, { x, y: 6.0, w: 3.9, h: 0.4, fontFace: HEAD, fontSize: 15, color: C.green, align: 'center', objectName: nm() });
  };
  chart(0.6, '🌍 Global edtech', ['2025', '2030'], [197.3, 353.1], 'F2C94C', '▲ ~12% a year');
  chart(4.7, '🥽 AR in education', ['2024', '2030'], [4.9, 24.6], C.purple, '▲ ~31% a year');
  chart(8.8, '🏙️ UAE edtech', ['2025', '2034'], [1.35, 3.54], C.green, '▲ ~11% a year');
  s.addText('Sources: MarketsandMarkets, Edtech & Smart Classrooms 2025–2030 · Global Industry Analysts, AR in Education 2024–2030 · IMARC Group, UAE Edtech 2025–2034', { x: 0.6, y: 6.55, w: 12.2, h: 0.4, fontFace: BODY, fontSize: 10, color: C.mute, align: 'center', objectName: nm() });
  notes(s, 'Global edtech about $197B in 2025 to $353B by 2030. AR in education about $4.9B (2024) to about $24.6B (2030). UAE edtech about $1.35B (2025) to $3.5B (2034).');
}
// 14 — Dubai
{
  const s = base('Starting in Dubai', 'Why Dubai first?', C.mint);
  card(s, 0.6, 2.4, 3.9, 1.6, '406,563', 'students in Dubai private schools (2026-27, KHDA)', { ts: 32 });
  card(s, 4.75, 2.4, 3.9, 1.6, '185', 'nationalities and 17 curricula — a test bed for every language', { ts: 32 });
  card(s, 0.6, 4.3, 3.9, 1.6, '100', 'new private schools planned by 2033 (Education Strategy E33)', { ts: 32 });
  s.addText([{ text: 'Our Dubai plan\n', options: { fontFace: HEAD, fontSize: 20, color: C.ink } }, { text: '• Arabic + English lessons\n• UAE curriculum books\n• pilots with private schools\n• partnerships with publishers', options: { fontSize: 14, color: C.ink } }],
    { x: 4.75, y: 4.3, w: 3.9, h: 2.3, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.12, fill: { color: C.yellow }, line: { color: C.ink, width: 1.75 }, shadow: shadow(), margin: 12, valign: 'top', fontFace: BODY, objectName: nm() });
  // simple skyline
  const sky = [[9.4, 4.0, 0.8, 2.6, C.sky], [10.3, 2.3, 0.6, 4.3, C.white], [11.0, 3.3, 0.55, 3.3, C.mint], [11.65, 3.7, 0.9, 2.9, C.lilac]];
  sky.forEach(([x, y, w, h, f]) => s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: f }, line: { color: C.ink, width: 1.5 }, objectName: nm() }));
  s.addShape(pres.shapes.ISOSCELES_TRIANGLE, { x: 10.3, y: 1.6, w: 0.6, h: 0.7, fill: { color: C.white }, line: { color: C.ink, width: 1.5 }, objectName: nm() });
  s.addShape(pres.shapes.OVAL, { x: 12.0, y: 2.2, w: 0.6, h: 0.6, fill: { color: C.yellow }, line: { color: C.ink, width: 1.5 }, objectName: nm() });
  s.addShape(pres.shapes.RECTANGLE, { x: 9.1, y: 6.6, w: 3.7, h: 0.25, fill: { color: C.yellow }, line: { color: C.ink, width: 1.5 }, objectName: nm() });
  notes(s, 'Dubai: 406,563 private-school students (KHDA, 2026-27), 185 nationalities, 17 curricula, and 100 new schools planned by 2033 under Education Strategy E33.');
}
// 15 — roadmap
{
  const s = base('Further expansion', 'From Dubai to every book, in every language', C.lilac);
  s.addShape(pres.shapes.LINE, { x: 0.9, y: 2.75, w: 11.6, h: 0, line: { color: C.ink, width: 2.5, endArrowType: 'triangle' }, objectName: nm() });
  [['Phase 1', 'Dubai pilot', '• Arabic + English\n• pilot schools\n• teacher feedback', C.white], ['Phase 2', 'All of the UAE', '• UAE curriculum\n• publisher deals\n• school licences', C.white], ['Phase 3', 'GCC + India', '• Saudi, Qatar, Oman…\n• Indian languages\n• developer API', C.white], ['Phase 4', 'Global', '• any book\n• any language\n• any phone', C.yellow]].forEach(([p, t, b, f], k) => {
    const x = 0.6 + k * 3.1;
    s.addShape(pres.shapes.OVAL, { x: x + 0.2, y: 2.6, w: 0.3, h: 0.3, fill: { color: C.red }, line: { color: C.ink, width: 1.5 }, objectName: nm() });
    s.addText([{ text: p + '\n', options: { fontFace: HEAD, fontSize: 14, color: C.red } }, { text: t + '\n', options: { fontFace: HEAD, fontSize: 22, color: C.ink } }, { text: b, options: { fontSize: 13, color: C.mute } }],
      { x, y: 3.2, w: 2.85, h: 2.7, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.12, fill: { color: f }, line: { color: C.ink, width: 1.75 }, shadow: shadow(), margin: 12, valign: 'top', fontFace: BODY, objectName: nm() });
  });
  notes(s, 'Phase 1 Dubai pilot with Arabic; Phase 2 the UAE with the national curriculum and publishers; Phase 3 GCC and India; Phase 4 global.');
}
// 16 — team / thanks
{
  const s = pres.addSlide(); s.background = { color: C.bg };
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 13.333, h: 0.08, fill: { color: C.red }, line: { color: C.red, width: 0 }, objectName: 'static-bar' });
  s.addText([{ text: 'Every printed page', options: { breakLine: true } }, { text: 'can ', options: {} }, { text: 'teach.', options: { color: C.red } }], { x: 0.6, y: 0.9, w: 12.1, h: 2.0, fontFace: HEAD, fontSize: 46, align: 'center', color: C.ink, objectName: nm() });
  const person = (x, initials, name, url, label, fill) => s.addText([
    { text: name + '\n', options: { fontFace: HEAD, fontSize: 24, color: C.ink } },
    { text: label, options: { fontSize: 14, color: C.blue, hyperlink: { url } } }],
    { x, y: 3.4, w: 5.2, h: 1.5, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.12, fill: { color: fill }, line: { color: C.ink, width: 1.75 }, shadow: shadow(), margin: 16, valign: 'middle', align: 'center', fontFace: BODY, objectName: nm() });
  person(1.1, 'VS', 'Vansh Singla', 'https://www.linkedin.com/in/provanshh', 'linkedin.com/in/provanshh', C.yellow);
  person(7.0, 'AS', 'Amulya Singla', 'https://in.linkedin.com/in/amulyasingla', 'in.linkedin.com/in/amulyasingla', C.sky);
  s.addText('📖 Living Textbook — point your phone at any page.', { x: 0.6, y: 5.35, w: 12.1, h: 0.6, fontFace: HEAD, fontSize: 20, align: 'center', objectName: nm() });
  s.addText('Built on the open-source Living Textbook project (Apache-2.0). Powered by Google Gemini.', { x: 0.6, y: 6.6, w: 12.1, h: 0.4, fontFace: BODY, fontSize: 11, color: C.mute, align: 'center', objectName: nm() });
  notes(s, 'Thank you. Presented by Vansh Singla and Amulya Singla.');
}

await pres.writeFile({ fileName: OUT });

// ---- animations: fade-in for every shape named anim*, one after another, starting by itself; a transition per slide
const zip = await JSZip.loadAsync(fs.readFileSync(OUT));
const slideFiles = Object.keys(zip.files).filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f)).sort((a, b) => parseInt(a.match(/\d+/)[0]) - parseInt(b.match(/\d+/)[0]));
const transitions = ['<p:fade/>', '<p:push dir="u"/>', '<p:wipe dir="r"/>', '<p:push dir="l"/>', '<p:cover dir="u"/>'];
for (const [k, f] of slideFiles.entries()) {
  let xml = await zip.file(f).async('string');
  const ids = [...xml.matchAll(/<p:cNvPr id="(\d+)" name="(anim\d+)"/g)].sort((a, b) => a[2].localeCompare(b[2])).map((m) => m[1]);
  let id = 3; const effects = ids.map((spid, i) => {
    const a = ++id, b = ++id, c = ++id, d = ++id;
    return `<p:par><p:cTn id="${a}" fill="hold"><p:stCondLst><p:cond delay="${i * 220}"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="${b}" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" nodeType="withEffect"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="${c}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="${d}" dur="450"/><p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>`;
  }).join('');
  const timing = ids.length ? `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst><p:par><p:cTn id="3" fill="hold"><p:stCondLst><p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst><p:childTnLst>${effects}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>` : '';
  const transition = `<p:transition spd="med">${transitions[k % transitions.length]}</p:transition>`;
  xml = xml.replace(/<p:transition[\s\S]*?<\/p:transition>|<p:transition[^>]*\/>/g, '').replace(/<p:timing>[\s\S]*?<\/p:timing>/g, '');
  xml = xml.replace('</p:sld>', `${transition}${timing}</p:sld>`);
  zip.file(f, xml);
  console.log(`${f}: ${ids.length} animated shapes`);
}
fs.writeFileSync(OUT, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
console.log('deck', OUT);
