// api/watch.js — Vercel Serverless Function

const { initializeApp, getApps, cert } = require('firebase-admin/app');
const { getFirestore }                  = require('firebase-admin/firestore');

if (!getApps().length) {
  initializeApp({
    credential: cert({
      projectId:   "test-only-12cb4",
      clientEmail: "firebase-adminsdk-fbsvc@test-only-12cb4.iam.gserviceaccount.com",
      privateKey:  "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC5gz/y8k9oU8t4\nB3W5DBOlPyRYEwCZL/2InESrwfhRHpKTAxrcKxVleo/m20xRup8hdbtU1ZHpVRlk\nVHG8lIFYnVIWwc0AsKyZHSRSRcSc103qkYb6KgWcktfGRcts1Oa7UeaQj7edYYUW\nixUl+hueWOfRpd8HzyMDLcXa4IE8uw4eBypPap3J6ijGU6fUahSfDkNlTUcSTuUQ\nMQJLeBl0l6v6AfHM/7ccq9EAozEEUIoKDXV1hbXsmQZE6TuUo7Luu/vqGoS9jXu9\nEsht+Xwm6rtjHQvjnkz0DoEAPXIMqWOrREYpWEdto2HB2yWFQ3vccMPeiksDUpmW\nTv9PnnRlAgMBAAECggEAETvWbcMhadt4+DhXMR7kV1JXlcAEKvb4ml+MCJm/MAgD\nTVl5PhFZjkEVy7g9LY2E+XaGteGWScMgVf/7Re3U207YIKmV2hXPnvTEWklFc92T\njTJCRAyx00MX/QEgXgakPawk23Kid+ImmzrF9u52cN4pAQKkBsVxJvsyWXxIPUQp\nvmDqqopPB0hoJ9lR3Zeby5aMPksOfO/YOzyuyuAFoJww7ESyTtsUOSskkeeXvm7u\niy2wfdsbXJHDZmJsprfscZ5+sqVnCB76Fd5JmoFGSlY6J+yJbcTSrp4wXaVnlylB\nm/+hOaPXKg9iI9k6NaAiZ7fozdx1MQwWr7yTa61EAQKBgQDowUBimUeLUhxOuYKE\nROCdkCRR1LnbI19xCQkm648Z4/Q4g6D4c6wCGZC4m1xk+cU5sj467XmBLhP9THZF\nNnATBRa+bVO/ktO85XHDHbAhfT2eOJs9i674Ug5Yx8vFAl8Ik90936R0wpf0zK5t\nCszVwDJmKecCLu6y+9Lf74cAZQKBgQDMCi0yeUNEhcRPNOaC61Gb15hzZTDGc/Dd\ng1EwZ3nixFV4otRJu35HDmFhHbFyMY67MYEYjfjq8+UFmbYZ8fzJdwuwFXhlNj8V\nCYDlqPipZ2Wh3SQIwbJSGhXQCAOgNnVBMIQm4IwwsS6BpWziPQmgiNyn00JJnir1\nK4TkvTBkAQKBgQCki3I0Aj6U3MCMWxNM5NCSM0Op4iReKlyfsY6ZyC/LUt7lURDs\ndAHnHiG0kIi6DeWDC2J5EEc0rtmM2ZBHD9wdZhyVFP7+0RMFWIObN5K7qil0gHon\nAWf5vzDLTLvek/WRP89JnaBKtwLsGgM5rUfv2McIeJkKbxlqySJkE5ayDQKBgDz/\n+d0yJasxtqvba+LOCVrnDLvLD9b0yJjg7n/jH6xs+ASV4ZOdizYhFXncT7WNHVfX\nh/nYUAemHN0cxDVjhCiS/5qIALN5kUhvy+pdJuI2eEr4+xHnHrGu/MBx9OuL/Ggd\n4hRhY2gXQIkf9Lp6dwtYf2dpIFM0BzG+7f8YlIQBAoGAP9VfMFsVH5xWFIVo6miK\nRsw5v+dwnOvuWj6WOJZmhXSpr9vUyjIpF/3rsj0XhQqgZVwiwoQ67T8+PedAiUxR\nQet4dtY5J6wALat+hBUY+31cWSMSM72GJJedcU2GsvAW8MhodEZS7oP4YeXLYjTu\nXSC+mnJIl3MYx3NnO6EGb48=\n-----END PRIVATE KEY-----\n",
    }),
  });
}

const db = getFirestore();
const FLEXSTREAM_BASE = "https://flexstream.blogspot.com/";

module.exports = async (req, res) => {
  const videoId = req.query.v;

  if (!videoId) {
    return res.redirect(302, FLEXSTREAM_BASE);
  }

  try {
    const snap = await db.collection('videos').doc(videoId).get();
    if (!snap.exists) return res.status(404).send(buildErrorHTML());
    return res.status(200).send(buildVideoHTML({ id: snap.id, ...snap.data() }, videoId));
  } catch (err) {
    console.error(err);
    return res.status(500).send(buildErrorHTML());
  }
};

