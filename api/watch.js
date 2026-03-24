// api/watch.js — Vercel Serverless Function
// Facebook/WhatsApp crawler এখানে আসবে এবং thumbnail সহ HTML পাবে

const { initializeApp, getApps, cert } = require('firebase-admin/app');
const { getFirestore }                  = require('firebase-admin/firestore');

// Firebase Admin initialize (একবারই)
if (!getApps().length) {
  initializeApp({
    credential: cert({
      projectId:    process.env.FIREBASE_PROJECT_ID,
      clientEmail:  process.env.FIREBASE_CLIENT_EMAIL,
      privateKey:   process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

const db = getFirestore();

// Redirect destination — আপনার main FlexStream URL
const FLEXSTREAM_BASE = process.env.FLEXSTREAM_BASE || 'https://flexstream.blogspot.com/';

module.exports = async (req, res) => {
  const videoId = req.query.v;

  // Video ID না থাকলে main site এ redirect
  if (!videoId) {
    return res.redirect(302, FLEXSTREAM_BASE);
  }

  try {
    const snap = await db.collection('videos').doc(videoId).get();

    if (!snap.exists) {
      return res.status(404).send(buildErrorHTML());
    }

    const video = { id: snap.id, ...snap.data() };
    return res.status(200).send(buildVideoHTML(video, videoId));

  } catch (err) {
    console.error('Firebase error:', err);
    return res.status(500).send(buildErrorHTML());
  }
};

/* ── HTML Builder ── */
function buildVideoHTML(video, videoId) {
  const title     = escHtml(video.title       || 'FlexStream Video');
  const thumb     = escHtml(video.thumbnailUrl || '');
  const cat       = escHtml(video.category    || 'Video');
  const desc      = `${cat} — FlexStream এ দেখুন`;
  const destUrl   = `${FLEXSTREAM_BASE.replace(/\/$/, '')}/?v=${encodeURIComponent(videoId)}`;
  const pageUrl   = `https://${process.env.VERCEL_URL || 'your-app.vercel.app'}/watch?v=${videoId}`;

  const catColors = { Movie: '#4361ee', Anime: '#ffb400', Videos: '#e63946' };
  const color     = catColors[video.category] || '#06d6a0';

  return `<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<!-- ✅ Facebook / WhatsApp / Telegram সব দেখবে -->
<meta property="og:site_name"    content="FlexStream">
<meta property="og:type"         content="video.other">
<meta property="og:title"        content="${title}">
<meta property="og:description"  content="${desc}">
<meta property="og:image"        content="${thumb}">
<meta property="og:image:width"  content="1280">
<meta property="og:image:height" content="720">
<meta property="og:image:type"   content="image/jpeg">
<meta property="og:url"          content="${pageUrl}">

<meta name="twitter:card"        content="summary_large_image">
<meta name="twitter:title"       content="${title}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image"       content="${thumb}">

<title>${title} — FlexStream</title>

<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">

<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body{background:#050508;color:#f0f0f8;font-family:'DM Sans',sans-serif;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.card{width:100%;max-width:420px;text-align:center}
.logo{font-family:'Bebas Neue',sans-serif;font-size:38px;letter-spacing:3px;background:linear-gradient(130deg,#fff 30%,#ff6b6b);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;display:block;margin-bottom:22px}
.thumb-wrap{width:100%;aspect-ratio:16/9;border-radius:16px;overflow:hidden;background:#0f0f16;margin-bottom:16px;position:relative;border:1px solid #1e1e2e;box-shadow:0 8px 32px rgba(0,0,0,.6)}
.thumb-wrap img{width:100%;height:100%;object-fit:cover;display:block}
.play-ov{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:linear-gradient(to top,rgba(0,0,0,.5),transparent 60%)}
.play-btn{width:60px;height:60px;background:rgba(230,57,70,.9);border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 28px rgba(230,57,70,.6);animation:pulse 2s infinite}
@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(.92)}}
.vcat{display:inline-block;padding:4px 14px;border-radius:20px;font-size:10px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:10px;background:${color}22;color:${color};border:1px solid ${color}55}
.vtitle{font-size:19px;font-weight:700;line-height:1.4;color:#f0f0f8;margin-bottom:6px}
.vdesc{font-size:13px;color:#a0a0c0;margin-bottom:22px;line-height:1.5}
.btn-watch{display:flex;align-items:center;justify-content:center;gap:9px;padding:15px 24px;background:linear-gradient(135deg,#e63946,#ff6b6b);color:#fff;border-radius:50px;text-decoration:none;font-weight:800;font-size:15px;box-shadow:0 6px 24px rgba(230,57,70,.5);transition:.2s;width:100%}
.btn-watch:hover{transform:translateY(-2px);filter:brightness(1.1)}
.prog-wrap{margin-top:18px}
.prog-bar{height:3px;background:#1e1e2e;border-radius:3px;overflow:hidden;margin-bottom:8px}
.prog-fill{height:100%;background:linear-gradient(90deg,#e63946,#ff6b6b);border-radius:3px;width:0%;transition:width .08s linear}
.redir-note{font-size:11px;color:#5a5a7a}
</style>
</head>
<body>
<div class="card">
  <span class="logo">FlexStream</span>
  <div class="thumb-wrap">
    ${thumb ? `<img src="${thumb}" alt="${title}">` : ''}
    <div class="play-ov">
      <div class="play-btn">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>
      </div>
    </div>
  </div>
  <div class="vcat">${cat}</div>
  <div class="vtitle">${title}</div>
  <div class="vdesc">${desc}</div>
  <a class="btn-watch" href="${destUrl}" id="watchBtn">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
    এখনই দেখুন
  </a>
  <div class="prog-wrap">
    <div class="prog-bar"><div class="prog-fill" id="progFill"></div></div>
    <div class="redir-note" id="redirNote">৩ সেকেন্ডে redirect হবে...</div>
  </div>
</div>

<script>
const DEST = ${JSON.stringify(destUrl)};
const fill = document.getElementById('progFill');
const note = document.getElementById('redirNote');
const TOTAL = 3000, TICK = 50;
let elapsed = 0;
const t = setInterval(() => {
  elapsed += TICK;
  fill.style.width = Math.min(100, (elapsed / TOTAL) * 100) + '%';
  const s = Math.ceil((TOTAL - elapsed) / 1000);
  if(s > 0) note.textContent = s + ' সেকেন্ডে redirect হবে...';
  if(elapsed >= TOTAL){ clearInterval(t); note.textContent = 'Redirecting...'; location.replace(DEST); }
}, TICK);
</script>
</body>
</html>`;
}

function buildErrorHTML() {
  return `<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="UTF-8">
<title>ভিডিও পাওয়া যায়নি — FlexStream</title>
<style>*{box-sizing:border-box;margin:0;padding:0}body{background:#050508;color:#f0f0f8;font-family:sans-serif;min-height:100vh;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px}.err-ico{font-size:56px;margin-bottom:14px}.err-h{font-size:20px;font-weight:700;margin-bottom:8px}.err-p{font-size:13px;color:#a0a0c0;margin-bottom:24px;line-height:1.7}a{display:inline-block;padding:12px 24px;background:#13131c;border:1px solid #28283a;color:#f0f0f8;border-radius:50px;text-decoration:none;font-weight:700;font-size:13px}</style>
</head>
<body>
<div>
  <div class="err-ico">🔍</div>
  <div class="err-h">ভিডিও পাওয়া যায়নি</div>
  <div class="err-p">এই ভিডিওটি সরানো হয়েছে<br>অথবা লিংকটি সঠিক নয়।</div>
  <a href="${FLEXSTREAM_BASE}">← FlexStream এ যান</a>
</div>
</body>
</html>`;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
