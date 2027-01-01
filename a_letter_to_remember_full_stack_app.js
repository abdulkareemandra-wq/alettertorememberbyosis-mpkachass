/**
 * A LETTER TO REMEMBER - OSIS SMP Al-Chasanah
 * Arsitektur Full-Stack Terpadu (Node.js + HTTP/Express-style Native Server + SQLite/JSON Database + Liquid Glass Frontend)
 * Tema: Appreciation, Reflection, and Hope
 * Zona Waktu Utama: Asia/Jakarta (WIB)
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { URL } = require('url');

// ============================================================================
// KONFIGURASI DIREKTORI & DATABASE PERSISTEN
// ============================================================================
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// ============================================================================
// MASTER DATA RESMI 40 ANGGOTA (TIDAK DIUBAH EJAAN / NAMA PANGGILAN)
// ============================================================================
const CORE_TEAM = [
  {
    id: 'core-1',
    name: 'SHAKIRA ANABEL AKHYAR',
    role: 'Tim Inti',
    position: 'Ketua OSIS',
    rank: 1,
    assignedRecipients: [
      'RAIHAN SYABIL HERMANTO',
      'NAYLA NUR AFIFAH',
      'NAYLA PUTRI ZILDJIAN',
      'AJUN DWI AIRLANGGA PRASOJO',
      'MUHAMAD IHSAN MUHAROM'
    ]
  },
  {
    id: 'core-2',
    name: 'BELLAUDHIA ACHRA FAIZAH NOORFA',
    role: 'Tim Inti',
    position: 'Bendahara 1',
    rank: 2,
    assignedRecipients: [
      'ADISTIA INDIRA KAMANIA',
      'VEROLAND GANDI LUBIS',
      'PURWA ARIYA LAKSANA',
      'DINDA PADMARIYANTI YUWONO',
      'ADAM MUBAROK MUHAMMAD'
    ]
  },
  {
    id: 'core-3',
    name: 'ZEIN RUBY VOTIA DAHLAN',
    role: 'Tim Inti',
    position: 'Wakil Ketua OSIS',
    rank: 3,
    assignedRecipients: [
      'NAJWA GHASSANI ELEANOR',
      'QUEENA ZAHIN',
      'SYAHILA CINTA APRILIANI',
      'ARKAYLA NABILA SYAHPUTRA',
      'MAHARDHIKA SABIL HIDAYAT'
    ]
  },
  {
    id: 'core-4',
    name: 'FARHAN MAULA IBRAHIM',
    role: 'Tim Inti',
    position: 'Sekretaris 1',
    rank: 4,
    assignedRecipients: [
      'MEYSA ARIQA FATIN',
      'QUINN AQILAH YASMIN',
      'SALSABILA ZELLDA MISFIR',
      'AQILAH KHANSA QORIONA',
      'ASILAH SHOFA SHOFWATUNNISA'
    ]
  },
  {
    id: 'core-5',
    name: 'VIOLIN ALEENA ANDANI',
    role: 'Tim Inti',
    position: 'Sekretaris 2',
    rank: 5,
    assignedRecipients: [
      'ADELIA VIDYARI PUTRI',
      'DANENDRA WIJAYA',
      'RAISHA SYALWA RAIHANAH',
      'LEORA NAFEEZA UTAMA',
      'SYAFIRA RUDY'
    ]
  },
  {
    id: 'core-6',
    name: 'ANDHARA KIRANA DEWI',
    role: 'Tim Inti',
    position: 'Bendahara 2',
    rank: 6,
    assignedRecipients: [
      'DHEANDRA AULIA KIRANA',
      'SAFA AIRA',
      'CHERLINE ISFAUZIHAR ALI\'AN',
      'FAIZ AZZAM AUFA'
    ]
  },
  {
    id: 'core-7',
    name: 'ZEEVANKA NINDYA MAHIRA SUBALAKASANA',
    role: 'Tim Inti',
    position: 'Ketua MPK',
    rank: 7,
    assignedRecipients: [
      'SERGIO AL FARRO',
      'NAYRA RISHANDA WIBOWO',
      'ALMEERA RIZQIKA DENASTRI',
      'MAZEL ARSYA IBRAHIM'
    ]
  }
];

const REGULAR_MEMBERS_NAMES = [
  'SAFA AIRA',
  'ALMEERA RIZQIKA DENASTRI',
  'DINDA PADMARIYANTI YUWONO',
  'NAYLA PUTRI ZILDJIAN',
  'SYAHILA CINTA APRILIANI',
  'RAISHA SYALWA RAIHANAH',
  'DANENDRA WIJAYA',
  'QUINN AQILAH YASMIN',
  'NAYLA NUR AFIFAH',
  'ADISTIA INDIRA KAMANIA',
  'ADAM MUBAROK MUHAMMAD',
  'MEYSA ARIQA FATIN',
  'MUHAMAD IHSAN MUHAROM',
  'SYAFIRA RUDY',
  'NAJWA GHASSANI ELEANOR',
  'PURWA ARIYA LAKSANA',
  'ADELIA VIDYARI PUTRI',
  'SALSABILA ZELLDA MISFIR',
  'MAZEL ARSYA IBRAHIM',
  'QUEENA ZAHIN',
  'LEORA NAFEEZA UTAMA',
  'DHEANDRA AULIA KIRANA',
  'SERGIO AL FARRO',
  'RAIHAN SYABIL HERMANTO',
  'AQILAH KHANSA QORIONA',
  'FAIZ AZZAM AUFA',
  'VEROLAND GANDI LUBIS',
  'MAHARDHIKA SABIL HIDAYAT',
  'ASILAH SHOFA SHOFWATUNNISA',
  'NAYRA RISHANDA WIBOWO',
  'AJUN DWI AIRLANGGA PRASOJO',
  'CHERLINE ISFAUZIHAR ALI\'AN',
  'ARKAYLA NABILA SYAHPUTRA'
];

const REGULAR_MEMBERS = REGULAR_MEMBERS_NAMES.map((name, idx) => ({
  id: `reg-${idx + 1}`,
  name,
  role: 'Anggota Reguler',
  position: 'Anggota OSIS',
  rank: null,
  assignedRecipients: []
}));

const ALL_40_MEMBERS = [...CORE_TEAM, ...REGULAR_MEMBERS];

// ============================================================================
// UTILITAS KEAMANAN (PASSWORD HASHING + SESSION TOKEN SERVER-SIDE)
// ============================================================================
function hashSecret(secret, salt = null) {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, usedSalt, 64).toString('hex');
  return `${usedSalt}:${derived}`;
}

function verifySecret(secret, storedHash) {
  try {
    const [salt, originalHex] = storedHash.split(':');
    if (!salt || !originalHex) return false;
    const derivedBuf = crypto.scryptSync(secret, salt, 64);
    const originalBuf = Buffer.from(originalHex, 'hex');
    if (derivedBuf.length !== originalBuf.length) return false;
    return crypto.timingSafeEqual(derivedBuf, originalBuf);
  } catch (err) {
    return false;
  }
}

function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

function nowJakartaIsoString() {
  // Mengembalikan string waktu saat ini dalam konteks Asia/Jakarta (+07:00)
  const formatter = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
  return formatter.format(new Date()).replace(' ', 'T') + '+07:00';
}

function parseJakartaDateToMs(dateStr) {
  if (!dateStr) return null;
  // Jika belum ada offset zona waktu, perlakukan sebagai Asia/Jakarta (+07:00)
  let normalized = dateStr.trim();
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(normalized)) {
    normalized += ':00+07:00';
  } else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(normalized)) {
    normalized += '+07:00';
  }
  const parsed = Date.parse(normalized);
  return Number.isNaN(parsed) ? null : parsed;
}

// ============================================================================
// INISIALISASI & PERSISTENSI DATABASE
// ============================================================================
function createInitialDatabase() {
  return {
    adminAuth: {
      // Kode akses awal: "zein" di-hash menggunakan scrypt + salt acak di sisi server
      passwordHash: hashSecret('zein'),
      updatedAt: new Date().toISOString()
    },
    settings: {
      programName: 'A LETTER TO REMEMBER',
      organizationName: 'OSIS SMP Al-Chasanah',
      schoolName: 'SMP Al-Chasanah',
      themeTagline: 'Appreciation, Reflection, and Hope',
      welcomeQuote:
        'Setiap perjalanan memiliki cerita. Setiap orang meninggalkan kesan, dan setiap kontribusi layak untuk dihargai.\nA Letter to Remember hadir sebagai ruang bagi kita untuk menyampaikan hal-hal yang mungkin belum sempat diucapkan, mengapresiasi satu sama lain, serta menyimpan harapan untuk perjalanan OSIS berikutnya.\nKarena terkadang, sebuah tulisan sederhana bisa menjadi sesuatu yang berarti untuk dikenang.',
      purposeText:
        'Program ini menjadi wadah hangat bagi seluruh anggota OSIS dan Tim Inti untuk saling mengapresiasi kontribusi serta karakter positif, merumuskan harapan perkembangan individu dan organisasi di semester 2, menyampaikan kesan, pesan, kritik, serta saran secara santun, dan mengabadikan cerita sederhana yang membekas.',
      // Target awal 5 Januari 2027 pukul 08:00 WIB (dapat diubah kapan saja oleh Admin)
      releaseSchedule: {
        openAt: '2027-01-05T08:00:00+07:00',
        timezone: 'Asia/Jakarta',
        forceClosed: false,
        forceOpen: false,
        announcementNote:
          'Surat-surat A Letter to Remember sedang disiapkan agar dapat dibaca bersama pada waktu rilis resmi.'
      },
      // Logo custom opsional (data URL atau URL gambar yang diunggah/diatur admin)
      logos: {
        schoolLogoUrl: '',
        osisLogoUrl: ''
      }
    },
    // Draf / status pengisian per pengisi (berdasarkan nama lengkap persis)
    submissionsStatus: {},
    // Seluruh respons tersimpan
    responses: [],
    // Pernyataan kolektif Tim Inti (Apresiasi Positif & Harapan Semester 2 untuk setiap anggota reguler, dirangkum tanpa atribusi pribadi)
    coreCollectiveStatements: {},
    // Riwayat perubahan penting untuk audit admin
    auditLogs: [
      {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        actor: 'Sistem',
        action: 'Inisialisasi Database',
        detail: 'Database A Letter to Remember OSIS SMP Al-Chasanah diinisialisasi dengan 40 anggota resmi.'
      }
    ]
  };
}

function loadDatabase() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initial = createInitialDatabase();
      saveDatabase(initial);
      return initial;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    const base = createInitialDatabase();
    return {
      ...base,
      ...parsed,
      settings: {
        ...base.settings,
        ...(parsed.settings || {}),
        releaseSchedule: {
          ...base.settings.releaseSchedule,
          ...((parsed.settings && parsed.settings.releaseSchedule) || {})
        },
        logos: {
          ...base.settings.logos,
          ...((parsed.settings && parsed.settings.logos) || {})
        }
      },
      adminAuth: {
        ...base.adminAuth,
        ...(parsed.adminAuth || {})
      },
      submissionsStatus: parsed.submissionsStatus || {},
      responses: Array.isArray(parsed.responses) ? parsed.responses : [],
      coreCollectiveStatements: parsed.coreCollectiveStatements || {},
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : base.auditLogs
    };
  } catch (err) {
    console.error('Gagal membaca database, membuat database baru:', err);
    const initial = createInitialDatabase();
    saveDatabase(initial);
    return initial;
  }
}

function saveDatabase(db) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
  } catch (err) {
    console.error('Gagal menyimpan database:', err);
    throw err;
  }
}

let db = loadDatabase();

// Sesi admin aktif di memori server (token -> { createdAt, expiresAt })
const activeAdminSessions = new Map();
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 jam

function isAdminAuthorized(req) {
  const authHeader = req.headers['authorization'] || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return false;
  const session = activeAdminSessions.get(token);
  if (!session) return false;
  if (Date.now() > session.expiresAt) {
    activeAdminSessions.delete(token);
    return false;
  }
  return true;
}

function addAuditLog(actor, action, detail) {
  db.auditLogs.unshift({
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    actor,
    action,
    detail
  });
  if (db.auditLogs.length > 500) {
    db.auditLogs = db.auditLogs.slice(0, 500);
  }
}

function getMemberByName(name) {
  return ALL_40_MEMBERS.find((m) => m.name === name) || null;
}

function getReleaseStatus(schedule = db.settings.releaseSchedule) {
  const nowMs = Date.now();
  const openAtMs = parseJakartaDateToMs(schedule.openAt);
  let isOpen = false;
  let reason = 'Menunggu jadwal pembukaan.';

  if (schedule.forceClosed) {
    isOpen = false;
    reason = 'Akses hasil sedang ditutup sementara oleh Admin.';
  } else if (schedule.forceOpen) {
    isOpen = true;
    reason = 'Akses hasil dibuka oleh Admin.';
  } else if (openAtMs !== null && nowMs >= openAtMs) {
    isOpen = true;
    reason = 'Jadwal rilis telah tercapai.';
  } else {
    isOpen = false;
    reason = 'Belum memasuki waktu rilis resmi.';
  }

  return {
    isOpen,
    reason,
    openAt: schedule.openAt,
    openAtMs,
    nowMs,
    timezone: 'Asia/Jakarta',
    forceClosed: Boolean(schedule.forceClosed),
    forceOpen: Boolean(schedule.forceOpen),
    announcementNote: schedule.announcementNote || ''
  };
}

function computeAdminStats() {
  const totalMembers = ALL_40_MEMBERS.length; // 40
  const totalCore = CORE_TEAM.length; // 7
  const totalRegular = REGULAR_MEMBERS.length; // 33

  const submittedSet = new Set();
  for (const member of ALL_40_MEMBERS) {
    const statusObj = db.submissionsStatus[member.name];
    if (statusObj && statusObj.submitted) {
      submittedSet.add(member.name);
    }
  }

  const completedCount = submittedSet.size;
  const pendingCount = totalMembers - completedCount;
  const completionPercentage = totalMembers > 0 ? Math.round((completedCount / totalMembers) * 1000) / 10 : 0;
  const totalResponses = db.responses.length;

  const memberStatuses = ALL_40_MEMBERS.map((member) => {
    const st = db.submissionsStatus[member.name] || {
      submitted: false,
      draftSavedAt: null,
      submittedAt: null,
      completedRecipientsCount: 0
    };
    const requiredCount =
      member.role === 'Tim Inti' ? member.assignedRecipients.length : CORE_TEAM.length;
    const responseCountFromSender = db.responses.filter((r) => r.senderName === member.name).length;

    return {
      id: member.id,
      name: member.name,
      role: member.role,
      position: member.position,
      rank: member.rank,
      assignedRecipients: member.assignedRecipients,
      requiredCount,
      completedRecipientsCount: st.completedRecipientsCount || 0,
      responseCountFromSender,
      submitted: Boolean(st.submitted),
      draftSavedAt: st.draftSavedAt || null,
      submittedAt: st.submittedAt || null
    };
  });

  return {
    totalMembers,
    totalCore,
    totalRegular,
    completedCount,
    pendingCount,
    completionPercentage,
    totalResponses,
    memberStatuses
  };
}

// ============================================================================
// PARSER BODY REQUEST & RESPON JSON
// ============================================================================
function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString('utf8');
      if (body.length > 5 * 1024 * 1024) {
        reject(new Error('Payload terlalu besar'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(new Error('Format JSON tidak valid'));
      }
    });
    req.on('error', (err) => reject(err));
  });
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(payload));
}

function sendHtml(res, htmlContent) {
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(htmlContent);
}

// ============================================================================
// TEMPLATE HTML FRONTEND (LIQUID GLASS UI + 3 HALAMAN TERINTEGRASI)
// ============================================================================
const FRONTEND_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>A Letter to Remember — OSIS SMP Al-Chasanah</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-cream: #f8f5ec;
      --bg-cream-2: #f1ead8;
      --glass-white: rgba(255, 255, 255, 0.68);
      --glass-white-strong: rgba(255, 255, 255, 0.86);
      --glass-green: rgba(21, 128, 61, 0.11);
      --glass-gold: rgba(234, 179, 8, 0.16);
      --glass-border: rgba(255, 255, 255, 0.78);
      --glass-border-subtle: rgba(20, 83, 45, 0.14);
      --green-900: #14532d;
      --green-800: #166534;
      --green-700: #15803d;
      --green-600: #16a34a;
      --green-100: #dcfce7;
      --gold-600: #ca8a04;
      --gold-500: #eab308;
      --gold-100: #fef9c3;
      --text-main: #132a1d;
      --text-muted: #4b6354;
      --danger: #b91c1c;
      --danger-bg: #fee2e2;
      --shadow-glass: 0 12px 36px -8px rgba(20, 83, 45, 0.12), 0 4px 14px -4px rgba(202, 138, 4, 0.08);
      --shadow-float: 0 20px 50px -12px rgba(20, 83, 45, 0.18);
      --radius-xl: 28px;
      --radius-lg: 20px;
      --radius-md: 14px;
      --radius-sm: 10px;
      --transition: all 0.28s cubic-bezier(0.22, 1, 0.36, 1);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      color: var(--text-main);
      background:
        radial-gradient(circle at 12% 10%, rgba(22, 163, 74, 0.16), transparent 42%),
        radial-gradient(circle at 88% 16%, rgba(234, 179, 8, 0.18), transparent 44%),
        radial-gradient(circle at 50% 92%, rgba(21, 128, 61, 0.12), transparent 50%),
        linear-gradient(160deg, var(--bg-cream) 0%, var(--bg-cream-2) 100%);
      min-height: 100vh;
      line-height: 1.6;
      overflow-x: hidden;
    }

    h1, h2, h3, h4, .brand-font {
      font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
    }

    /* Liquid Glass Surfaces */
    .glass-panel {
      background: var(--glass-white);
      backdrop-filter: blur(18px) saturate(145%);
      -webkit-backdrop-filter: blur(18px) saturate(145%);
      border: 1px solid var(--glass-border);
      box-shadow: var(--shadow-glass);
      border-radius: var(--radius-xl);
      transition: var(--transition);
    }

    .glass-card {
      background: var(--glass-white-strong);
      backdrop-filter: blur(14px) saturate(135%);
      -webkit-backdrop-filter: blur(14px) saturate(135%);
      border: 1px solid var(--glass-border-subtle);
      box-shadow: 0 6px 22px -6px rgba(20, 83, 45, 0.08);
      border-radius: var(--radius-lg);
      transition: var(--transition);
    }

    .glass-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-float);
      border-color: rgba(21, 128, 61, 0.28);
    }

    /* Top Navigation */
    .topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      backdrop-filter: blur(20px) saturate(150%);
      -webkit-backdrop-filter: blur(20px) saturate(150%);
      background: rgba(255, 255, 255, 0.75);
      border-bottom: 1px solid rgba(20, 83, 45, 0.12);
    }

    .topbar-inner {
      max-width: 1240px;
      margin: 0 auto;
      padding: 12px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      flex-wrap: wrap;
    }

    .nav-group {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .nav-btn {
      appearance: none;
      border: 1px solid transparent;
      background: rgba(255, 255, 255, 0.6);
      color: var(--text-main);
      padding: 9px 15px;
      border-radius: 999px;
      font-size: 0.88rem;
      font-weight: 500;
      cursor: pointer;
      transition: var(--transition);
      display: inline-flex;
      align-items: center;
      gap: 7px;
    }

    .nav-btn:hover {
      background: var(--green-100);
      color: var(--green-900);
      transform: translateY(-1px);
    }

    .nav-btn.active {
      background: linear-gradient(135deg, var(--green-700), var(--green-900));
      color: #ffffff;
      box-shadow: 0 6px 18px -4px rgba(21, 128, 61, 0.45);
    }

    .nav-btn.admin-pill {
      border-color: rgba(202, 138, 4, 0.35);
      background: rgba(254, 249, 195, 0.65);
      color: #713f12;
    }

    .nav-btn.admin-pill.active {
      background: linear-gradient(135deg, #14532d, #854d0e);
      color: #fff;
      border-color: transparent;
    }

    /* Buttons */
    .btn {
      appearance: none;
      border: none;
      border-radius: var(--radius-md);
      padding: 11px 18px;
      font-size: 0.92rem;
      font-weight: 600;
      cursor: pointer;
      transition: var(--transition);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none;
    }

    .btn-primary {
      background: linear-gradient(135deg, var(--green-600), var(--green-800));
      color: #ffffff;
      box-shadow: 0 8px 20px -6px rgba(21, 128, 61, 0.5);
    }

    .btn-primary:hover:not(:disabled) {
      transform: translateY(-1.5px);
      box-shadow: 0 12px 24px -6px rgba(21, 128, 61, 0.6);
    }

    .btn-gold {
      background: linear-gradient(135deg, #facc15, var(--gold-600));
      color: #1c1917;
      box-shadow: 0 8px 20px -6px rgba(202, 138, 4, 0.45);
    }

    .btn-gold:hover:not(:disabled) {
      transform: translateY(-1.5px);
    }

    .btn-secondary {
      background: rgba(255, 255, 255, 0.85);
      color: var(--green-900);
      border: 1px solid rgba(20, 83, 45, 0.2);
    }

    .btn-secondary:hover:not(:disabled) {
      background: var(--green-100);
    }

    .btn-danger {
      background: #fee2e2;
      color: #991b1b;
      border: 1px solid #fca5a5;
    }

    .btn-danger:hover:not(:disabled) {
      background: #fecaca;
    }

    .btn-sm {
      padding: 7px 12px;
      font-size: 0.82rem;
      border-radius: var(--radius-sm);
    }

    /* Layout Container */
    .container {
      max-width: 1240px;
      margin: 0 auto;
      padding: 28px 20px 64px;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 11px;
      border-radius: 999px;
      font-size: 0.76rem;
      font-weight: 600;
      letter-spacing: 0.01em;
    }

    .badge-green {
      background: var(--green-100);
      color: var(--green-900);
      border: 1px solid rgba(21, 128, 61, 0.25);
    }

    .badge-gold {
      background: var(--gold-100);
      color: #854d0e;
      border: 1px solid rgba(202, 138, 4, 0.3);
    }

    .badge-neutral {
      background: rgba(255, 255, 255, 0.75);
      color: var(--text-muted);
      border: 1px solid rgba(20, 83, 45, 0.14);
    }

    /* Form Controls */
    label {
      display: block;
      font-size: 0.88rem;
      font-weight: 600;
      color: var(--green-900);
      margin-bottom: 6px;
    }

    select, input[type="text"], input[type="password"], input[type="datetime-local"], textarea {
      width: 100%;
      padding: 11px 14px;
      border-radius: var(--radius-md);
      border: 1px solid rgba(20, 83, 45, 0.2);
      background: rgba(255, 255, 255, 0.88);
      color: var(--text-main);
      font-family: inherit;
      font-size: 0.92rem;
      transition: var(--transition);
    }

    select:focus, input:focus, textarea:focus {
      outline: none;
      border-color: var(--green-600);
      box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.16);
      background: #ffffff;
    }

    textarea {
      min-height: 105px;
      resize: vertical;
    }

    /* Progress Bar */
    .progress-track {
      width: 100%;
      height: 10px;
      background: rgba(20, 83, 45, 0.1);
      border-radius: 999px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--green-600), var(--gold-500));
      border-radius: 999px;
      transition: width 0.35s ease;
    }

    /* Toast / Modal Message Box */
    .toast-stack {
      position: fixed;
      bottom: 22px;
      right: 22px;
      z-index: 100;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 380px;
    }

    .toast {
      padding: 13px 16px;
      border-radius: var(--radius-md);
      backdrop-filter: blur(14px);
      background: rgba(20, 83, 45, 0.94);
      color: #fff;
      font-size: 0.88rem;
      box-shadow: var(--shadow-float);
      animation: fadeSlideUp 0.25s ease;
    }

    .toast.error {
      background: rgba(153, 27, 27, 0.95);
    }

    .toast.warn {
      background: rgba(133, 77, 14, 0.95);
    }

    @keyframes fadeSlideUp {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(19, 42, 29, 0.45);
      backdrop-filter: blur(6px);
      display: none;
      align-items: center;
      justify-content: center;
      z-index: 90;
      padding: 18px;
    }

    .modal-backdrop.open {
      display: flex;
    }

    .modal-box {
      width: 100%;
      max-width: 520px;
      padding: 24px;
      background: rgba(255, 255, 255, 0.95);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-float);
      border: 1px solid var(--glass-border);
    }

    /* Admin Layout */
    .admin-layout {
      display: grid;
      grid-template-columns: 255px 1fr;
      gap: 22px;
      align-items: start;
    }

    .admin-sidebar {
      padding: 16px;
      position: sticky;
      top: 78px;
    }

    .admin-menu-btn {
      width: 100%;
      text-align: left;
      padding: 10px 13px;
      border-radius: var(--radius-sm);
      border: none;
      background: transparent;
      color: var(--text-main);
      font-size: 0.88rem;
      font-weight: 500;
      cursor: pointer;
      transition: var(--transition);
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 4px;
    }

    .admin-menu-btn:hover {
      background: var(--green-100);
      color: var(--green-900);
    }

    .admin-menu-btn.active {
      background: linear-gradient(135deg, var(--green-700), var(--green-900));
      color: #fff;
      font-weight: 600;
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
      gap: 14px;
      margin-bottom: 20px;
    }

    .kpi-card {
      padding: 18px;
    }

    .kpi-value {
      font-size: 1.75rem;
      font-weight: 700;
      color: var(--green-900);
      margin-top: 4px;
    }

    .table-wrap {
      overflow-x: auto;
      border-radius: var(--radius-md);
      border: 1px solid rgba(20, 83, 45, 0.14);
      background: rgba(255, 255, 255, 0.78);
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.86rem;
    }

    th, td {
      padding: 11px 13px;
      text-align: left;
      border-bottom: 1px solid rgba(20, 83, 45, 0.09);
      vertical-align: top;
    }

    th {
      background: rgba(220, 252, 231, 0.65);
      color: var(--green-900);
      font-weight: 600;
      white-space: nowrap;
    }

    /* Print Styling */
    @media print {
      .topbar, .no-print, .toast-stack, .modal-backdrop {
        display: none !important;
      }
      body {
        background: #fff !important;
      }
      .glass-panel, .glass-card {
        box-shadow: none !important;
        border: 1px solid #d1d5db !important;
        background: #fff !important;
      }
    }

    @media (max-width: 900px) {
      .admin-layout {
        grid-template-columns: 1fr;
      }
      .admin-sidebar {
        position: static;
      }
    }
  </style>