function buildVideoHTML(video, videoId) {
  const title   = escHtml(video.title        || 'FlexStream Video');
  const thumb   = escHtml(video.thumbnailUrl || '');
  const cat     = escHtml(video.category     || 'Video');
  const desc    = cat + ' — FlexStream এ দেখুন';
  const destUrl = FLEXSTREAM_BASE.replace(/\/$/, '') + '/?v=' + encodeURIComponent(videoId);
  const pageUrl = 'https://flexstream-og.vercel.app/watch?v=' + videoId;

  const catColors = { Movie: '#4361ee', Anime: '#ffb400', Videos: '#e63946' };
  const color     = catColors[video.category] || '#06d6a0';

  return `<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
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
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;700;800&display=swap" rel="stylesheet">
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body{background:#050508;color:#f0f0f8;font-family:'DM Sans',sans-serif;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.card{width:100%;max-width:420px;text-align:center}
.logo{font-family:'Bebas Neue',sans-serif;font-size:38px;letter-spacing:3px;background:linear-gradient(130deg,#fff 30%,#ff6b6b);-webkit-background-clip:text;-webkit-text-fill-color:transparent;display:block;margin-bottom:22px}
.thumb-wrap{width:100%;aspect-ratio:16/9;border-radius:16px;overflow:hidden;background:#0f0f16;margin-bottom:16px;position:relative;border:1px solid #1e1e2e;box-shadow:0 8px 32px rgba(0,0,0,.6)}
.thumb-wrap img{width:100%;height:100%;object-fit:cover;display:block}
.play-ov{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:linear-gradient(to top,rgba(0,0,0,.5),transparent 60%)}
.play-btn{width:60px;height:60px;background:rgba(230,57,70,.9);border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 28px rgba(230,57,70,.6);animation:pulse 2s infinite}
@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(.92)}}
.vcat{display:inline-block;padding:4px 14px;border-radius:20px;font-size:10px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:10px;background:${color}22;color:${color};border:1px solid ${color}55}
.vtitle{font-size:19px;font-weight:700;line-height:1.4;color:#f0f0f8;margin-bottom:6px}
.vdesc{font-size:13px;color:#a0a0c0;margin-bottom:22px;line-height:1.5}
.btn-watch{display:flex;align-items:center;justify-content:center;gap:9px;padding:15px 24px;background:linear-gradient(135deg,#e63946,#ff6b6b);color:#fff;border-radius:50px;text-decoration:none;font-weight:800;font-size:15px;box-shadow:0 6px 24px rgba(230,57,70,.5);width:100%;transition:.2s}
.btn-watch:hover{transform:translateY(-2px);filter:brightness(1.1)}
.prog-wrap{margin-top:18px}
.prog-bar{height:3px;background:#1e1e2e;border-radius:3px;overflow:hidden;margin-bottom:8px}
.prog-fill{height:100%;background:linear-gradient(90deg,#e63946,#ff6b6b);border-radius:3px;width:0%}
.redir-note{font-size:11px;color:#5a5a7a}
@keyframes fadein{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.card{animation:fadein .4s ease}
</style>
</head>
<body>
<div class="card">
  <span class="logo">FlexStream</span>
  <div class="thumb-wrap">
    ${thumb ? `<img src="${thumb}" alt="${title}">` : '<div style="width:100%;height:100%;background:#1a1a26"></div>'}
    <div class="play-ov">
      <div class="play-btn">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>
      </div>
    </div>
  </div>
  <div class="vcat">${cat}</div>
  <div class="vtitle">${title}</div>
  <div class="vdesc">${desc}</div>
  <a class="btn-watch" href="${destUrl}">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
    এখনই দেখুন
  </a>
  <div class="prog-wrap">
    <div class="prog-bar"><div class="prog-fill" id="pf"></div></div>
    <div class="redir-note" id="rn">৩ সেকেন্ডে redirect হবে...</div>
  </div>
</div>
<script>
const D="${destUrl}",pf=document.getElementById('pf'),rn=document.getElementById('rn');
let e=0;const t=setInterval(()=>{e+=50;pf.style.width=Math.min(100,e/30)+'%';const s=Math.ceil((3000-e)/1000);if(s>0)rn.textContent=s+' সেকেন্ডে redirect হবে...';if(e>=3000){clearInterval(t);rn.textContent='Redirecting...';location.replace(D);}},50);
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
<style>*{box-sizing:border-box;margin:0;padding:0}body{background:#050508;color:#f0f0f8;font-family:sans-serif;min-height:100vh;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px}.i{font-size:56px;margin-bottom:14px}.h{font-size:20px;font-weight:700;margin-bottom:8px}.p{font-size:13px;color:#a0a0c0;margin-bottom:24px;line-height:1.7}a{padding:12px 24px;background:#13131c;border:1px solid #28283a;color:#f0f0f8;border-radius:50px;text-decoration:none;font-weight:700;font-size:13px}</style>
</head>
<body>
<div>
  <div class="i">🔍</div>
  <div class="h">ভিডিও পাওয়া যায়নি</div>
  <div class="p">এই ভিডিওটি সরানো হয়েছে<br>অথবা লিংকটি সঠিক নয়।</div>
  <a href="${FLEXSTREAM_BASE}">← FlexStream এ যান</a>
</div>
</body>
</html>`;
}

function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
