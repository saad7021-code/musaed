// إشعار «مساعد» اليومي — يعمل مجاناً من GitHub Actions (بلا Cloud Functions وبلا Blaze)
// ─────────────────────────────────────────────────────────────────────────────
// • يقرأ من Firestore: المستخدمين المفعّل لهم الإشعار، مهام «مواعيدي» اليوم، وآخر نسخة محفوظة من تقويم Google (calCache)
// • يرسل إشعاراً قصيراً واحداً عبر FCM HTTP v1 لأجهزة صاحب البيانات فقط
// • لا يكرر: علامة إرسال بتاريخ اليوم لكل مستخدم ولكل جهاز
// • يحذف رموز الأجهزة المنتهية
// • السجل: أعداد فقط — لا أسماء مواعيد ولا رموز أجهزة ولا معرّفات مستخدمين
// المصادقة: Workload Identity Federation من GitHub Actions دون مفتاح طويل العمر. لا مكتبات خارجية.
import { createSign } from 'node:crypto';

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'almusaed-ec0d2';
const APP_URL = 'https://saad7021-code.github.io/musaed/';
const TZ = 'Asia/Riyadh';
const DRY_RUN = /^(1|true|yes)$/i.test(process.env.DRY_RUN || '');
// نقاط النهاية (قابلة للتبديل في الاختبار المحلي فقط)
const TOKEN_URL = process.env.MUSAED_TOKEN_URL || 'https://oauth2.googleapis.com/token';
const FS = (process.env.MUSAED_FIRESTORE_BASE || 'https://firestore.googleapis.com') + `/v1/projects/${PROJECT_ID}/databases/(default)/documents`;
const FCM = (process.env.MUSAED_FCM_BASE || 'https://fcm.googleapis.com') + `/v1/projects/${PROJECT_ID}/messages:send`;
const NOW = process.env.MUSAED_TEST_NOW ? new Date(process.env.MUSAED_TEST_NOW) : new Date();

const stats = { users: 0, alreadySent: 0, empty: 0, devices: 0, sent: 0, failed: 0, removed: 0, errors: 0 };
const log = (...a) => console.log(...a);   // لا تُمرَّر إليه أي بيانات خاصة

/* ───────── المصادقة بحساب الخدمة (JWT RS256 ← رمز وصول) ───────── */
const b64u = b => Buffer.from(b).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
async function accessToken() {
  if (process.env.GOOGLE_ACCESS_TOKEN) return process.env.GOOGLE_ACCESS_TOKEN;
  const provider = process.env.WORKLOAD_IDENTITY_PROVIDER || '';
  const serviceAccount = process.env.SERVICE_ACCOUNT_EMAIL || '';
  const requestUrl = process.env.ACTIONS_ID_TOKEN_REQUEST_URL || '';
  const requestToken = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN || '';
  if (provider && serviceAccount && requestUrl && requestToken) {
    const audience = `//iam.googleapis.com/${provider}`;
    const oidcResponse = await fetch(`${requestUrl}&audience=${encodeURIComponent(audience)}`, {
      headers: { Authorization: `Bearer ${requestToken}` }
    });
    if (!oidcResponse.ok) throw new Error(`فشل الحصول على هوية GitHub (HTTP ${oidcResponse.status})`);
    const oidcToken = (await oidcResponse.json()).value;
    const stsResponse = await fetch('https://sts.googleapis.com/v1/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:token-exchange',
        audience,
        scope: 'https://www.googleapis.com/auth/cloud-platform',
        requested_token_type: 'urn:ietf:params:oauth:token-type:access_token',
        subject_token: oidcToken,
        subject_token_type: 'urn:ietf:params:oauth:token-type:jwt'
      })
    });
    if (!stsResponse.ok) throw new Error(`فشل تبادل هوية GitHub (HTTP ${stsResponse.status})`);
    const federatedToken = (await stsResponse.json()).access_token;
    const impersonateResponse = await fetch(
      `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${encodeURIComponent(serviceAccount)}:generateAccessToken`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${federatedToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scope: [
            'https://www.googleapis.com/auth/datastore',
            'https://www.googleapis.com/auth/firebase.messaging'
          ],
          lifetime: '3600s'
        })
      }
    );
    if (!impersonateResponse.ok) throw new Error(`فشل انتحال حساب الخدمة (HTTP ${impersonateResponse.status})`);
    return (await impersonateResponse.json()).accessToken;
  }
  let sa;
  try { sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON || ''); } catch { sa = null; }
  if (!sa || !sa.client_email || !sa.private_key) throw new Error('مصادقة Workload Identity Federation غير مهيأة');
  const iat = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64u(JSON.stringify({
    iss: sa.client_email, aud: TOKEN_URL, iat, exp: iat + 3600,
    scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging'
  }));
  const signer = createSign('RSA-SHA256'); signer.update(`${head}.${claim}`);
  const jwt = `${head}.${claim}.${b64u(signer.sign(sa.private_key))}`;
  const r = await fetch(TOKEN_URL, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) });
  if (!r.ok) throw new Error(`فشل الحصول على رمز الوصول (HTTP ${r.status})`);
  return (await r.json()).access_token;
}