</head>
<body>
  <!-- TOP NAVIGATION BAR -->
  <header class="topbar">
    <div class="topbar-inner">
      <div style="display:flex;align-items:center;gap:12px;">
        <div id="headerLogos" style="display:flex;align-items:center;gap:8px;"></div>
        <div>
          <div class="brand-font" style="font-weight:700;font-size:1rem;color:var(--green-900);line-height:1.15;">
            A LETTER TO REMEMBER
          </div>
          <div style="font-size:0.75rem;color:var(--text-muted);">
            OSIS SMP Al-Chasanah • Appreciation, Reflection &amp; Hope
          </div>
        </div>
      </div>

      <nav class="nav-group" aria-label="Navigasi Utama">
        <button class="nav-btn active" id="nav-member" onclick="switchPage('member')">
          1. Website Anggota
        </button>
        <button class="nav-btn" id="nav-results" onclick="switchPage('results')">
          2. Lihat Hasil
        </button>
        <button class="nav-btn admin-pill" id="nav-admin" onclick="switchPage('admin')">
          3. Admin / Developer
        </button>
      </nav>
    </div>
  </header>

  <main class="container" id="appRoot">
    <!-- Konten halaman dirender dinamis oleh JavaScript -->
  </main>

  <!-- TOAST CONTAINER -->
  <div class="toast-stack" id="toastStack"></div>

  <!-- CUSTOM MODAL -->
  <div class="modal-backdrop" id="customModal">
    <div class="modal-box" id="modalBox"></div>
  </div>

  <script>
    // ========================================================================
    // STATE GLOBAL APLIKASI SISI KLIEN
    // ========================================================================
    const state = {
      activePage: 'member', // 'member' | 'results' | 'admin'
      meta: null,           // { members, coreTeam, regularMembers, settings, releaseStatus }
      memberStep: 'opening', // 'opening' | 'identity' | 'form' | 'review' | 'done'
      selectedSenderName: '',
      recipientIndex: 0,
      // Draft per penerima: { [recipientName]: { appreciation, hope, impression, story } }
      draftsByRecipient: {},
      // Draft kolektif Tim Inti per penerima reguler: { [recipientName]: { collectiveAppreciation, collectiveHope } }
      collectiveDrafts: {},
      // Admin state
      adminToken: sessionStorage.getItem('altr_admin_token') || '',
      adminSection: 'dashboard',
      adminOverview: null,
      adminSearch: '',
      adminRoleFilter: 'ALL',
      adminCategoryFilter: 'ALL',
      adminRecipientFilter: 'ALL',
      adminSenderFilter: 'ALL',
      // Results page state
      selectedViewerName: '',
      viewerResultData: null,
      countdownTimer: null
    };

    // ========================================================================
    // KOMPONEN LOGO ILUSTRATIF BAWAAN (DENGAN LABEL JELAS BUKAN KLAIM RESMI)
    // ========================================================================
    function renderLogoPair(size = 38, showIllustrativeNote = false) {
      const schoolCustom = state.meta?.settings?.logos?.schoolLogoUrl;
      const osisCustom = state.meta?.settings?.logos?.osisLogoUrl;

      const schoolSvg = schoolCustom
        ? \`<img src="\${escapeHtml(schoolCustom)}" alt="Logo SMP Al-Chasanah" style="width:\${size}px;height:\${size}px;border-radius:12px;object-fit:cover;border:1px solid rgba(20,83,45,0.2);" onerror="this.style.display='none'">\`
        : \`<svg width="\${size}" height="\${size}" viewBox="0 0 48 48" fill="none" aria-label="Emblem Ilustratif SMP Al-Chasanah">
            <rect x="2" y="2" width="44" height="44" rx="14" fill="url(#schoolGrad)" stroke="#14532d" stroke-width="1.5"/>
            <path d="M24 10L37 16.5L24 23L11 16.5L24 10Z" fill="#FEF08A" stroke="#14532d" stroke-width="1.4" stroke-linejoin="round"/>
            <path d="M16 20.5V28.5C16 31.5 19.6 34 24 34C28.4 34 32 31.5 32 28.5V20.5" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
            <path d="M36 17.5V27" stroke="#FACC15" stroke-width="2" stroke-linecap="round"/>
            <defs>
              <linearGradient id="schoolGrad" x1="2" y1="2" x2="46" y2="46" gradientUnits="userSpaceOnUse">
                <stop stop-color="#16A34A"/>
                <stop offset="1" stop-color="#14532D"/>
              </linearGradient>
            </defs>
          </svg>\`;

      const osisSvg = osisCustom
        ? \`<img src="\${escapeHtml(osisCustom)}" alt="Logo OSIS SMP Al-Chasanah" style="width:\${size}px;height:\${size}px;border-radius:12px;object-fit:cover;border:1px solid rgba(202,138,4,0.3);" onerror="this.style.display='none'">\`
        : \`<svg width="\${size}" height="\${size}" viewBox="0 0 48 48" fill="none" aria-label="Emblem Ilustratif OSIS SMP Al-Chasanah">
            <rect x="2" y="2" width="44" height="44" rx="14" fill="url(#osisGrad)" stroke="#854D0E" stroke-width="1.5"/>
            <circle cx="24" cy="24" r="11.5" fill="rgba(255,255,255,0.16)" stroke="#FEF9C3" stroke-width="1.5"/>
            <path d="M24 15.5L26.4 20.6L32 21.3L27.9 25.2L29 30.8L24 28L19 30.8L20.1 25.2L16 21.3L21.6 20.6L24 15.5Z" fill="#FACC15" stroke="#14532D" stroke-width="1.2" stroke-linejoin="round"/>
            <defs>
              <linearGradient id="osisGrad" x1="2" y1="2" x2="46" y2="46" gradientUnits="userSpaceOnUse">
                <stop stop-color="#15803D"/>
                <stop offset="1" stop-color="#A16207"/>
              </linearGradient>
            </defs>
          </svg>\`;

      return \`
        <div style="display:inline-flex;flex-direction:column;gap:4px;">
          <div style="display:inline-flex;align-items:center;gap:8px;">
            \${schoolSvg}
            \${osisSvg}
          </div>
          \${showIllustrativeNote ? \`<span style="font-size:0.72rem;color:var(--text-muted);font-style:italic;">
            *Emblem bawaan merupakan desain ilustratif identitas program (bukan klaim logo resmi sekolah) dan dapat diganti di Pengaturan Website.
          </span>\` : ''}
        </div>
      \`;
    }

    // ========================================================================
    // UTILITAS UI & API
    // ========================================================================
    function escapeHtml(str) {
      if (str === null || str === undefined) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function showToast(message, type = 'info') {
      const stack = document.getElementById('toastStack');
      const el = document.createElement('div');
      el.className = \`toast \${type === 'error' ? 'error' : type === 'warn' ? 'warn' : ''}\`;
      el.textContent = message;
      stack.appendChild(el);
      setTimeout(() => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(8px)';
        setTimeout(() => el.remove(), 220);
      }, 3400);
    }

    function openModal(htmlContent) {
      const backdrop = document.getElementById('customModal');
      const box = document.getElementById('modalBox');
      box.innerHTML = htmlContent;
      backdrop.classList.add('open');
    }

    function closeModal() {
      document.getElementById('customModal').classList.remove('open');
    }

    async function apiRequest(path, options = {}) {
      const headers = {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      };
      if (state.adminToken) {
        headers['Authorization'] = \`Bearer \${state.adminToken}\`;
      }
      const res = await fetch(path, {
        ...options,
        headers
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || \`Permintaan gagal (\${res.status})\`);
      }
      return data;
    }

    function formatJakartaDate(isoOrStr) {
      if (!isoOrStr) return '-';
      const d = new Date(isoOrStr);
      if (Number.isNaN(d.getTime())) return isoOrStr;
      return new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short'
      }).format(d);
    }

    function toDatetimeLocalJakarta(isoOrStr) {
      if (!isoOrStr) return '2027-01-05T08:00';
      const d = new Date(isoOrStr);
      if (Number.isNaN(d.getTime())) return '2027-01-05T08:00';
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Jakarta',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(d);
      const map = {};
      for (const p of parts) map[p.type] = p.value;
      return \`\${map.year}-\${map.month}-\${map.day}T\${map.hour}:\${map.minute}\`;
    }

    // ========================================================================
    // NAVIGASI HALAMAN UTAMA
    // ========================================================================
    async function switchPage(page) {
      state.activePage = page;
      document.getElementById('nav-member').classList.toggle('active', page === 'member');
      document.getElementById('nav-results').classList.toggle('active', page === 'results');
      document.getElementById('nav-admin').classList.toggle('active', page === 'admin');

      if (state.countdownTimer) {
        clearInterval(state.countdownTimer);
        state.countdownTimer = null;
      }

      await refreshMeta();

      if (page === 'member') {
        renderMemberPage();
      } else if (page === 'results') {
        renderResultsPage();
      } else if (page === 'admin') {
        await renderAdminPage();
      }
    }

    async function refreshMeta() {
      try {
        const data = await apiRequest('/api/meta');
        state.meta = data;
        document.getElementById('headerLogos').innerHTML = renderLogoPair(36, false);
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    // ========================================================================
    // 1. HALAMAN ANGGOTA (OPENING -> IDENTITAS -> PENGISIAN -> TINJAU -> KIRIM)
    // ========================================================================
    function renderMemberPage() {
      const root = document.getElementById('appRoot');
      if (!state.meta) return;

      if (state.memberStep === 'opening') {
        const s = state.meta.settings;
        const quoteLines = String(s.welcomeQuote || '').split('\\n').filter(Boolean);
        root.innerHTML = \`
          <section class="glass-panel" style="padding:36px 28px;max-width:920px;margin:0 auto;">
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;margin-bottom:24px;">
              <div>
                <span class="badge badge-green">✦ \${escapeHtml(s.organizationName)}</span>
                <span class="badge badge-gold" style="margin-left:6px;">\${escapeHtml(s.themeTagline)}</span>
              </div>
              \${renderLogoPair(44, false)}
            </div>

            <h1 class="brand-font" style="font-size:clamp(1.85rem,4vw,2.8rem);font-weight:700;color:var(--green-900);letter-spacing:-0.02em;margin-bottom:14px;">
              \${escapeHtml(s.programName)}
            </h1>

            <div class="glass-card" style="padding:22px 24px;margin-bottom:22px;background:rgba(255,255,255,0.78);">
              \${quoteLines.map((line, idx) => \`
                <p style="font-size:1.02rem;color:var(--text-main);\${idx > 0 ? 'margin-top:10px;' : ''}\${idx === quoteLines.length - 1 ? 'font-weight:500;color:var(--green-900);' : ''}">
                  \${escapeHtml(line)}
                </p>
              \`).join('')}
            </div>

            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;margin-bottom:26px;">
              <div class="glass-card" style="padding:18px;">
                <div class="badge badge-green" style="margin-bottom:8px;">Tujuan Program</div>
                <p style="font-size:0.9rem;color:var(--text-muted);">\${escapeHtml(s.purposeText)}</p>
              </div>
              <div class="glass-card" style="padding:18px;">
                <div class="badge badge-gold" style="margin-bottom:8px;">Alur Anggota Reguler</div>
                <p style="font-size:0.9rem;color:var(--text-muted);">
                  Kamu akan menyampaikan apresiasi, harapan semester 2, serta kesan/pesan atau cerita yang membekas kepada <strong>7 anggota Tim Inti</strong>.
                </p>
              </div>
              <div class="glass-card" style="padding:18px;">
                <div class="badge badge-green" style="margin-bottom:8px;">Alur Tim Inti</div>
                <p style="font-size:0.9rem;color:var(--text-muted);">
                  Tim Inti merangkum apresiasi &amp; harapan kolektif bersama, serta menulis kesan/pesan dan cerita personal kepada anggota reguler sesuai pembagian peringkat.
                </p>
              </div>
            </div>

            <div style="margin-bottom:24px;">
              \${renderLogoPair(0, true)}
            </div>

            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;">
              <div style="font-size:0.86rem;color:var(--text-muted);">
                Data tersimpan aman ke database terpusat OSIS SMP Al-Chasanah.
              </div>
              <button class="btn btn-primary" style="padding:13px 26px;font-size:1rem;" onclick="goToIdentityStep()">
                Mulai Menulis →
              </button>
            </div>
          </section>
        \`;
        return;
      }

      if (state.memberStep === 'identity') {
        const members = state.meta.members || [];
        const selectedObj = members.find((m) => m.name === state.selectedSenderName);

        root.innerHTML = \`
          <section class="glass-panel" style="padding:32px 26px;max-width:740px;margin:0 auto;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px;">
              <button class="btn btn-secondary btn-sm" onclick="state.memberStep='opening';renderMemberPage();">
                ← Halaman Pembuka
              </button>
              <span class="badge badge-green">Langkah 1 dari 2 • Identitas Resmi</span>
            </div>

            <h2 class="brand-font" style="font-size:1.5rem;color:var(--green-900);margin-bottom:8px;">
              Pilih Nama Lengkap Kamu
            </h2>
            <p style="font-size:0.92rem;color:var(--text-muted);margin-bottom:20px;">
              Silakan pilih nama lengkap sesuai daftar resmi 40 anggota OSIS SMP Al-Chasanah. Sistem akan menyesuaikan bagian pengisian sesuai peran kamu.
            </p>

            <div style="margin-bottom:18px;">
              <label for="senderSelect">Nama Lengkap Anggota (Daftar Resmi 40 Orang)</label>
              <select id="senderSelect" onchange="onSenderSelectChange(this.value)">
                <option value="">-- Pilih Nama Lengkap Kamu --</option>
                \${members.map((m) => \`
                  <option value="\${escapeHtml(m.name)}" \${state.selectedSenderName === m.name ? 'selected' : ''}>
                    \${escapeHtml(m.name)}
                  </option>
                \`).join('')}
              </select>
            </div>

            \${selectedObj ? \`
              <div class="glass-card" style="padding:18px;margin-bottom:22px;background:rgba(220,252,231,0.45);">
                <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:8px;">
                  <span class="badge \${selectedObj.role === 'Tim Inti' ? 'badge-gold' : 'badge-green'}">\${escapeHtml(selectedObj.role)}</span>
                  <span class="badge badge-neutral">Jabatan: \${escapeHtml(selectedObj.position)}</span>
                  \${selectedObj.rank ? \`<span class="badge badge-neutral">Peringkat \${selectedObj.rank}</span>\` : ''}
                </div>
                <p style="font-size:0.9rem;color:var(--text-main);">
                  \${selectedObj.role === 'Tim Inti'
                    ? \`Sebagai <strong>Tim Inti</strong>, kamu menulis pesan personal (Kesan/Pesan wajib, Cerita yang Membekas opsional) untuk <strong>\${selectedObj.assignedRecipients.length} anggota reguler</strong> yang telah ditetapkan, serta dapat berkontribusi pada pernyataan kolektif Tim Inti.\`
                    : \`Sebagai <strong>Anggota Reguler</strong>, kamu menulis untuk seluruh <strong>7 anggota Tim Inti</strong> (Apresiasi Positif &amp; Harapan Semester 2 wajib; Kesan/Pesan &amp; Cerita yang Membekas opsional).\`
                  }
                </p>
              </div>
            \` : ''}

            <div style="display:flex;justify-content:flex-end;gap:12px;">
              <button class="btn btn-primary" \${!state.selectedSenderName ? 'disabled' : ''} onclick="startMemberForm()">
                Lanjutkan ke Pengisian →
              </button>
            </div>
          </section>
        \`;
        return;
      }

      if (state.memberStep === 'form' || state.memberStep === 'review') {
        const sender = state.meta.members.find((m) => m.name === state.selectedSenderName);
        if (!sender) {
          state.memberStep = 'identity';
          renderMemberPage();
          return;
        }

        const isCore = sender.role === 'Tim Inti';
        const recipients = isCore ? sender.assignedRecipients : state.meta.coreTeam.map((c) => c.name);
        if (state.recipientIndex >= recipients.length) state.recipientIndex = 0;
        if (state.recipientIndex < 0) state.recipientIndex = 0;

        const currentRecipient = recipients[state.recipientIndex];
        const currentDraft = state.draftsByRecipient[currentRecipient] || {
          appreciation: '',
          hope: '',
          impression: '',
          story: ''
        };

        const completedCount = recipients.filter((recName) => isRecipientDraftComplete(sender.role, recName)).length;
        const pct = recipients.length > 0 ? Math.round((completedCount / recipients.length) * 100) : 0;

        if (state.memberStep === 'review') {
          root.innerHTML = \`
            <section class="glass-panel" style="padding:30px 24px;max-width:960px;margin:0 auto;">
              <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px;">
                <div>
                  <span class="badge badge-green">Tinjauan Jawaban</span>
                  <h2 class="brand-font" style="font-size:1.5rem;color:var(--green-900);margin-top:6px;">
                    Periksa Kembali Tulisan Kamu
                  </h2>
                  <p style="font-size:0.88rem;color:var(--text-muted);">
                    Pengisi: <strong>\${escapeHtml(sender.name)}</strong> (\${escapeHtml(sender.role)}) • Selesai: <strong>\${completedCount}/\${recipients.length}</strong> penerima
                  </p>
                </div>
                <button class="btn btn-secondary" onclick="state.memberStep='form';renderMemberPage();">
                  ← Kembali Mengedit
                </button>
              </div>

              <div style="display:flex;flex-direction:column;gap:14px;margin-bottom:24px;">
                \${recipients.map((recName, idx) => {
                  const d = state.draftsByRecipient[recName] || {};
                  const complete = isRecipientDraftComplete(sender.role, recName);
                  return \`
                    <div class="glass-card" style="padding:18px;">
                      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
                        <div>
                          <strong>\${idx + 1}. \${escapeHtml(recName)}</strong>
                        </div>
                        <div style="display:flex;align-items:center;gap:8px;">
                          <span class="badge \${complete ? 'badge-green' : 'badge-gold'}">
                            \${complete ? '✓ Wajib Terisi' : 'Belum Lengkap'}
                          </span>
                          <button class="btn btn-secondary btn-sm" onclick="jumpToRecipient(\${idx})">
                            Edit Penerima Ini
                          </button>
                        </div>
                      </div>
                      \${!isCore ? \`
                        <p style="font-size:0.86rem;margin-bottom:6px;"><strong>Apresiasi Positif:</strong> \${escapeHtml(d.appreciation || '(Kosong)')}</p>
                        <p style="font-size:0.86rem;margin-bottom:6px;"><strong>Harapan Semester 2:</strong> \${escapeHtml(d.hope || '(Kosong)')}</p>
                      \` : ''}
                      <p style="font-size:0.86rem;margin-bottom:6px;"><strong>Kesan dan Pesan:</strong> \${escapeHtml(d.impression || '(Tidak diisi)')}</p>
                      <p style="font-size:0.86rem;"><strong>Cerita yang Membekas:</strong> \${escapeHtml(d.story || '(Tidak diisi)')}</p>
                    </div>
                  \`;
                }).join('')}
              </div>

              <div style="display:flex;flex-wrap:wrap;justify-content:flex-end;gap:12px;">
                <button class="btn btn-secondary" onclick="saveDraftToServer(false)">
                  Simpan Sementara
                </button>
                <button class="btn btn-primary" onclick="submitAllResponses()">
                  Kirim Seluruh Jawaban ✓
                </button>
              </div>
            </section>
          \`;
          return;
        }

        const recipientMeta = state.meta.members.find((m) => m.name === currentRecipient);

        root.innerHTML = \`
          <section class="glass-panel" style="padding:30px 24px;max-width:920px;margin:0 auto;">
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;">
              <div>
                <span class="badge \${isCore ? 'badge-gold' : 'badge-green'}">\${escapeHtml(sender.role)}</span>
                <span class="badge badge-neutral" style="margin-left:6px;">Pengisi: \${escapeHtml(sender.name)}</span>
              </div>
              <button class="btn btn-secondary btn-sm" onclick="state.memberStep='identity';renderMemberPage();">
                Ganti Nama Pengisi
              </button>
            </div>

            <!-- Indikator Progres -->
            <div class="glass-card" style="padding:16px 18px;margin-bottom:20px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap;">
                <span style="font-size:0.88rem;font-weight:600;color:var(--green-900);">
                  Progres Penerima Selesai: \${completedCount} dari \${recipients.length} (\${pct}%)
                </span>
                <span style="font-size:0.82rem;color:var(--text-muted);">
                  Penerima Saat Ini: \${state.recipientIndex + 1} / \${recipients.length}
                </span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:\${pct}%;"></div>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;">
                \${recipients.map((rec, idx) => {
                  const done = isRecipientDraftComplete(sender.role, rec);
                  const active = idx === state.recipientIndex;
                  return \`
                    <button type="button" onclick="jumpToRecipient(\${idx})" style="
                      padding:5px 10px;border-radius:999px;font-size:0.75rem;cursor:pointer;transition:var(--transition);
                      border:1px solid \${active ? 'var(--green-800)' : 'rgba(20,83,45,0.18)'};
                      background:\${active ? 'var(--green-800)' : done ? 'var(--green-100)' : 'rgba(255,255,255,0.75)'};
                      color:\${active ? '#fff' : done ? 'var(--green-900)' : 'var(--text-muted)'};
                      font-weight:\${active || done ? '600' : '400'};
                    ">
                      \${idx + 1}. \${done ? '✓ ' : ''}\${escapeHtml(rec.split(' ')[0])}
                    </button>
                  \`;
                }).join('')}
              </div>
            </div>

            <!-- Kartu Penerima Aktif -->
            <div class="glass-card" style="padding:22px;margin-bottom:20px;">
              <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:18px;padding-bottom:14px;border-bottom:1px solid rgba(20,83,45,0.12);">
                <div>
                  <div style="font-size:0.78rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.04em;">
                    Penerima Surat
                  </div>
                  <h2 class="brand-font" style="font-size:1.38rem;color:var(--green-900);">
                    \${escapeHtml(currentRecipient)}
                  </h2>
                  \${recipientMeta ? \`
                    <div style="font-size:0.84rem;color:var(--text-muted);margin-top:2px;">
                      \${escapeHtml(recipientMeta.position)} • \${escapeHtml(recipientMeta.role)}
                      \${recipientMeta.rank ? \` (Peringkat \${recipientMeta.rank})\` : ''}
                    </div>
                  \` : ''}
                </div>
                <span class="badge \${isRecipientDraftComplete(sender.role, currentRecipient) ? 'badge-green' : 'badge-gold'}">
                  \${isRecipientDraftComplete(sender.role, currentRecipient) ? 'Bagian Wajib Terisi' : 'Perlu Dilengkapi'}
                </span>
              </div>

              \${!isCore ? \`
                <!-- ANGGOTA REGULER KE TIM INTI: 4 KATEGORI -->
                <div style="margin-bottom:18px;">
                  <label for="fieldAppreciation">
                    1. Apresiasi Positif <span class="badge badge-green" style="margin-left:4px;">Wajib Diisi</span>
                  </label>
                  <p style="font-size:0.82rem;color:var(--text-muted);margin-bottom:6px;">
                    Tuliskan sifat positif, kelebihan, kontribusi, atau hal baik yang kamu lihat dari \${escapeHtml(currentRecipient)}.
                  </p>
                  <textarea id="fieldAppreciation" oninput="updateCurrentDraft('appreciation', this.value)" placeholder="Contoh: Selalu sabar membimbing teman-teman dan sigap membantu persiapan program kerja...">\${escapeHtml(currentDraft.appreciation || '')}</textarea>
                </div>

                <div style="margin-bottom:18px;">
                  <label for="fieldHope">
                    2. Harapan di Semester 2 <span class="badge badge-green" style="margin-left:4px;">Wajib Diisi</span>
                  </label>
                  <p style="font-size:0.82rem;color:var(--text-muted);margin-bottom:6px;">
                    Tuliskan harapan untuk perkembangan individu maupun kontribusinya dalam OSIS di semester 2.
                  </p>
                  <textarea id="fieldHope" oninput="updateCurrentDraft('hope', this.value)" placeholder="Contoh: Semoga semakin solid dalam memimpin dan tetap menjaga keseimbangan antara OSIS dan akademik...">\${escapeHtml(currentDraft.hope || '')}</textarea>
                </div>

                <div style="margin-bottom:18px;">
                  <label for="fieldImpression">
                    3. Kesan dan Pesan <span class="badge badge-neutral" style="margin-left:4px;">Opsional</span>
                  </label>
                  <p style="font-size:0.82rem;color:var(--text-muted);margin-bottom:6px;">
                    Kesan pribadi, pesan, kritik membangun, saran, atau hal baik yang ingin kamu sampaikan.
                  </p>
                  <textarea id="fieldImpression" oninput="updateCurrentDraft('impression', this.value)" placeholder="Tuliskan kesan, pesan, kritik membangun, atau saran secara santun...">\${escapeHtml(currentDraft.impression || '')}</textarea>
                </div>

                <div>
                  <label for="fieldStory">
                    4. Cerita yang Membekas <span class="badge badge-neutral" style="margin-left:4px;">Opsional</span>
                  </label>
                  <p style="font-size:0.82rem;color:var(--text-muted);margin-bottom:6px;">
                    Pengalaman sederhana bersama \${escapeHtml(currentRecipient)} yang masih diingat hingga sekarang.
                  </p>
                  <textarea id="fieldStory" oninput="updateCurrentDraft('story', this.value)" placeholder="Ceritakan momen sederhana yang berkesan...">\${escapeHtml(currentDraft.story || '')}</textarea>
                </div>
              \` : \`
                <!-- TIM INTI KE ANGGOTA REGULER: KESAN/PESAN PERSONAL (WAJIB) & CERITA MEMBEKAS (OPSIONAL) -->
                <div class="glass-card" style="padding:14px 16px;margin-bottom:18px;background:rgba(254,249,195,0.45);">
                  <div style="font-size:0.84rem;color:#713f12;">
                    <strong>Catatan Peran Tim Inti:</strong> Apresiasi Positif &amp; Harapan Semester 2 dirangkum secara kolektif oleh Tim Inti (dikoordinasikan oleh Zein) tanpa atribusi pribadi. Di bagian ini kamu menulis kontribusi personal untuk <strong>\${escapeHtml(currentRecipient)}</strong>.
                  </div>
                </div>

                <div style="margin-bottom:18px;">
                  <label for="fieldImpression">
                    Kesan dan Pesan Personal <span class="badge badge-green" style="margin-left:4px;">Wajib Diisi</span>
                  </label>
                  <p style="font-size:0.82rem;color:var(--text-muted);margin-bottom:6px;">
                    Tuliskan kesan pribadi, pesan, atau arahan/saran membangun untuk \${escapeHtml(currentRecipient)}.
                  </p>
                  <textarea id="fieldImpression" oninput="updateCurrentDraft('impression', this.value)" placeholder="Tuliskan kesan dan pesan personal untuk anggota reguler...">\${escapeHtml(currentDraft.impression || '')}</textarea>
                </div>

                <div>
                  <label for="fieldStory">
                    Cerita yang Membekas <span class="badge badge-neutral" style="margin-left:4px;">Opsional</span>
                  </label>
                  <p style="font-size:0.82rem;color:var(--text-muted);margin-bottom:6px;">
                    Pengalaman sederhana bersama \${escapeHtml(currentRecipient)} yang masih membekas.
                  </p>
                  <textarea id="fieldStory" oninput="updateCurrentDraft('story', this.value)" placeholder="Ceritakan momen sederhana yang masih diingat...">\${escapeHtml(currentDraft.story || '')}</textarea>
                </div>
              \`}
            </div>

            <!-- Tombol Navigasi & Aksi -->
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
              <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <button class="btn btn-secondary" \${state.recipientIndex === 0 ? 'disabled' : ''} onclick="prevRecipient()">
                  ← Sebelumnya
                </button>
                <button class="btn btn-secondary" \${state.recipientIndex >= recipients.length - 1 ? 'disabled' : ''} onclick="nextRecipient()">
                  Selanjutnya →
                </button>
              </div>

              <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <button class="btn btn-secondary" onclick="saveDraftToServer(true)">
                  Simpan Sementara
                </button>
                <button class="btn btn-gold" onclick="goToReviewStep()">
                  Tinjau Jawaban
                </button>
                <button class="btn btn-primary" onclick="submitAllResponses()">
                  Kirim Seluruh Jawaban
                </button>
              </div>
            </div>
          </section>
        \`;
        return;
      }

      if (state.memberStep === 'done') {
        root.innerHTML = \`
          <section class="glass-panel" style="padding:36px 26px;max-width:760px;margin:0 auto;text-align:center;">
            <div style="display:flex;justify-content:center;margin-bottom:16px;">
              \${renderLogoPair(48, false)}
            </div>
            <span class="badge badge-green" style="margin-bottom:10px;">✓ Pengiriman Berhasil</span>
            <h2 class="brand-font" style="font-size:1.7rem;color:var(--green-900);margin-bottom:10px;">
              Terima Kasih, \${escapeHtml(state.selectedSenderName)}
            </h2>
            <p style="font-size:0.96rem;color:var(--text-muted);max-width:560px;margin:0 auto 24px;">
              Seluruh tulisan kamu pada program <strong>A Letter to Remember</strong> telah tersimpan ke database OSIS SMP Al-Chasanah. Kamu dapat membaca surat yang ditujukan kepadamu di halaman <strong>Lihat Hasil</strong> setelah jadwal rilis dibuka.
            </p>
            <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px;">
              <button class="btn btn-primary" onclick="switchPage('results')">
                Buka Halaman Lihat Hasil →
              </button>
              <button class="btn btn-secondary" onclick="state.memberStep='opening';renderMemberPage();">
                Kembali ke Halaman Pembuka
              </button>
            </div>
          </section>
        \`;
      }
    }

    function goToIdentityStep() {
      state.memberStep = 'identity';
      renderMemberPage();
    }

    function onSenderSelectChange(name) {
      state.selectedSenderName = name;
      renderMemberPage();
    }

    async function startMemberForm() {
      if (!state.selectedSenderName) return;
      try {
        const data = await apiRequest(\`/api/member-draft?sender=\${encodeURIComponent(state.selectedSenderName)}\`);
        state.draftsByRecipient = data.draftsByRecipient || {};
        state.recipientIndex = 0;
        state.memberStep = 'form';
        renderMemberPage();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    function updateCurrentDraft(field, value) {
      const sender = state.meta.members.find((m) => m.name === state.selectedSenderName);
      if (!sender) return;
      const recipients = sender.role === 'Tim Inti' ? sender.assignedRecipients : state.meta.coreTeam.map((c) => c.name);
      const rec = recipients[state.recipientIndex];
      if (!state.draftsByRecipient[rec]) {
        state.draftsByRecipient[rec] = { appreciation: '', hope: '', impression: '', story: '' };
      }
      state.draftsByRecipient[rec][field] = value;
    }

    function isRecipientDraftComplete(senderRole, recipientName) {
      const d = state.draftsByRecipient[recipientName] || {};
      if (senderRole === 'Tim Inti') {
        return Boolean((d.impression || '').trim());
      }
      return Boolean((d.appreciation || '').trim() && (d.hope || '').trim());
    }

    async function prevRecipient() {
      if (state.recipientIndex > 0) {
        await saveDraftToServer(false);
        state.recipientIndex -= 1;
        renderMemberPage();
      }
    }

    async function nextRecipient() {
      const sender = state.meta.members.find((m) => m.name === state.selectedSenderName);
      const recipients = sender.role === 'Tim Inti' ? sender.assignedRecipients : state.meta.coreTeam.map((c) => c.name);
      if (state.recipientIndex < recipients.length - 1) {
        await saveDraftToServer(false);
        state.recipientIndex += 1;
        renderMemberPage();
      }
    }

    async function jumpToRecipient(idx) {
      await saveDraftToServer(false);
      state.recipientIndex = idx;
      state.memberStep = 'form';
      renderMemberPage();
    }

    async function saveDraftToServer(notify = true) {
      if (!state.selectedSenderName) return;
      try {
        await apiRequest('/api/member-draft', {
          method: 'POST',
          body: JSON.stringify({
            senderName: state.selectedSenderName,
            draftsByRecipient: state.draftsByRecipient
          })
        });
        if (notify) {
          showToast('Draf tersimpan sementara ke database.');
        }
      } catch (err) {
        if (notify) showToast(err.message, 'error');
      }
    }

    async function goToReviewStep() {
      await saveDraftToServer(false);
      state.memberStep = 'review';
      renderMemberPage();
    }

    async function submitAllResponses() {
      const sender = state.meta.members.find((m) => m.name === state.selectedSenderName);
      if (!sender) return;
      const recipients = sender.role === 'Tim Inti' ? sender.assignedRecipients : state.meta.coreTeam.map((c) => c.name);

      const incomplete = recipients.filter((rec) => !isRecipientDraftComplete(sender.role, rec));
      if (incomplete.length > 0) {
        showToast(
          sender.role === 'Tim Inti'
            ? \`Harap isi Kesan dan Pesan wajib untuk: \${incomplete.join(', ')}\`
            : \`Harap lengkapi Apresiasi Positif & Harapan Semester 2 wajib untuk: \${incomplete.join(', ')}\`,
          'warn'
        );
        return;
      }

      try {
        await apiRequest('/api/submit-responses', {
          method: 'POST',
          body: JSON.stringify({
            senderName: state.selectedSenderName,
            draftsByRecipient: state.draftsByRecipient
          })
        });
        showToast('Seluruh jawaban berhasil dikirim dan disimpan!');
        state.memberStep = 'done';
        renderMemberPage();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    // ========================================================================
    // 2. HALAMAN LIHAT HASIL (TERKUNCI SEBELUM JADWAL RILIS ASIA/JAKARTA)
    // ========================================================================
    function renderResultsPage() {
      const root = document.getElementById('appRoot');
      if (!state.meta) return;

      const rel = state.meta.releaseStatus;

      if (!rel.isOpen) {
        root.innerHTML = \`
          <section class="glass-panel" style="padding:36px 26px;max-width:780px;margin:0 auto;text-align:center;">
            <div style="display:flex;justify-content:center;margin-bottom:14px;">
              \${renderLogoPair(46, false)}
            </div>
            <span class="badge badge-gold" style="margin-bottom:10px;">⏳ Menunggu Jadwal Rilis (Asia/Jakarta)</span>
            <h1 class="brand-font" style="font-size:1.7rem;color:var(--green-900);margin-bottom:10px;">
              Lihat A Letter to Remember
            </h1>
            <p style="font-size:0.95rem;color:var(--text-muted);max-width:560px;margin:0 auto 18px;">
              \${escapeHtml(rel.announcementNote || 'Halaman hasil belum terbuka karena belum memasuki jadwal pembukaan resmi yang ditetapkan Admin.')}
            </p>

            <div class="glass-card" style="padding:20px;max-width:540px;margin:0 auto 22px;background:rgba(255,255,255,0.82);">
              <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:4px;">Jadwal Pembukaan Resmi</div>
              <div style="font-size:1rem;font-weight:700;color:var(--green-900);margin-bottom:12px;">
                \${escapeHtml(formatJakartaDate(rel.openAt))}
              </div>
              <div id="countdownDisplay" style="font-size:1.15rem;font-weight:700;color:var(--gold-600);">
                Menghitung mundur...
              </div>
            </div>

            <div style="font-size:0.82rem;color:var(--text-muted);">
              Status: \${escapeHtml(rel.reason)} • Zona Waktu: Asia/Jakarta (WIB)
            </div>
          </section>
        \`;

        startCountdownInterval(rel.openAtMs, rel.forceClosed);
        return;
      }

      // Jika sudah terbuka: anggota memilih nama lengkap untuk melihat pesan khusus miliknya
      const members = state.meta.members || [];
      const vr = state.viewerResultData;

      root.innerHTML = \`
        <section class="glass-panel" style="padding:32px 26px;max-width:960px;margin:0 auto;">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px;">
            <div>
              <span class="badge badge-green">✦ Hasil Resmi Terbuka</span>
              <h1 class="brand-font" style="font-size:1.65rem;color:var(--green-900);margin-top:6px;">
                Lihat A Letter to Remember
              </h1>
            </div>
            \${renderLogoPair(40, false)}
          </div>

          <div class="glass-card" style="padding:20px;margin-bottom:24px;">
            <label for="viewerNameSelect">Pilih Nama Lengkap Kamu untuk Melihat Surat yang Ditujukan Kepadamu</label>
            <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;">
              <select id="viewerNameSelect" style="flex:1;min-width:240px;" onchange="onViewerSelectChange(this.value)">
                <option value="">-- Pilih Nama Lengkap --</option>
                \${members.map((m) => \`
                  <option value="\${escapeHtml(m.name)}" \${state.selectedViewerName === m.name ? 'selected' : ''}>
                    \${escapeHtml(m.name)}
                  </option>
                \`).join('')}
              </select>
              <button class="btn btn-primary" onclick="loadPersonalResults()">
                Tampilkan Surat Saya
              </button>
            </div>
            <p style="font-size:0.8rem;color:var(--text-muted);margin-top:8px;">
              Demi privasi dan kenyamanan bersama, kamu hanya dapat melihat pesan yang ditujukan kepada nama kamu sendiri.
            </p>
          </div>

          \${vr ? \`
            <div>
              <div class="glass-card" style="padding:20px;margin-bottom:18px;background:rgba(220,252,231,0.45);">
                <div style="font-size:0.78rem;color:var(--text-muted);">Penerima Surat</div>
                <h2 class="brand-font" style="font-size:1.45rem;color:var(--green-900);">\${escapeHtml(vr.recipientName)}</h2>
                <div style="font-size:0.86rem;color:var(--text-muted);margin-top:2px;">
                  \${escapeHtml(vr.position)} • \${escapeHtml(vr.role)}
                </div>
              </div>

              \${vr.collectiveStatement ? \`
                <div class="glass-card" style="padding:22px;margin-bottom:18px;border-left:4px solid var(--gold-500);">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
                    <span class="badge badge-gold">Pernyataan Kolektif Tim Inti</span>
                    <span style="font-size:0.78rem;color:var(--text-muted);">Dari: Tim Inti</span>
                  </div>
                  <p style="font-size:0.94rem;margin-bottom:10px;">
                    <strong>Apresiasi Positif Tim Inti:</strong><br/>
                    \${escapeHtml(vr.collectiveStatement.collectiveAppreciation || 'Belum tersedia.')}
                  </p>
                  <p style="font-size:0.94rem;">
                    <strong>Harapan Semester 2 Tim Inti:</strong><br/>
                    \${escapeHtml(vr.collectiveStatement.collectiveHope || 'Belum tersedia.')}
                  </p>
                </div>
              \` : ''}

              \${vr.personalLetters && vr.personalLetters.length > 0 ? \`
                <div style="display:flex;flex-direction:column;gap:14px;">
                  \${vr.personalLetters.map((item, idx) => \`
                    <div class="glass-card" style="padding:20px;">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;flex-wrap:wrap;">
                        <span class="badge badge-green">Surat #\${idx + 1}</span>
                        <span style="font-size:0.84rem;font-weight:600;color:var(--green-900);">
                          Dari: \${escapeHtml(item.senderName)} (\${escapeHtml(item.senderRole)})
                        </span>
                      </div>
                      \${item.appreciation ? \`
                        <div style="margin-bottom:10px;">
                          <div style="font-size:0.8rem;font-weight:600;color:var(--green-800);">Apresiasi Positif</div>
                          <p style="font-size:0.92rem;">\${escapeHtml(item.appreciation)}</p>
                        </div>
                      \` : ''}
                      \${item.hope ? \`
                        <div style="margin-bottom:10px;">
                          <div style="font-size:0.8rem;font-weight:600;color:var(--green-800);">Harapan di Semester 2</div>
                          <p style="font-size:0.92rem;">\${escapeHtml(item.hope)}</p>
                        </div>
                      \` : ''}
                      \${item.impression ? \`
                        <div style="margin-bottom:10px;">
                          <div style="font-size:0.8rem;font-weight:600;color:var(--green-800);">Kesan dan Pesan</div>
                          <p style="font-size:0.92rem;">\${escapeHtml(item.impression)}</p>
                        </div>
                      \` : ''}
                      \${item.story ? \`
                        <div>
                          <div style="font-size:0.8rem;font-weight:600;color:var(--green-800);">Cerita yang Membekas</div>
                          <p style="font-size:0.92rem;">\${escapeHtml(item.story)}</p>
                        </div>
                      \` : ''}
                    </div>
                  \`).join('')}
                </div>
              \` : \`
                <div class="glass-card" style="padding:24px;text-align:center;color:var(--text-muted);">
                  Belum ada surat personal yang tercatat untuk nama ini.
                </div>
              \`}
            </div>
          \` : ''}
        </section>
      \`;
    }

    function startCountdownInterval(targetMs, forceClosed) {
      const updateTimer = async () => {
        const el = document.getElementById('countdownDisplay');
        if (!el) return;
        if (forceClosed) {
          el.textContent = 'Akses ditutup sementara oleh Admin';
          return;
        }
        if (!targetMs) {
          el.textContent = 'Jadwal belum diatur';
          return;
        }
        const diff = targetMs - Date.now();
        if (diff <= 0) {
          el.textContent = 'Waktu rilis telah tiba! Membuka halaman...';
          clearInterval(state.countdownTimer);
          await refreshMeta();
          renderResultsPage();
          return;
        }
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const mins = Math.floor((diff / (1000 * 60)) % 60);
        const secs = Math.floor((diff / 1000) % 60);
        el.textContent = \`\${days} Hari • \${String(hours).padStart(2, '0')} Jam • \${String(mins).padStart(2, '0')} Menit • \${String(secs).padStart(2, '0')} Detik\`;
      };

      updateTimer();
      state.countdownTimer = setInterval(updateTimer, 1000);
    }

    function onViewerSelectChange(name) {
      state.selectedViewerName = name;
      state.viewerResultData = null;
      if (name) {
        loadPersonalResults();
      } else {
        renderResultsPage();
      }
    }

    async function loadPersonalResults() {
      if (!state.selectedViewerName) {
        showToast('Pilih nama lengkap terlebih dahulu.', 'warn');
        return;
      }
      try {
        const data = await apiRequest(\`/api/my-results?recipient=\${encodeURIComponent(state.selectedViewerName)}\`);
        state.viewerResultData = data;
        renderResultsPage();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    // ========================================================================
    // 3. HALAMAN ADMIN / DEVELOPER (TEROTORISASI SERVER + DATABASE NYATA)
    // ========================================================================
    async function renderAdminPage() {
      const root = document.getElementById('appRoot');

      if (!state.adminToken) {
        root.innerHTML = \`
          <section class="glass-panel" style="padding:34px 26px;max-width:480px;margin:0 auto;">
            <div style="display:flex;justify-content:center;margin-bottom:14px;">
              \${renderLogoPair(42, false)}
            </div>
            <div style="text-align:center;margin-bottom:22px;">
              <span class="badge badge-gold" style="margin-bottom:8px;">🔒 Akses Terbatas Admin / Developer</span>
              <h1 class="brand-font" style="font-size:1.55rem;color:var(--green-900);">Login Dashboard Admin</h1>
              <p style="font-size:0.88rem;color:var(--text-muted);margin-top:4px;">
                Autentikasi diproses aman melalui server (kredensial ter-hash, tidak disimpan di frontend).
              </p>
            </div>

            <form onsubmit="handleAdminLogin(event)">
              <div style="margin-bottom:18px;">
                <label for="adminPasscodeInput">Kode Akses Admin</label>
                <input type="password" id="adminPasscodeInput" placeholder="Masukkan kode akses admin" required autocomplete="current-password" />
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%;">
                Masuk ke Dashboard Admin
              </button>
            </form>
          </section>
        \`;
        return;
      }

      try {
        state.adminOverview = await apiRequest('/api/admin/overview');
      } catch (err) {
        state.adminToken = '';
        sessionStorage.removeItem('altr_admin_token');
        showToast('Sesi admin berakhir atau tidak valid. Silakan login kembali.', 'warn');
        renderAdminPage();
        return;
      }

      const ov = state.adminOverview;
      const stats = ov.stats;

      const menuItems = [
        { id: 'dashboard', label: 'Dashboard' },
        { id: 'members', label: 'Data Anggota' },
        { id: 'core', label: 'Data Tim Inti' },
        { id: 'responses', label: 'Seluruh Respons' },
        { id: 'appreciation', label: 'Hasil Apresiasi' },
        { id: 'hope', label: 'Harapan Semester 2' },
        { id: 'impression', label: 'Kesan dan Pesan' },
        { id: 'story', label: 'Cerita yang Membekas' },
        { id: 'settings', label: 'Pengaturan Website' },
        { id: 'schedule', label: 'Pengaturan Jadwal' },
        { id: 'export', label: 'Export Data' }
      ];

      root.innerHTML = \`
        <div class="admin-layout">
          <aside class="glass-panel admin-sidebar">
            <div style="margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid rgba(20,83,45,0.12);">
              <span class="badge badge-green">Admin Terverifikasi</span>
              <div class="brand-font" style="font-weight:700;color:var(--green-900);margin-top:6px;">
                Panel Kontrol OSIS
              </div>
              <div style="font-size:0.76rem;color:var(--text-muted);">
                SMP Al-Chasanah
              </div>
            </div>

            <div>
              \${menuItems.map((m) => \`
                <button class="admin-menu-btn \${state.adminSection === m.id ? 'active' : ''}" onclick="setAdminSection('\${m.id}')">
                  <span>\${m.label}</span>
                  \${m.id === 'responses' ? \`<span class="badge badge-neutral">\${stats.totalResponses}</span>\` : ''}
                </button>
              \`).join('')}
            </div>

            <div style="margin-top:16px;padding-top:12px;border-top:1px solid rgba(20,83,45,0.12);">
              <button class="btn btn-danger btn-sm" style="width:100%;" onclick="handleAdminLogout()">
                Keluar Sesi Admin
              </button>
            </div>
          </aside>

          <section class="glass-panel" style="padding:26px;">
            \${renderAdminSectionContent(ov)}
          </section>
        </div>
      \`;
    }

    async function handleAdminLogin(e) {
      e.preventDefault();
      const passcode = document.getElementById('adminPasscodeInput').value;
      try {
        const res = await apiRequest('/api/admin/login', {
          method: 'POST',
          body: JSON.stringify({ passcode })
        });
        state.adminToken = res.token;
        sessionStorage.setItem('altr_admin_token', res.token);
        showToast('Berhasil masuk ke Dashboard Admin.');
        await renderAdminPage();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    async function handleAdminLogout() {
      try {
        await apiRequest('/api/admin/logout', { method: 'POST' });
      } catch (_) {}
      state.adminToken = '';
      sessionStorage.removeItem('altr_admin_token');
      state.adminOverview = null;
      showToast('Sesi admin ditutup.');
      renderAdminPage();
    }

    function setAdminSection(sec) {
      state.adminSection = sec;
      renderAdminPage();
    }

    function renderAdminSectionContent(ov) {
      const st = ov.stats;

      if (state.adminSection === 'dashboard') {
        return \`
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:18px;">
            <div>
              <h2 class="brand-font" style="font-size:1.45rem;color:var(--green-900);">Ringkasan Statistik Real-Time</h2>
              <p style="font-size:0.86rem;color:var(--text-muted);">Semua angka berasal langsung dari database utama.</p>
            </div>
            <button class="btn btn-secondary btn-sm" onclick="renderAdminPage()">↻ Segarkan Data</button>
          </div>

          <div class="kpi-grid">
            <div class="glass-card kpi-card">
              <div style="font-size:0.8rem;color:var(--text-muted);">Total Anggota</div>
              <div class="kpi-value">\${st.totalMembers}</div>
            </div>
            <div class="glass-card kpi-card">
              <div style="font-size:0.8rem;color:var(--text-muted);">Total Tim Inti</div>
              <div class="kpi-value">\${st.totalCore}</div>
            </div>
            <div class="glass-card kpi-card">
              <div style="font-size:0.8rem;color:var(--text-muted);">Anggota Reguler</div>
              <div class="kpi-value">\${st.totalRegular}</div>
            </div>
            <div class="glass-card kpi-card">
              <div style="font-size:0.8rem;color:var(--text-muted);">Sudah Mengisi</div>
              <div class="kpi-value" style="color:var(--green-700);">\${st.completedCount}</div>
            </div>
            <div class="glass-card kpi-card">
              <div style="font-size:0.8rem;color:var(--text-muted);">Belum Mengisi</div>
              <div class="kpi-value" style="color:#b45309;">\${st.pendingCount}</div>
            </div>
            <div class="glass-card kpi-card">
              <div style="font-size:0.8rem;color:var(--text-muted);">Persentase Penyelesaian</div>
              <div class="kpi-value">\${st.completionPercentage}%</div>
            </div>
            <div class="glass-card kpi-card">
              <div style="font-size:0.8rem;color:var(--text-muted);">Total Respons Masuk</div>
              <div class="kpi-value">\${st.totalResponses}</div>
            </div>
          </div>

          <h3 class="brand-font" style="font-size:1.1rem;color:var(--green-900);margin-bottom:10px;">
            Status Pengisian Seluruh 40 Anggota
          </h3>
          <div class="table-wrap" style="margin-bottom:24px;">
            <table>
              <thead>
                <tr>
                  <th>Nama Lengkap</th>
                  <th>Peran</th>
                  <th>Jabatan</th>
                  <th>Progres</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                \${st.memberStatuses.map((m) => \`
                  <tr>
                    <td><strong>\${escapeHtml(m.name)}</strong></td>
                    <td><span class="badge \${m.role === 'Tim Inti' ? 'badge-gold' : 'badge-green'}">\${escapeHtml(m.role)}</span></td>
                    <td>\${escapeHtml(m.position)}</td>
                    <td>\${m.completedRecipientsCount}/\${m.requiredCount} penerima (\${m.responseCountFromSender} respons)</td>
                    <td>
                      \${m.submitted
                        ? '<span class="badge badge-green">✓ Sudah Mengisi</span>'
                        : '<span class="badge badge-neutral">Belum Mengisi</span>'}
                    </td>
                  </tr>
                \`).join('')}
              </tbody>
            </table>
          </div>

          <h3 class="brand-font" style="font-size:1.1rem;color:var(--green-900);margin-bottom:10px;">
            Riwayat Perubahan Penting (Audit Log)
          </h3>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Aktor</th>
                  <th>Aksi</th>
                  <th>Detail</th>
                </tr>
              </thead>
              <tbody>
                \${(ov.auditLogs || []).slice(0, 25).map((log) => \`
                  <tr>
                    <td style="white-space:nowrap;">\${escapeHtml(formatJakartaDate(log.timestamp))}</td>
                    <td>\${escapeHtml(log.actor)}</td>
                    <td><strong>\${escapeHtml(log.action)}</strong></td>
                    <td>\${escapeHtml(log.detail)}</td>
                  </tr>
                \`).join('')}
              </tbody>
            </table>
          </div>
        \`;
      }

      if (state.adminSection === 'members') {
        const filtered = st.memberStatuses.filter((m) => {
          const matchName = !state.adminSearch || m.name.toLowerCase().includes(state.adminSearch.toLowerCase());
          const matchRole = state.adminRoleFilter === 'ALL' || m.role === state.adminRoleFilter;
          return matchName && matchRole;
        });

        return \`
          <h2 class="brand-font" style="font-size:1.4rem;color:var(--green-900);margin-bottom:14px;">Data 40 Anggota &amp; Status Pengisian</h2>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px;">
            <input type="text" style="max-width:300px;" placeholder="Cari nama lengkap..." value="\${escapeHtml(state.adminSearch)}" oninput="state.adminSearch=this.value;renderAdminPage();" />
            <select style="max-width:210px;" onchange="state.adminRoleFilter=this.value;renderAdminPage();">
              <option value="ALL" \${state.adminRoleFilter === 'ALL' ? 'selected' : ''}>Semua Peran (40)</option>
              <option value="Tim Inti" \${state.adminRoleFilter === 'Tim Inti' ? 'selected' : ''}>Tim Inti (7)</option>
              <option value="Anggota Reguler" \${state.adminRoleFilter === 'Anggota Reguler' ? 'selected' : ''}>Anggota Reguler (33)</option>
            </select>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nama Lengkap</th>
                  <th>Peran</th>
                  <th>Jabatan</th>
                  <th>Status</th>
                  <th>Waktu Kirim</th>
                </tr>
              </thead>
              <tbody>
                \${filtered.map((m) => \`
                  <tr>
                    <td><strong>\${escapeHtml(m.name)}</strong></td>
                    <td>\${escapeHtml(m.role)}</td>
                    <td>\${escapeHtml(m.position)}</td>
                    <td>\${m.submitted ? '<span class="badge badge-green">Sudah Mengisi</span>' : '<span class="badge badge-gold">Belum Mengisi</span>'}</td>
                    <td>\${m.submittedAt ? escapeHtml(formatJakartaDate(m.submittedAt)) : '-'}</td>
                  </tr>
                \`).join('')}
              </tbody>
            </table>
          </div>
        \`;
      }

      if (state.adminSection === 'core') {
        const coreMembers = state.meta.coreTeam || [];
        const regularNames = state.meta.regularMembers.map((r) => r.name);

        return \`
          <h2 class="brand-font" style="font-size:1.4rem;color:var(--green-900);margin-bottom:8px;">
            Data Tim Inti &amp; Pembagian Tugas Penerima
          </h2>
          <p style="font-size:0.88rem;color:var(--text-muted);margin-bottom:18px;">
            Pembagian penerima sesuai ketetapan peringkat 1–7, serta pengelolaan pernyataan kolektif Tim Inti (Apresiasi Positif &amp; Harapan Semester 2 tanpa atribusi pribadi).
          </p>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;margin-bottom:26px;">
            \${coreMembers.map((c) => \`
              <div class="glass-card" style="padding:16px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <span class="badge badge-gold">Peringkat \${c.rank}</span>
                  <span style="font-size:0.78rem;color:var(--text-muted);">\${c.assignedRecipients.length} Penerima</span>
                </div>
                <div style="font-weight:700;color:var(--green-900);">\${escapeHtml(c.name)}</div>
                <div style="font-size:0.82rem;color:var(--text-muted);margin-bottom:10px;">\${escapeHtml(c.position)}</div>
                <ol style="padding-left:18px;font-size:0.84rem;">
                  \${c.assignedRecipients.map((rec) => \`<li style="margin-bottom:3px;">\${escapeHtml(rec)}</li>\`).join('')}
                </ol>
              </div>
            \`).join('')}
          </div>

          <h3 class="brand-font" style="font-size:1.15rem;color:var(--green-900);margin-bottom:10px;">
            Pernyataan Kolektif Tim Inti (Per Anggota Reguler — Tanpa Atribusi Pribadi)
          </h3>
          <div style="display:flex;flex-direction:column;gap:12px;">
            \${regularNames.map((regName) => {
              const existing = (ov.coreCollectiveStatements || {})[regName] || {
                collectiveAppreciation: '',
                collectiveHope: ''
              };
              const safeKey = encodeURIComponent(regName);
              return \`
                <div class="glass-card" style="padding:16px;">
                  <div style="font-weight:700;color:var(--green-900);margin-bottom:10px;">
                    Penerima: \${escapeHtml(regName)}
                  </div>
                  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-bottom:10px;">
                    <div>
                      <label>Apresiasi Positif Kolektif Tim Inti</label>
                      <textarea id="coll_app_\${safeKey}" style="min-height:78px;">\${escapeHtml(existing.collectiveAppreciation || '')}</textarea>
                    </div>
                    <div>
                      <label>Harapan Semester 2 Kolektif Tim Inti</label>
                      <textarea id="coll_hope_\${safeKey}" style="min-height:78px;">\${escapeHtml(existing.collectiveHope || '')}</textarea>
                    </div>
                  </div>
                  <button class="btn btn-primary btn-sm" onclick="saveCollectiveStatement('\${safeKey}')">
                    Simpan Pernyataan Kolektif
                  </button>
                </div>
              \`;
            }).join('')}
          </div>
        \`;
      }

      // Kategori khusus atau Seluruh Respons
      let categoryLock = null;
      let sectionTitle = 'Seluruh Respons';
      if (state.adminSection === 'appreciation') {
        categoryLock = 'appreciation';
        sectionTitle = 'Hasil Apresiasi Positif';
      } else if (state.adminSection === 'hope') {
        categoryLock = 'hope';
        sectionTitle = 'Harapan Semester 2';
      } else if (state.adminSection === 'impression') {
        categoryLock = 'impression';
        sectionTitle = 'Kesan dan Pesan';
      } else if (state.adminSection === 'story') {
        categoryLock = 'story';
        sectionTitle = 'Cerita yang Membekas';
      }

      if (state.adminSection === 'responses' || categoryLock) {
        const allResp = ov.responses || [];
        const filteredResp = allResp.filter((r) => {
          const q = (state.adminSearch || '').toLowerCase().trim();
          const matchSearch =
            !q ||
            (r.senderName || '').toLowerCase().includes(q) ||
            (r.recipientName || '').toLowerCase().includes(q) ||
            (r.appreciation || '').toLowerCase().includes(q) ||
            (r.hope || '').toLowerCase().includes(q) ||
            (r.impression || '').toLowerCase().includes(q) ||
            (r.story || '').toLowerCase().includes(q);

          const matchSender = state.adminSenderFilter === 'ALL' || r.senderName === state.adminSenderFilter;
          const matchRecipient = state.adminRecipientFilter === 'ALL' || r.recipientName === state.adminRecipientFilter;

          let matchCat = true;
          const activeCat = categoryLock || state.adminCategoryFilter;
          if (activeCat === 'appreciation') matchCat = Boolean((r.appreciation || '').trim());
          if (activeCat === 'hope') matchCat = Boolean((r.hope || '').trim());
          if (activeCat === 'impression') matchCat = Boolean((r.impression || '').trim());
          if (activeCat === 'story') matchCat = Boolean((r.story || '').trim());

          return matchSearch && matchSender && matchRecipient && matchCat;
        });

        return \`
          <h2 class="brand-font" style="font-size:1.4rem;color:var(--green-900);margin-bottom:14px;">
            \${escapeHtml(sectionTitle)} (\${filteredResp.length})
          </h2>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin-bottom:16px;">
            <input type="text" placeholder="Cari nama atau isi tulisan..." value="\${escapeHtml(state.adminSearch)}" oninput="state.adminSearch=this.value;renderAdminPage();" />
            <select onchange="state.adminSenderFilter=this.value;renderAdminPage();">
              <option value="ALL">Semua Pengisi</option>
              \${state.meta.members.map((m) => \`<option value="\${escapeHtml(m.name)}" \${state.adminSenderFilter === m.name ? 'selected' : ''}>\${escapeHtml(m.name)}</option>\`).join('')}
            </select>
            <select onchange="state.adminRecipientFilter=this.value;renderAdminPage();">
              <option value="ALL">Semua Penerima</option>
              \${state.meta.members.map((m) => \`<option value="\${escapeHtml(m.name)}" \${state.adminRecipientFilter === m.name ? 'selected' : ''}>\${escapeHtml(m.name)}</option>\`).join('')}
            </select>
            \${!categoryLock ? \`
              <select onchange="state.adminCategoryFilter=this.value;renderAdminPage();">
                <option value="ALL" \${state.adminCategoryFilter === 'ALL' ? 'selected' : ''}>Semua Kategori</option>
                <option value="appreciation" \${state.adminCategoryFilter === 'appreciation' ? 'selected' : ''}>Apresiasi Positif</option>
                <option value="hope" \${state.adminCategoryFilter === 'hope' ? 'selected' : ''}>Harapan Semester 2</option>
                <option value="impression" \${state.adminCategoryFilter === 'impression' ? 'selected' : ''}>Kesan dan Pesan</option>
                <option value="story" \${state.adminCategoryFilter === 'story' ? 'selected' : ''}>Cerita yang Membekas</option>
              </select>
            \` : ''}
          </div>

          <div style="display:flex;flex-direction:column;gap:12px;">
            \${filteredResp.length === 0 ? \`
              <div class="glass-card" style="padding:20px;text-align:center;color:var(--text-muted);">
                Tidak ada respons yang sesuai dengan filter.
              </div>
            \` : filteredResp.map((r) => \`
              <div class="glass-card" style="padding:16px;">
                <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
                  <div>
                    <span class="badge badge-green">Dari: \${escapeHtml(r.senderName)}</span>
                    <span style="margin:0 4px;">→</span>
                    <span class="badge badge-gold">Kepada: \${escapeHtml(r.recipientName)}</span>
                  </div>
                  <div style="display:flex;gap:6px;">
                    <button class="btn btn-secondary btn-sm" onclick="openEditResponseModal('\${escapeHtml(r.id)}')">Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="confirmDeleteResponse('\${escapeHtml(r.id)}')">Hapus</button>
                  </div>
                </div>
                \${(!categoryLock || categoryLock === 'appreciation') && r.appreciation ? \`
                  <p style="font-size:0.88rem;margin-bottom:6px;"><strong>Apresiasi Positif:</strong> \${escapeHtml(r.appreciation)}</p>
                \` : ''}
                \${(!categoryLock || categoryLock === 'hope') && r.hope ? \`
                  <p style="font-size:0.88rem;margin-bottom:6px;"><strong>Harapan Semester 2:</strong> \${escapeHtml(r.hope)}</p>
                \` : ''}
                \${(!categoryLock || categoryLock === 'impression') && r.impression ? \`
                  <p style="font-size:0.88rem;margin-bottom:6px;"><strong>Kesan dan Pesan:</strong> \${escapeHtml(r.impression)}</p>
                \` : ''}
                \${(!categoryLock || categoryLock === 'story') && r.story ? \`
                  <p style="font-size:0.88rem;"><strong>Cerita yang Membekas:</strong> \${escapeHtml(r.story)}</p>
                \` : ''}
              </div>
            \`).join('')}
          </div>
        \`;
      }

      if (state.adminSection === 'settings') {
        const s = ov.settings;
        return \`
          <h2 class="brand-font" style="font-size:1.4rem;color:var(--green-900);margin-bottom:14px;">Pengaturan Website &amp; Keamanan Admin</h2>

          <div class="glass-card" style="padding:18px;margin-bottom:20px;">
            <h3 class="brand-font" style="font-size:1.08rem;color:var(--green-900);margin-bottom:12px;">Identitas &amp; Teks Pembuka</h3>
            <div style="margin-bottom:12px;">
              <label for="setProgramName">Nama Program</label>
              <input type="text" id="setProgramName" value="\${escapeHtml(s.programName)}" />
            </div>
            <div style="margin-bottom:12px;">
              <label for="setWelcomeQuote">Kalimat Pembuka</label>
              <textarea id="setWelcomeQuote">\${escapeHtml(s.welcomeQuote)}</textarea>
            </div>
            <div style="margin-bottom:12px;">
              <label for="setPurposeText">Penjelasan Tujuan Program</label>
              <textarea id="setPurposeText">\${escapeHtml(s.purposeText)}</textarea>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-bottom:14px;">
              <div>
                <label for="setSchoolLogo">URL / Data Gambar Logo SMP Al-Chasanah (Opsional)</label>
                <input type="text" id="setSchoolLogo" value="\${escapeHtml(s.logos?.schoolLogoUrl || '')}" placeholder="Kosongkan untuk pakai emblem ilustratif" />
              </div>
              <div>
                <label for="setOsisLogo">URL / Data Gambar Logo OSIS SMP Al-Chasanah (Opsional)</label>
                <input type="text" id="setOsisLogo" value="\${escapeHtml(s.logos?.osisLogoUrl || '')}" placeholder="Kosongkan untuk pakai emblem ilustratif" />
              </div>
            </div>
            <button class="btn btn-primary" onclick="saveWebsiteSettings()">Simpan Pengaturan Website</button>
          </div>

          <div class="glass-card" style="padding:18px;">
            <h3 class="brand-font" style="font-size:1.08rem;color:var(--green-900);margin-bottom:10px;">Ganti Kode Akses Admin</h3>
            <p style="font-size:0.84rem;color:var(--text-muted);margin-bottom:12px;">
              Kode baru akan di-hash di sisi server. Setelah diganti, gunakan kode baru tersebut untuk login berikutnya.
            </p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
              <input type="password" id="newAdminCodeInput" style="max-width:280px;" placeholder="Masukkan kode akses admin baru (min. 4 karakter)" />
              <button class="btn btn-gold" onclick="changeAdminPasscode()">Perbarui Kode Akses</button>
            </div>
          </div>
        \`;
      }

      if (state.adminSection === 'schedule') {
        const rel = ov.settings.releaseSchedule;
        const statusNow = ov.releaseStatus;
        return \`
          <h2 class="brand-font" style="font-size:1.4rem;color:var(--green-900);margin-bottom:8px;">Pengaturan Jadwal Pembukaan Hasil</h2>
          <p style="font-size:0.88rem;color:var(--text-muted);margin-bottom:18px;">
            Zona waktu acuan: <strong>Asia/Jakarta (WIB)</strong>. Target awal 5–6 Januari 2027, dapat diubah kapan saja atau ditutup/dibuka manual oleh Admin.
          </p>

          <div class="glass-card" style="padding:16px;margin-bottom:18px;background:rgba(220,252,231,0.4);">
            <div style="font-size:0.86rem;">
              <strong>Status Saat Ini:</strong>
              <span class="badge \${statusNow.isOpen ? 'badge-green' : 'badge-gold'}" style="margin-left:6px;">
                \${statusNow.isOpen ? 'TERBUKA UNTUK ANGGOTA' : 'TERKUNCI (BELUM RILIS)'}
              </span>
            </div>
            <div style="font-size:0.84rem;color:var(--text-muted);margin-top:6px;">
              Jadwal Tercatat: <strong>\${escapeHtml(formatJakartaDate(rel.openAt))}</strong> • \${escapeHtml(statusNow.reason)}
            </div>
          </div>

          <div class="glass-card" style="padding:18px;">
            <div style="margin-bottom:14px;">
              <label for="schedOpenAt">Tanggal &amp; Jam Pembukaan (Waktu Asia/Jakarta)</label>
              <input type="datetime-local" id="schedOpenAt" value="\${toDatetimeLocalJakarta(rel.openAt)}" />
            </div>

            <div style="margin-bottom:14px;">
              <label for="schedNote">Pesan Pengumuman Sebelum Rilis</label>
              <textarea id="schedNote" style="min-height:78px;">\${escapeHtml(rel.announcementNote || '')}</textarea>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:18px;margin-bottom:18px;">
              <label style="display:inline-flex;align-items:center;gap:8px;font-weight:500;cursor:pointer;">
                <input type="checkbox" id="schedForceOpen" \${rel.forceOpen ? 'checked' : ''} style="width:auto;" />
                Buka akses sekarang (override jadwal)
              </label>
              <label style="display:inline-flex;align-items:center;gap:8px;font-weight:500;cursor:pointer;">
                <input type="checkbox" id="schedForceClosed" \${rel.forceClosed ? 'checked' : ''} style="width:auto;" />
                Tutup kembali akses hasil
              </label>
            </div>

            <button class="btn btn-primary" onclick="saveReleaseSchedule()">Simpan Jadwal &amp; Status Akses</button>
          </div>
        \`;
      }

      if (state.adminSection === 'export') {
        return \`
          <h2 class="brand-font" style="font-size:1.4rem;color:var(--green-900);margin-bottom:10px;">Export &amp; Cetak Data</h2>
          <p style="font-size:0.88rem;color:var(--text-muted);margin-bottom:20px;">
            Unduh seluruh respons dan rekapitulasi dari database dalam format CSV, laporan siap cetak/PDF, atau cetak langsung halaman ini.
          </p>

          <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:24px;" class="no-print">
            <button class="btn btn-primary" onclick="downloadResponsesCsv()">
              ⬇ Unduh Data CSV
            </button>
            <button class="btn btn-gold" onclick="downloadPrintableReportHtml()">
              📄 Unduh Laporan Siap PDF (.HTML)
            </button>
            <button class="btn btn-secondary" onclick="window.print()">
              🖨 Cetak Halaman (Print / Save as PDF)
            </button>
          </div>

          <div class="glass-card" style="padding:18px;">
            <h3 class="brand-font" style="font-size:1.05rem;color:var(--green-900);margin-bottom:8px;">Tips Menyimpan PDF</h3>
            <p style="font-size:0.86rem;color:var(--text-muted);">
              Klik <strong>Unduh Laporan Siap PDF (.HTML)</strong> lalu buka berkas di Google Chrome dan tekan <strong>Ctrl+P / Cmd+P → Save as PDF</strong>, atau gunakan tombol <strong>Cetak Halaman</strong>.
            </p>
          </div>
        \`;
      }
    }

    async function saveCollectiveStatement(encodedRecipient) {
      const recipientName = decodeURIComponent(encodedRecipient);
      const appEl = document.getElementById(\`coll_app_\${encodedRecipient}\`);
      const hopeEl = document.getElementById(\`coll_hope_\${encodedRecipient}\`);
      try {
        await apiRequest('/api/admin/collective-statement', {
          method: 'POST',
          body: JSON.stringify({
            recipientName,
            collectiveAppreciation: appEl ? appEl.value : '',
            collectiveHope: hopeEl ? hopeEl.value : ''
          })
        });
        showToast(\`Pernyataan kolektif untuk \${recipientName} disimpan.\`);
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    function openEditResponseModal(responseId) {
      const r = (state.adminOverview?.responses || []).find((item) => item.id === responseId);
      if (!r) return;
      openModal(\`
        <h3 class="brand-font" style="font-size:1.2rem;color:var(--green-900);margin-bottom:6px;">Edit Respons</h3>
        <p style="font-size:0.82rem;color:var(--text-muted);margin-bottom:14px;">
          Dari: <strong>\${escapeHtml(r.senderName)}</strong> → Kepada: <strong>\${escapeHtml(r.recipientName)}</strong>
        </p>
        <div style="margin-bottom:10px;">
          <label>Apresiasi Positif</label>
          <textarea id="edit_app" style="min-height:68px;">\${escapeHtml(r.appreciation || '')}</textarea>
        </div>
        <div style="margin-bottom:10px;">
          <label>Harapan Semester 2</label>
          <textarea id="edit_hope" style="min-height:68px;">\${escapeHtml(r.hope || '')}</textarea>
        </div>
        <div style="margin-bottom:10px;">
          <label>Kesan dan Pesan</label>
          <textarea id="edit_imp" style="min-height:68px;">\${escapeHtml(r.impression || '')}</textarea>
        </div>
        <div style="margin-bottom:16px;">
          <label>Cerita yang Membekas</label>
          <textarea id="edit_story" style="min-height:68px;">\${escapeHtml(r.story || '')}</textarea>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button class="btn btn-secondary btn-sm" onclick="closeModal()">Batal</button>
          <button class="btn btn-primary btn-sm" onclick="submitEditResponse('\${escapeHtml(r.id)}')">Simpan Perubahan</button>
        </div>
      \`);
    }

    async function submitEditResponse(id) {
      try {
        await apiRequest(\`/api/admin/responses/\${encodeURIComponent(id)}\`, {
          method: 'PUT',
          body: JSON.stringify({
            appreciation: document.getElementById('edit_app').value,
            hope: document.getElementById('edit_hope').value,
            impression: document.getElementById('edit_imp').value,
            story: document.getElementById('edit_story').value
          })
        });
        closeModal();
        showToast('Respons berhasil diperbarui.');
        await renderAdminPage();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    function confirmDeleteResponse(responseId) {
      const r = (state.adminOverview?.responses || []).find((item) => item.id === responseId);
      if (!r) return;
      openModal(\`
        <h3 class="brand-font" style="font-size:1.2rem;color:#991b1b;margin-bottom:8px;">Konfirmasi Hapus Respons</h3>
        <p style="font-size:0.9rem;color:var(--text-main);margin-bottom:18px;">
          Yakin ingin menghapus respons dari <strong>\${escapeHtml(r.senderName)}</strong> untuk <strong>\${escapeHtml(r.recipientName)}</strong>? Tindakan ini akan dicatat di audit log.
        </p>
        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button class="btn btn-secondary btn-sm" onclick="closeModal()">Batal</button>
          <button class="btn btn-danger btn-sm" onclick="executeDeleteResponse('\${escapeHtml(r.id)}')">Ya, Hapus</button>
        </div>
      \`);
    }

    async function executeDeleteResponse(id) {
      try {
        await apiRequest(\`/api/admin/responses/\${encodeURIComponent(id)}\`, {
          method: 'DELETE'
        });
        closeModal();
        showToast('Respons berhasil dihapus.');
        await renderAdminPage();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    async function saveWebsiteSettings() {
      try {
        await apiRequest('/api/admin/settings', {
          method: 'POST',
          body: JSON.stringify({
            programName: document.getElementById('setProgramName').value,
            welcomeQuote: document.getElementById('setWelcomeQuote').value,
            purposeText: document.getElementById('setPurposeText').value,
            logos: {
              schoolLogoUrl: document.getElementById('setSchoolLogo').value.trim(),
              osisLogoUrl: document.getElementById('setOsisLogo').value.trim()
            }
          })
        });
        await refreshMeta();
        showToast('Pengaturan website berhasil disimpan.');
        await renderAdminPage();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    async function changeAdminPasscode() {
      const newCode = document.getElementById('newAdminCodeInput').value;
      try {
        await apiRequest('/api/admin/change-passcode', {
          method: 'POST',
          body: JSON.stringify({ newPasscode: newCode })
        });
        document.getElementById('newAdminCodeInput').value = '';
        showToast('Kode akses admin berhasil diperbarui.');
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    async function saveReleaseSchedule() {
      const localVal = document.getElementById('schedOpenAt').value;
      const openAt = localVal ? \`\${localVal}:00+07:00\` : '2027-01-05T08:00:00+07:00';
      const forceOpen = document.getElementById('schedForceOpen').checked;
      const forceClosed = document.getElementById('schedForceClosed').checked;
      const announcementNote = document.getElementById('schedNote').value;

      try {
        await apiRequest('/api/admin/schedule', {
          method: 'POST',
          body: JSON.stringify({ openAt, forceOpen, forceClosed, announcementNote })
        });
        await refreshMeta();
        showToast('Jadwal pembukaan hasil berhasil diperbarui.');
        await renderAdminPage();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    async function downloadResponsesCsv() {
      try {
        const res = await fetch('/api/admin/export-csv', {
          headers: { Authorization: \`Bearer \${state.adminToken}\` }
        });
        if (!res.ok) throw new Error('Gagal mengunduh CSV');
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'a-letter-to-remember-osis-al-chasanah.csv';
        a.click();
        URL.revokeObjectURL(url);
        showToast('Berkas CSV berhasil diunduh.');
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    async function downloadPrintableReportHtml() {
      try {
        const res = await fetch('/api/admin/export-report', {
          headers: { Authorization: \`Bearer \${state.adminToken}\` }
        });
        if (!res.ok) throw new Error('Gagal membuat laporan');
        const htmlText = await res.text();
        const blob = new Blob([htmlText], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'laporan-a-letter-to-remember-osis-al-chasanah.html';
        a.click();
        URL.revokeObjectURL(url);
        showToast('Laporan siap PDF (.html) berhasil diunduh.');
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    // ========================================================================
    // BOOTSTRAP AWAL
    // ========================================================================
    (async function initApp() {
      await refreshMeta();
      renderMemberPage();
    })();
  </script>
</body>
</html>
`;

// ============================================================================
// REST API & ROUTER SERVER
// ============================================================================
const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = parsedUrl.pathname;
    const method = req.method || 'GET';

    // Serve Frontend SPA Terpadu
    if (method === 'GET' && pathname === '/') {
      return sendHtml(res, FRONTEND_HTML);
    }

    // Endpoint Publik: Metadata Anggota (40 nama resmi), Pengaturan Tampilan, & Status Rilis
    if (method === 'GET' && pathname === '/api/meta') {
      return sendJson(res, 200, {
        members: ALL_40_MEMBERS,
        coreTeam: CORE_TEAM,
        regularMembers: REGULAR_MEMBERS,
        settings: {
          programName: db.settings.programName,
          organizationName: db.settings.organizationName,
          schoolName: db.settings.schoolName,
          themeTagline: db.settings.themeTagline,
          welcomeQuote: db.settings.welcomeQuote,
          purposeText: db.settings.purposeText,
          logos: db.settings.logos
        },
        releaseStatus: getReleaseStatus()
      });
    }

    // Ambil draf pengisian anggota berdasarkan nama lengkap pengisi
    if (method === 'GET' && pathname === '/api/member-draft') {
      const senderName = (parsedUrl.searchParams.get('sender') || '').trim();
      const sender = getMemberByName(senderName);
      if (!sender) {
        return sendJson(res, 404, { message: 'Nama anggota tidak ditemukan dalam daftar resmi.' });
      }
      const statusObj = db.submissionsStatus[senderName] || {};
      return sendJson(res, 200, {
        sender,
        draftsByRecipient: statusObj.draftsByRecipient || {},
        submitted: Boolean(statusObj.submitted)
      });
    }

    // Simpan draf sementara ke database
    if (method === 'POST' && pathname === '/api/member-draft') {
      const body = await parseJsonBody(req);
      const senderName = (body.senderName || '').trim();
      const sender = getMemberByName(senderName);
      if (!sender) {
        return sendJson(res, 400, { message: 'Pengisi tidak valid.' });
      }

      const prev = db.submissionsStatus[senderName] || {};
      const draftsByRecipient = typeof body.draftsByRecipient === 'object' && body.draftsByRecipient !== null
        ? body.draftsByRecipient
        : {};

      const expectedRecipients =
        sender.role === 'Tim Inti' ? sender.assignedRecipients : CORE_TEAM.map((c) => c.name);

      const completedCount = expectedRecipients.filter((recName) => {
        const d = draftsByRecipient[recName] || {};
        if (sender.role === 'Tim Inti') return Boolean((d.impression || '').trim());
        return Boolean((d.appreciation || '').trim() && (d.hope || '').trim());
      }).length;

      db.submissionsStatus[senderName] = {
        ...prev,
        draftsByRecipient,
        draftSavedAt: new Date().toISOString(),
        completedRecipientsCount: completedCount
      };
      saveDatabase(db);
      return sendJson(res, 200, { message: 'Draf disimpan.' });
    }

    // Kirim seluruh jawaban anggota ke database
    if (method === 'POST' && pathname === '/api/submit-responses') {
      const body = await parseJsonBody(req);
      const senderName = (body.senderName || '').trim();
      const sender = getMemberByName(senderName);
      if (!sender) {
        return sendJson(res, 400, { message: 'Pengisi tidak dikenali.' });
      }

      const draftsByRecipient = body.draftsByRecipient || {};
      const expectedRecipients =
        sender.role === 'Tim Inti' ? sender.assignedRecipients : CORE_TEAM.map((c) => c.name);

      // Validasi ketatnya peran di server
      for (const recName of expectedRecipients) {
        const d = draftsByRecipient[recName] || {};
        if (sender.role === 'Tim Inti') {
          if (!(d.impression || '').trim()) {
            return sendJson(res, 400, {
              message: `Kesan dan Pesan wajib diisi untuk ${recName}.`
            });
          }
        } else {
          if (!(d.appreciation || '').trim() || !(d.hope || '').trim()) {
            return sendJson(res, 400, {
              message: `Apresiasi Positif dan Harapan Semester 2 wajib diisi untuk ${recName}.`
            });
          }
        }
      }

      // Hapus respons lama dari pengirim yang sama agar pengiriman ulang bersifat bersih/idempoten
      db.responses = db.responses.filter((r) => r.senderName !== senderName);

      const nowIso = new Date().toISOString();
      for (const recName of expectedRecipients) {
        const d = draftsByRecipient[recName] || {};
        db.responses.push({
          id: crypto.randomUUID(),
          senderName: sender.name,
          senderRole: sender.role,
          recipientName: recName,
          appreciation: sender.role === 'Anggota Reguler' ? (d.appreciation || '').trim() : '',
          hope: sender.role === 'Anggota Reguler' ? (d.hope || '').trim() : '',
          impression: (d.impression || '').trim(),
          story: (d.story || '').trim(),
          createdAt: nowIso,
          updatedAt: nowIso
        });
      }

      db.submissionsStatus[senderName] = {
        draftsByRecipient,
        submitted: true,
        submittedAt: nowIso,
        draftSavedAt: nowIso,
        completedRecipientsCount: expectedRecipients.length
      };

      addAuditLog(
        sender.name,
        'Kirim Jawaban',
        `${sender.name} (${sender.role}) mengirim ${expectedRecipients.length} respons.`
      );
      saveDatabase(db);

      return sendJson(res, 200, { message: 'Seluruh jawaban berhasil disimpan ke database.' });
    }

    // Endpoint Lihat Hasil: Terkunci sebelum jadwal rilis & hanya mengembalikan surat milik penerima bersangkutan
    if (method === 'GET' && pathname === '/api/my-results') {
      const rel = getReleaseStatus();
      if (!rel.isOpen) {
        return sendJson(res, 403, {
          message: 'Halaman hasil belum terbuka sesuai jadwal rilis.',
          releaseStatus: rel
        });
      }

      const recipientName = (parsedUrl.searchParams.get('recipient') || '').trim();
      const recipientMember = getMemberByName(recipientName);
      if (!recipientMember) {
        return sendJson(res, 400, { message: 'Nama penerima tidak valid.' });
      }

      // Hanya ambil respons yang ditujukan khusus ke recipientName (tidak membuka seluruh database)
      const personalLetters = db.responses
        .filter((r) => r.recipientName === recipientName)
        .map((r) => ({
          senderName: r.senderName,
          senderRole: r.senderRole,
          appreciation: r.appreciation,
          hope: r.hope,
          impression: r.impression,
          story: r.story,
          createdAt: r.createdAt
        }));

      const collectiveStatement =
        recipientMember.role === 'Anggota Reguler'
          ? db.coreCollectiveStatements[recipientName] || null
          : null;

      return sendJson(res, 200, {
        recipientName: recipientMember.name,
        role: recipientMember.role,
        position: recipientMember.position,
        collectiveStatement,
        personalLetters
      });
    }

    // ========================================================================
    // ENDPOINT ADMIN (TERLINDUNGI OTORISASI SERVER)
    // ========================================================================
    if (method === 'POST' && pathname === '/api/admin/login') {
      const body = await parseJsonBody(req);
      const passcode = String(body.passcode || '');
      const valid = verifySecret(passcode, db.adminAuth.passwordHash);
      if (!valid) {
        addAuditLog('Anonim', 'Login Admin Gagal', 'Percobaan login admin dengan kode tidak valid.');
        saveDatabase(db);
        return sendJson(res, 401, { message: 'Kode akses admin tidak valid.' });
      }

      const token = generateToken();
      activeAdminSessions.set(token, {
        createdAt: Date.now(),
        expiresAt: Date.now() + SESSION_TTL_MS
      });

      addAuditLog('Admin', 'Login Admin Berhasil', 'Sesi dashboard admin dibuka.');
      saveDatabase(db);

      return sendJson(res, 200, { token });
    }

    if (method === 'POST' && pathname === '/api/admin/logout') {
      const authHeader = req.headers['authorization'] || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      if (token) activeAdminSessions.delete(token);
      return sendJson(res, 200, { message: 'Logout berhasil.' });
    }

    // Semua endpoint /api/admin/* di bawah ini wajib lolos verifikasi token server
    if (pathname.startsWith('/api/admin/')) {
      if (!isAdminAuthorized(req)) {
        return sendJson(res, 401, { message: 'Akses ditolak. Silakan login sebagai Admin.' });
      }

      if (method === 'GET' && pathname === '/api/admin/overview') {
        return sendJson(res, 200, {
          stats: computeAdminStats(),
          responses: db.responses,
          coreCollectiveStatements: db.coreCollectiveStatements,
          settings: db.settings,
          releaseStatus: getReleaseStatus(),
          auditLogs: db.auditLogs
        });
      }

      if (method === 'POST' && pathname === '/api/admin/collective-statement') {
        const body = await parseJsonBody(req);
        const recipientName = (body.recipientName || '').trim();
        const target = getMemberByName(recipientName);
        if (!target || target.role !== 'Anggota Reguler') {
          return sendJson(res, 400, { message: 'Penerima pernyataan kolektif harus Anggota Reguler.' });
        }

        db.coreCollectiveStatements[recipientName] = {
          collectiveAppreciation: (body.collectiveAppreciation || '').trim(),
          collectiveHope: (body.collectiveHope || '').trim(),
          updatedAt: new Date().toISOString(),
          attributedTo: 'Tim Inti'
        };
        addAuditLog('Admin', 'Update Pernyataan Kolektif', `Pernyataan kolektif Tim Inti untuk ${recipientName} diperbarui.`);
        saveDatabase(db);
        return sendJson(res, 200, { message: 'Pernyataan kolektif disimpan.' });
      }

      if (method === 'PUT' && pathname.startsWith('/api/admin/responses/')) {
        const id = decodeURIComponent(pathname.replace('/api/admin/responses/', ''));
        const idx = db.responses.findIndex((r) => r.id === id);
        if (idx === -1) {
          return sendJson(res, 404, { message: 'Respons tidak ditemukan.' });
        }
        const body = await parseJsonBody(req);
        db.responses[idx] = {
          ...db.responses[idx],
          appreciation: body.appreciation !== undefined ? String(body.appreciation).trim() : db.responses[idx].appreciation,
          hope: body.hope !== undefined ? String(body.hope).trim() : db.responses[idx].hope,
          impression: body.impression !== undefined ? String(body.impression).trim() : db.responses[idx].impression,
          story: body.story !== undefined ? String(body.story).trim() : db.responses[idx].story,
          updatedAt: new Date().toISOString()
        };
        addAuditLog(
          'Admin',
          'Edit Respons',
          `Mengedit respons dari ${db.responses[idx].senderName} untuk ${db.responses[idx].recipientName}.`
        );
        saveDatabase(db);
        return sendJson(res, 200, { message: 'Respons diperbarui.' });
      }

      if (method === 'DELETE' && pathname.startsWith('/api/admin/responses/')) {
        const id = decodeURIComponent(pathname.replace('/api/admin/responses/', ''));
        const idx = db.responses.findIndex((r) => r.id === id);
        if (idx === -1) {
          return sendJson(res, 404, { message: 'Respons tidak ditemukan.' });
        }
        const removed = db.responses[idx];
        db.responses.splice(idx, 1);
        addAuditLog(
          'Admin',
          'Hapus Respons',
          `Menghapus respons dari ${removed.senderName} untuk ${removed.recipientName}.`
        );
        saveDatabase(db);
        return sendJson(res, 200, { message: 'Respons dihapus.' });
      }

      if (method === 'POST' && pathname === '/api/admin/settings') {
        const body = await parseJsonBody(req);
        if (body.programName) db.settings.programName = String(body.programName).trim();
        if (body.welcomeQuote !== undefined) db.settings.welcomeQuote = String(body.welcomeQuote);
        if (body.purposeText !== undefined) db.settings.purposeText = String(body.purposeText);
        if (body.logos && typeof body.logos === 'object') {
          db.settings.logos = {
            schoolLogoUrl: String(body.logos.schoolLogoUrl || '').trim(),
            osisLogoUrl: String(body.logos.osisLogoUrl || '').trim()
          };
        }
        addAuditLog('Admin', 'Update Pengaturan Website', 'Identitas teks/logo website diperbarui.');
        saveDatabase(db);
        return sendJson(res, 200, { message: 'Pengaturan disimpan.' });
      }

      if (method === 'POST' && pathname === '/api/admin/change-passcode') {
        const body = await parseJsonBody(req);
        const newPasscode = String(body.newPasscode || '');
        if (newPasscode.length < 4) {
          return sendJson(res, 400, { message: 'Kode akses baru minimal 4 karakter.' });
        }
        db.adminAuth.passwordHash = hashSecret(newPasscode);
        db.adminAuth.updatedAt = new Date().toISOString();
        addAuditLog('Admin', 'Ganti Kode Akses Admin', 'Kode akses admin diperbarui dan di-hash ulang.');
        saveDatabase(db);
        return sendJson(res, 200, { message: 'Kode akses admin berhasil diperbarui.' });
      }

      if (method === 'POST' && pathname === '/api/admin/schedule') {
        const body = await parseJsonBody(req);
        if (body.openAt) {
          const ms = parseJakartaDateToMs(body.openAt);
          if (!ms) {
            return sendJson(res, 400, { message: 'Format tanggal & waktu tidak valid.' });
          }
          db.settings.releaseSchedule.openAt = String(body.openAt).trim();
        }
        db.settings.releaseSchedule.forceOpen = Boolean(body.forceOpen);
        db.settings.releaseSchedule.forceClosed = Boolean(body.forceClosed);
        if (db.settings.releaseSchedule.forceOpen && db.settings.releaseSchedule.forceClosed) {
          db.settings.releaseSchedule.forceClosed = false;
        }
        if (body.announcementNote !== undefined) {
          db.settings.releaseSchedule.announcementNote = String(body.announcementNote);
        }
        addAuditLog(
          'Admin',
          'Update Jadwal Rilis',
          `Jadwal: ${db.settings.releaseSchedule.openAt} | ForceOpen: ${db.settings.releaseSchedule.forceOpen} | ForceClosed: ${db.settings.releaseSchedule.forceClosed}`
        );
        saveDatabase(db);
        return sendJson(res, 200, { message: 'Jadwal rilis diperbarui.' });
      }

      if (method === 'GET' && pathname === '/api/admin/export-csv') {
        const escapeCsv = (val) => {
          const s = String(val ?? '').replace(/"/g, '""');
          return `"${s}"`;
        };
        const headers = [
          'ID',
          'Pengirim',
          'Peran Pengirim',
          'Penerima',
          'Apresiasi Positif',
          'Harapan Semester 2',
          'Kesan dan Pesan',
          'Cerita yang Membekas',
          'Waktu Dibuat'
        ];
        const rows = db.responses.map((r) => [
          escapeCsv(r.id),
          escapeCsv(r.senderName),
          escapeCsv(r.senderRole),
          escapeCsv(r.recipientName),
          escapeCsv(r.appreciation),
          escapeCsv(r.hope),
          escapeCsv(r.impression),
          escapeCsv(r.story),
          escapeCsv(r.createdAt)
        ].join(','));

        const csvContent = [headers.map(escapeCsv).join(','), ...rows].join('\n');
        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="a-letter-to-remember-osis-al-chasanah.csv"'
        });
        return res.end('\uFEFF' + csvContent);
      }

      if (method === 'GET' && pathname === '/api/admin/export-report') {
        const stats = computeAdminStats();
        const reportHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Laporan A Letter to Remember — OSIS SMP Al-Chasanah</title>
  <style>
    body { font-family: Arial, sans-serif; color: #132a1d; padding: 28px; line-height: 1.5; }
    h1 { color: #14532d; margin-bottom: 4px; }
    .meta { color: #4b6354; font-size: 0.9rem; margin-bottom: 20px; }
    .summary { display: flex; gap: 18px; flex-wrap: wrap; margin-bottom: 22px; }
    .box { border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px 16px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 0.85rem; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; vertical-align: top; }
    th { background: #dcfce7; color: #14532d; }
  </style>
</head>
<body>
  <h1>A LETTER TO REMEMBER — OSIS SMP Al-Chasanah</h1>
  <div class="meta">Tema: Appreciation, Reflection, and Hope • Dicetak: ${escapeHtml(formatJakartaDate(new Date().toISOString()))}</div>
  <div class="summary">
    <div class="box"><strong>Total Anggota:</strong> ${stats.totalMembers}</div>
    <div class="box"><strong>Tim Inti:</strong> ${stats.totalCore}</div>
    <div class="box"><strong>Anggota Reguler:</strong> ${stats.totalRegular}</div>
    <div class="box"><strong>Sudah Mengisi:</strong> ${stats.completedCount} (${stats.completionPercentage}%)</div>
    <div class="box"><strong>Total Respons:</strong> ${stats.totalResponses}</div>
  </div>
  <h2>Daftar Seluruh Respons</h2>
  <table>
    <thead>
      <tr>
        <th>Pengirim</th>
        <th>Penerima</th>
        <th>Apresiasi Positif</th>
        <th>Harapan Semester 2</th>
        <th>Kesan dan Pesan</th>
        <th>Cerita yang Membekas</th>
      </tr>
    </thead>
    <tbody>
      ${db.responses.map((r) => `
        <tr>
          <td>${escapeHtml(r.senderName)}<br/><small>(${escapeHtml(r.senderRole)})</small></td>
          <td>${escapeHtml(r.recipientName)}</td>
          <td>${escapeHtml(r.appreciation || '-')}</td>
          <td>${escapeHtml(r.hope || '-')}</td>
          <td>${escapeHtml(r.impression || '-')}</td>
          <td>${escapeHtml(r.story || '-')}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>
</body>
</html>`;
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Content-Disposition': 'attachment; filename="laporan-a-letter-to-remember-osis-al-chasanah.html"'
        });
        return res.end(reportHtml);
      }
    }

    return sendJson(res, 404, { message: 'Endpoint tidak ditemukan.' });
  } catch (err) {
    console.error('Server error:', err);
    return sendJson(res, 500, { message: 'Terjadi kesalahan internal pada server.' });
  }
});

server.listen(PORT, () => {
  console.log(`====================================================================`);
  console.log(`A LETTER TO REMEMBER — OSIS SMP Al-Chasanah`);
  console.log(`Server aktif di: http://localhost:${PORT}`);
  console.log(`Zona waktu jadwal rilis: Asia/Jakarta`);
  console.log(`Kode akses admin awal: zein (di-hash scrypt di database.json)`);
  console.log(`====================================================================`);
});