/* ───────── Firestore REST ───────── */
let TOKEN = '';
async function api(method, url, body, timeoutMs = 20000) {
  const ac = new AbortController(); const t = setTimeout(() => ac.abort(), timeoutMs);
  try {
    const r = await fetch(url, { method, signal: ac.signal, headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    let j = null; try { j = await r.json(); } catch { }
    return { ok: r.ok, status: r.status, json: j };
  } finally { clearTimeout(t); }
}
function decode(v) {
  if (!v || typeof v !== 'object') return null;
  if ('stringValue' in v) return v.stringValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return v.timestampValue;
  if ('mapValue' in v) return fields(v.mapValue.fields || {});
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(decode);
  return null;
}
const fields = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, decode(v)]));
function encode(x) {
  if (x === null || x === undefined) return { nullValue: null };
  if (typeof x === 'string') return { stringValue: x };
  if (typeof x === 'boolean') return { booleanValue: x };
  if (typeof x === 'number') return Number.isInteger(x) ? { integerValue: String(x) } : { doubleValue: x };
  if (Array.isArray(x)) return { arrayValue: { values: x.map(encode) } };
  return { mapValue: { fields: Object.fromEntries(Object.entries(x).map(([k, v]) => [k, encode(v)])) } };
}
// تحديث حقول محددة فقط (updateMask) مع شرط اختياري على وقت آخر تعديل (منع التنفيذ المزدوج)
async function patch(path, obj, { updateTime } = {}) {
  const q = new URLSearchParams(); Object.keys(obj).forEach(k => q.append('updateMask.fieldPaths', k));
  if (updateTime) q.append('currentDocument.updateTime', updateTime);
  return api('PATCH', `${FS}/${path}?${q}`, { fields: Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, encode(v)])) });
}

/* ───────── نص الإشعار (منطق خالص) ───────── */
export function zoned(date, tz = TZ) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })
    .formatToParts(date).map(x => [x.type, x.value]));
  return { ymd: `${p.year}-${p.month}-${p.day}`, hm: `${p.hour === '24' ? '00' : p.hour}:${p.minute}` };
}
function fmtTime(hm) { let [h, m] = hm.split(':').map(Number); const ap = h < 12 ? 'ص' : 'م'; h = h % 12 || 12; return `${h}:${String(m).padStart(2, '0')} ${ap}`; }
const cut = (s, n = 40) => { s = String(s || '').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
export function buildDigest(data, today, nowMs, tz = TZ) {
  data = data || {};
  const items = [];
  const boxIds = new Set((data.boxes || []).filter(b => b && b.preset === 'appointments').map(b => b.id));
  for (const t of data.tasks || []) {
    if (!t || t.done || !boxIds.has(t.boxId)) continue;
    let ymd = t.date || '', hm = t.time || '';
    if (t.snoozedUntil) { const z = zoned(new Date(t.snoozedUntil), tz); ymd = z.ymd; hm = z.hm; }
    if (ymd === today) items.push({ title: t.title || 'موعد', hm });
  }
  const mine = new Set((data.tasks || []).filter(t => t && t.gcalId).map(t => t.gcalId));
  for (const e of (data.calCache && data.calCache.events) || []) {
    if (!e || e.mine || mine.has(e.id)) continue;
    if (e.allDay) { const s = String(e.start || '').slice(0, 10), en = String(e.end || '').slice(0, 10) || s; if (s <= today && (today < en || s === today)) items.push({ title: e.title || 'حدث', hm: '' }); }
    else { const z = zoned(new Date(e.start), tz); if (z.ymd === today) items.push({ title: e.title || 'حدث', hm: z.hm }); }
  }
  // تذكير قسط مهدي: يوم 28 من كل شهر، بالأشهر من أغسطس 2026، ما دامت الأقساط لم تكتمل
  let mahdiNote = '';
  const mb = (data.boxes || []).find(b => b && b.kind === 'mahdi');
  if (mb) {
    const ex = mb.extra || {};
    const total = Number(ex.total) || 24;
    let paid = Math.max(0, Math.min(total, Number(ex.paid) || 0));
    if (!ex.v2 && paid < 5) paid = 5; // تصحيح 2026-12-22 قبل أن يفتح التطبيق ويحفظه
    const dueDay = ex.v2 ? (Number(ex.dueDay) || 28) : 28;
    const [sy, sm] = String(ex.start || '2026-08').split('-').map(Number);
    if (paid < total) {
      const due = new Date(Date.UTC(sy, (sm - 1) + paid, dueDay));
      const dueYmd = due.toISOString().slice(0, 10);
      const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
      if (today === dueYmd) mahdiNote = ` · 🧾 اليوم قسط مهدي رقم ${paid + 1} من ${total} (${MONTHS[due.getUTCMonth()]} ${due.getUTCFullYear()})`;
    }
  }
  const ordered = [...items.filter(i => i.hm).sort((a, b) => a.hm.localeCompare(b.hm)), ...items.filter(i => !i.hm)];
  const calAt = data.calCache && data.calCache.at;
  const stale = !!(data.gcal && data.gcal.enabled) && (!calAt || nowMs - calAt > 36 * 3600e3);
  const note = stale ? (calAt ? ` (آخر مزامنة للتقويم ${zoned(new Date(calAt), tz).ymd})` : ' (التقويم لم يُزامن بعد)') : '';
  if (!ordered.length) return mahdiNote
    ? { count: 1, title: '🧾 قسط مهدي اليوم', body: mahdiNote.replace(/^ · /, '') + note }
    : { count: 0, title: '📅 مواعيد اليوم', body: 'لا مواعيد مسجلة اليوم' + note };
  const f = ordered[0];
  const first = f.hm ? `أول موعد ${fmtTime(f.hm)} ${cut(f.title)}` : `أول موعد: ${cut(f.title)} (طوال اليوم)`;
  return { count: ordered.length, title: '📅 مواعيد اليوم', body: `مواعيد اليوم: ${ordered.length} — ${first}` + mahdiNote + note };
}

/* ───────── الإرسال ───────── */
const INVALID = /UNREGISTERED|registration-token-not-registered|invalid-registration-token|NOT_FOUND/i;
async function sendOne(token, d) {
  const msg = { message: {
    token,
    data: { title: d.title, body: d.body, link: APP_URL + '#appointments', tag: 'musaed-daily' },   // رسالة بيانات: الـ Service Worker يعرضها ويفتح «مواعيدي»
    webpush: { headers: { Urgency: 'high', TTL: '21600' }, fcm_options: { link: APP_URL + '#appointments' } }
  } };
  const r = await api('POST', FCM, msg);
  if (r.ok) return 'ok';
  const st = r.json?.error?.status || '', det = JSON.stringify(r.json?.error?.details || '');
  if (r.status === 404 || INVALID.test(st + ' ' + det) || (r.status === 400 && /token/i.test(r.json?.error?.message || ''))) return 'invalid';
  return 'fail';
}

async function processUser(docName, settingsDoc, today) {
  const uid = docName.split('/').pop();
  const s = fields(settingsDoc.fields);
  if (s.lastSentDate === today) { stats.alreadySent++; return; }

  // حجز اليوم لهذا المستخدم (شرط وقت التعديل يمنع تشغيلين متزامنين من الإرسال مرتين)
  if (!DRY_RUN) {
    const c = await patch(`notifySettings/${uid}`, { lastSentDate: today }, { updateTime: settingsDoc.updateTime });
    if (!c.ok) { stats.alreadySent++; return; }
  }
  const prev = s.lastSentDate || '';
  try {
    const u = await api('GET', `${FS}/users/${uid}`);
    let data = {};
    if (u.ok) { try { data = JSON.parse(fields(u.json.fields).json || '{}'); } catch { data = {}; } }
    const d = buildDigest(data, today, NOW.getTime());
    if (!d.count && s.sendEmpty === false) {
      stats.empty++;
      if (!DRY_RUN) await patch(`notifySettings/${uid}`, { lastResult: { date: today, skipped: 'empty', at: Date.now() } });
      return;
    }
    const dv = await api('GET', `${FS}/users/${uid}/devices?pageSize=50`);
    const devices = (dv.json?.documents || []).map(x => ({ path: x.name.split('/documents/')[1], ...fields(x.fields) }));
    let sent = 0, failed = 0, removed = 0;
    for (const dev of devices) {
      stats.devices++;
      if (dev.lastSentDate === today) continue;                    // هذا الجهاز استلم اليوم
      if (!dev.token) continue;
      if (DRY_RUN) { sent++; continue; }
      const res = await sendOne(dev.token, d);
      if (res === 'ok') { sent++; await patch(dev.path, { lastSentDate: today }); }
      else if (res === 'invalid') { removed++; await api('DELETE', `${FS}/${dev.path}`); }
      else failed++;
    }
    stats.sent += sent; stats.failed += failed; stats.removed += removed;
    if (!DRY_RUN) {
      // إذا لم يصل شيء بسبب فشل مؤقت: نفك حجز اليوم ليعيد التشغيل التالي المحاولة (والأجهزة المستلمة لا تتكرر)
      if (!sent && failed) await patch(`notifySettings/${uid}`, { lastSentDate: prev });
      await patch(`notifySettings/${uid}`, { lastResult: { date: today, sent, failed, removed, at: Date.now() } });
    }
  } catch (e) {
    stats.errors++;
    if (!DRY_RUN) await patch(`notifySettings/${uid}`, { lastSentDate: prev }).catch(() => { });
  }
}

async function main() {
  const today = zoned(NOW).ymd;
  log(`مساعد: بدء الإرسال اليومي — ${today} (Asia/Riyadh)${DRY_RUN ? ' — تجربة بلا إرسال' : ''}`);
  TOKEN = await accessToken();
  const q = await api('POST', `${FS}:runQuery`, { structuredQuery: {
    from: [{ collectionId: 'notifySettings' }],
    where: { fieldFilter: { field: { fieldPath: 'enabled' }, op: 'EQUAL', value: { booleanValue: true } } } } }, 30000);
  if (!q.ok) throw new Error(`تعذّرت قراءة إعدادات الإشعار (HTTP ${q.status}) — راجع صلاحيات حساب الخدمة`);
  const docs = (q.json || []).filter(x => x.document).map(x => x.document);
  stats.users = docs.length;
  for (const d of docs) await processUser(d.name, d, today);
  log(`المستخدمون المفعّل لهم: ${stats.users} · أُرسل مسبقاً اليوم: ${stats.alreadySent} · يوم فارغ بلا إرسال: ${stats.empty}`);
  log(`الأجهزة: ${stats.devices} · ${DRY_RUN ? 'سيُرسل إلى' : 'نجح'}: ${stats.sent} · فشل: ${stats.failed} · رموز منتهية حُذفت: ${stats.removed} · أخطاء: ${stats.errors}`);
  if (stats.errors || (stats.failed && !stats.sent)) process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(e => { console.log('فشل التشغيل: ' + (e && e.message ? e.message : 'خطأ غير معروف')); process.exitCode = 1; });
}
