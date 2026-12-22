import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new DatabaseSync(path.join(__dirname, "careerkos.db"));

db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('student','employer','admin')),
  company TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS opportunities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  location TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('job','internship','training','scholarship','volunteer')),
  category TEXT DEFAULT 'General',
  description TEXT NOT NULL,
  requirements TEXT DEFAULT '',
  deadline TEXT,
  apply_link TEXT DEFAULT '',
  salary TEXT DEFAULT '',
  created_by INTEGER NOT NULL,
  approved INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS saved (
  user_id INTEGER NOT NULL,
  opportunity_id INTEGER NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, opportunity_id),
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY(opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  opportunity_id INTEGER NOT NULL,
  message TEXT DEFAULT '',
  cv_link TEXT DEFAULT '',
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending','review','accepted','rejected')),
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, opportunity_id),
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY(opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE
);
`);

// Seed admin if none exists
const admin = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
if (!admin) {
  const hash = bcrypt.hashSync("admin123", 10);
  db.prepare(
    "INSERT INTO users (name, email, password, role, company) VALUES (?, ?, ?, ?, ?)"
  ).run("Admin CareerKos", "admin@careerkos.com", hash, "admin", "CareerKos");
  console.log("Seeded admin: admin@careerkos.com / admin123");
}

// Seed sample opportunities (idempotent: adds missing ones, refreshes deadlines)
const samples = [
  // ── Teknologji / IT ──────────────────────────────────────────────
  ["Frontend Developer Intern", "Starlabs", "Prishtinë", "internship", "Teknologji",
   "Praktikë 3-mujore për studentë që duan të mësojnë React dhe zhvillim web. Do të punoni me ekipin tonë në projekte reale me klientë ndërkombëtarë.",
   "Njohuri bazike në HTML, CSS, JavaScript. Student ose i sapodiplomuar.", "2027-02-15", "", "Paguar"],
  ["Junior Backend Developer", "Kutia", "Prishtinë", "job", "Teknologji",
   "Kërkojmë zhvillues backend junior për të punuar me Node.js dhe API REST. Ofrojmë mentorim, kod review dhe ambient profesional në ekipin e platformës.",
   "Njohuri në Node.js, SQL dhe Git. Dëshirë për të mësuar.", "2027-01-31", "https://kutia.net/careers", "€600-900"],
  ["Software Engineer Intern", "Gjirafa", "Prishtinë", "internship", "Teknologji",
   "Praktikë 6-mujore në ekipin e zhvillimit të produkteve. Punon në projekte reale me React, Node.js dhe mikroshërbime, me mentorim të vazhdueshëm.",
   "Student në vitin e 3-të ose 4-të të shkencave kompjuterike. Bazat e programimit dhe dëshira për të mësuar.", "2027-03-01", "", "€300/muaj"],
  ["Mobile Developer (Flutter)", "Solaborate", "Prishtinë", "job", "Teknologji",
   "Zhvillues aplikacionesh mobile me Flutter për produktin tonë global të komunikimit. Punë hibride, 3 ditë në zyrë.",
   "Përvojë 1+ vit me Flutter/Dart, njohuri të REST API dhe Git.", "2027-02-20", "", "€900-1400"],
  ["Junior Data Analyst", "Frakton", "Prishtinë", "job", "Teknologji",
   "Analizo të dhëna produkti dhe përgatit raporte për ekipin e menaxhimit. Mundësi për rritje drejt Data Engineering.",
   "Njohuri në Excel/SQL, bazat e Python-it. Vëmendje ndaj detajeve.", "2027-02-10", "", "€700-1000"],
  ["Network Engineer Trainee", "Vala", "Prishtinë", "training", "Teknologji",
   "Program trajnimi 6-mujor në rrjetet e telekomunikacionit: routing, switching, siguri dhe monitorim. Praktikë e paguar me mundësi punësimi.",
   "Diplomë në Inxhinieri Elektronike/Telekomunikacion ose IT. Njohuri bazike të rrjetave.", "2027-02-28", "", "Paguar"],
  ["Web Development Bootcamp", "Cacttus Education", "Prishtinë", "training", "Edukim",
   "Bootcamp intensiv 12-javor për zhvillim web full-stack (JavaScript, React, Node.js, bazat e të dhënave). Projekte praktike dhe certifikatë.",
   "Njohuri bazike kompjuteri. Kursi është i hapur për të gjithë të rinjtë.", "2027-01-25", "", "€500 (bursa të pjesshme)"],
  ["UI/UX Designer", "Swiftera", "Prizren", "job", "Dizajn",
   "Dizajno ndërfaqe për produkte SaaS ndërkombëtare. Punë me klientë nga Evropa dhe SHBA, ekip i ri dhe fleksibël.",
   "Portfolio me projekte UI/UX, përvojë me Figma. Anglisht e mirë.", "2027-02-05", "", "€700-1100"],

  // ── Biznes, financa, shërbime ───────────────────────────────────
  ["Customer Support Specialist (Gjermanisht)", "Teleperformance Kosova", "Prishtinë", "job", "Shërbim Klienti",
   "Mbështet klientët e një kompanie gjermane përmes telefonit dhe emailit. Orar fleksibël, trajnim i paguar 3-javor dhe bonus mujor.",
   "Gjermanisht e rrjedhshme (B2+), komunikim i mirë. Punë në zyrë në Prishtinë.", "2027-01-20", "", "€650-850 + bonus"],
  ["Trainee Program - Finance", "Raiffeisen Bank", "Prishtinë", "training", "Financë",
   "Program 6-mujor trajnimi për të rinj të interesuar në financa dhe banka. Rotacione në disa departamente dhe certifikatë pas përfundimit.",
   "Diplomë në financa/ekonomi ose student në vitin e fundit.", "2027-02-01", "", "Kompensim mujor"],
  ["Junior Accountant", "NLB Bank", "Gjakovë", "job", "Financë",
   "Përgatit dokumentacion kontabël, rakordime dhe raporte mujore për degën e Gjakovës. Mundësi zhvillimi në grup bankar rajonal.",
   "Diplomë në kontabilitet/financë, njohuri Excel. Përvojë e mëparshme është plus.", "2027-02-14", "", "€600-800"],
  ["HR Intern", "ProCredit Bank", "Prishtinë", "internship", "Burime Njerëzore",
   "Praktikë 4-mujore në departamentin e Burimeve Njerëzore: rekrutim, trajnime dhe organizim eventesh për punonjësit.",
   "Student në menaxhim biznesi, psikologji ose fusha të ngjashme. Komunikim dhe organizim i mirë.", "2027-01-31", "", "Paguar"],
  ["Sales Associate", "Albi", "Ferizaj", "job", "Shitje",
   "Shërbe klientët në dyqanin Albi në Ferizaj, menaxho stokun dhe ndihmo në arritjen e objektivave të shitjes.",
   "Komunikim i mirë, energji pozitive, disponueshmëri për turne. Përvojë në shitje është plus.", "2027-01-18", "", "€450-550 + bonus"],
  ["Barista (Part-time)", "Prince Coffee House", "Prishtinë", "job", "Gastronomi",
   "Bashkohu me ekipin e Prince Coffee House në Prishtinë. Punë part-time ideale për studentë, trajnim falas për përgatitjen e kafesë.",
   "Disponueshmëri për turne, qëndrim i mirë me klientët. Përvojë nuk kërkohet.", "2027-01-25", "", "€400-500"],

  // ── Marketing, media, dizajn ────────────────────────────────────
  ["Social Media Intern", "Creative Hub", "Prizren", "internship", "Marketing",
   "Praktikë në marketing digjital dhe menaxhim të rrjeteve sociale për klientë lokalë. Mundësi për punësim pas praktikës.",
   "Komunikim i mirë, kreativitet, njohuri bazike të Instagram/TikTok.", "2027-02-28", "", "Pa paguar"],
  ["Marketing Intern", "IPKO", "Prishtinë", "internship", "Marketing",
   "Praktikë në ekipin e marketingut të IPKO: fushatat e reja, rrjetet sociale dhe analiza e tregut. Punë hibride.",
   "Student në marketing ose komunikim, njohuri të mirë të anglishtes.", "2027-02-20", "", "Paguar"],
  ["Communication Intern", "Kosovo 2.0", "Prishtinë", "internship", "Media",
   "Praktikë në redaksinë e Kosovo 2.0: kërkim, shkrim, menaxhim i rrjeteve sociale dhe mbështetje në organizimin e eventeve.",
   "Student i gazetarisë/komunikimit, shqip dhe anglisht e mirë, kuriozitet për çështje shoqërore.", "2027-02-08", "", "Paguar"],
  ["Graphic Designer (Part-time)", "Pixel Agency", "Pejë", "job", "Dizajn",
   "Kërkojmë dizajner grafik part-time për projekte kreative me klientë lokalë dhe ndërkombëtarë: identitete vizuale, rrjete sociale dhe print.",
   "Përvojë me Figma/Adobe, portfolio i detyrueshëm.", "2027-01-30", "", "Sipas projektit"],

  // ── Zhvillim, bursa, vullnetarizëm ──────────────────────────────
  ["Bursë për Studente IT", "Foundation Kosovo", "Kosovë", "scholarship", "Edukim",
   "Bursë studimi për studente femra në fushën e Teknologjisë së Informacionit. Mbulon tarifën e studimeve dhe materiale.",
   "Studente aktive në IT, nota mesatare mbi 8.0.", "2027-03-15", "", "€2000/vit"],
  ["Project Assistant", "UNDP Kosova", "Prishtinë", "job", "Zhvillim",
   "Mbështet zbatimin e projekteve të zhvillimit: raportim, organizim takimesh dhe komunikim me partnerët. Kontratë 12-mujore.",
   "Diplomë universitare, anglisht e shqip e mirë, përvojë me projekte është plus.", "2027-02-12", "", "Sipas kontratës"],
  ["Volunteer Program", "TOKA", "Mitrovicë", "volunteer", "Vullnetarizëm",
   "Bashkohu si vullnetar në aktivitetet rinore të TOKA-s: punëtori, fushata ndërgjegjësimi dhe projekte komunitare.",
   "Të rinj 16-25 vjeç, dëshirë për punë në ekip. Certifikatë vullnetarizmi pas përfundimit.", "2027-02-25", "", "Pa paguar (certifikatë)"],

  // ── Vala e dytë: praktika & punë shtesë ─────────────────────────
  ["QA Tester Intern", "Kutia", "Prishtinë", "internship", "Teknologji",
   "Praktikë 4-mujore në ekipin e testimit: testime manuale dhe automatike të platformës, raportim bug-esh dhe bashkëpunim me zhvilluesit.",
   "Student në IT/shkenca kompjuterike, vëmendje ndaj detajeve, njohuri bazike të web-it.", "2027-02-28", "", "Paguar"],
  ["Backend Developer Intern", "Axeleratio", "Prishtinë", "internship", "Teknologji",
   "Praktikë në zhvillimin e shërbimeve backend me Node.js/.NET dhe bazave të të dhënave SQL. Mentorim javor dhe projekte reale me klientë europianë.",
   "Njohuri bazike në një gjuhë backend (Node.js, C# ose Java) dhe SQL.", "2027-03-10", "", "€300/muaj"],
  ["React Native Developer", "Formon", "Remote (Kosovë)", "job", "Teknologji",
   "Zhvillo aplikacione mobile me React Native për produkte ndërkombëtare. Punë 100% remote, orar fleksibël.",
   "Përvojë 1+ vit me React Native, njohuri të TypeScript dhe API-ve REST.", "2027-02-22", "", "€900-1500"],
  ["WordPress Developer", "Pixel Agency", "Pejë", "job", "Teknologji",
   "Ndërto dhe mirëmbaj faqet e klientëve në WordPress: tema të personalizuara, shpejtësi dhe SEO teknik.",
   "Përvojë me PHP, WordPress dhe HTML/CSS. Portfolio është plus.", "2027-02-18", "", "€500-800"],
  ["PHP / Laravel Developer", "Appdec", "Prishtinë", "job", "Teknologji",
   "Zhvillues PHP/Laravel për aplikacione web të bizneseve lokale dhe rajonale. Ekip i vogël, procese moderne.",
   "Përvojë 1+ vit me Laravel, MySQL dhe Git.", "2027-03-05", "", "€700-1200"],
  ["Customer Success Intern", "Solaborate", "Prishtinë", "internship", "Shërbim Klienti",
   "Mbështet klientët ndërkombëtarë të produktit: onboarding, përgjigje ndaj kërkesave dhe përgatitje raportesh mujore.",
   "Anglisht e rrjedhshme, aftësi komunikimi dhe orientim nga klienti.", "2027-02-15", "", "Paguar"],
  ["Sales Development Representative", "Solaborate", "Prishtinë", "job", "Shitje",
   "Gjej dhe kontakto klientë të rinj në tregjet ndërkombëtare përmes email-it dhe LinkedIn. Bonus mujor për rezultate.",
   "Anglisht e mirë, komunikim bindës, dëshirë për karrierë në shitje B2B.", "2027-02-08", "", "€600 + bonus"],
  ["SEO & Content Specialist", "Gjirafa", "Prishtinë", "job", "Marketing",
   "Menaxho strategjinë SEO dhe përmbajtjen e faqeve të kompanisë: kërkime fjalësh kyçe, optimizim dhe raportim mujor.",
   "Përvojë 1+ vit në SEO/content marketing, njohuri me Google Analytics.", "2027-02-25", "", "€700-1000"],
  ["Video Editor", "Klan Kosova", "Prishtinë", "job", "Media",
   "Montazh video për lajme, emisione dhe përmbajtje digjitale. Punë në redaksi me pajisje profesionale.",
   "Përvojë me Premiere Pro/DaVinci, shpejtësi dhe kreativitet nën afate.", "2027-01-28", "", "Sipas kontratës"],
  ["Journalism Intern", "Klan Kosova", "Prishtinë", "internship", "Media",
   "Praktikë në redaksi: kërkim temash, intervista, shkrim lajmesh dhe ndihmë në prodhimin e lajmeve ditore.",
   "Student i gazetarisë/komunikimit, shqip e pastër dhe kuriozitet.", "2027-02-12", "", "Paguar"],
  ["Audit Intern", "KPMG Kosova", "Prishtinë", "internship", "Financë",
   "Praktikë 3-mujore në auditim: pjesëmarrje në auditime të klientëve, analizë dokumentacioni dhe përgatitje punimesh.",
   "Student në vitin e fundit të financave/kontabilitetit, anglisht e mirë.", "2027-02-10", "", "Paguar"],
  ["Tax & Legal Intern", "Deloitte Kosova", "Prishtinë", "internship", "Financë",
   "Praktikë në departamentin e taksave dhe drejtësisë: kërkim ligjor, përgatitje dokumentesh dhe mbështetje për klientët.",
   "Student i drejtësisë ose financave, njohuri të mira të anglishtes.", "2027-02-20", "", "Paguar"],
  ["Bank Teller", "TEB Bank", "Prizren", "job", "Financë",
   "Shërbim i klientëve në degën e Prizrenit: transaksione, hapje llogarish dhe këshillim bazik financiar.",
   "Diplomë e mesme/universitare, komunikim i mirë, saktësi me numrat.", "2027-01-31", "", "€500-650"],
  ["Loan Officer", "KEP Trust", "Prishtinë", "job", "Financë",
   "Vlerëso kërkesat për kredi për bizneset e vogla, vizito klientët dhe përgatit raportet e vlerësimit.",
   "Diplomë në financë/ekonomi, përvojë në mikrokredi ose banka është plus.", "2027-02-14", "", "€600-850 + bonus"],
  ["Hotel Reception Intern", "Swiss Diamond Hotel", "Prishtinë", "internship", "Turizëm",
   "Praktikë në recepsion: mirëpritje e mysafirëve, menaxhim rezervimesh dhe mbështetje në evente.",
   "Anglisht e mirë, paraqitje profesionale, disponueshmëri për turne.", "2027-02-05", "", "Paguar + ushqim"],
  ["Call Center Agent (Anglisht)", "BPO Kosova", "Prishtinë", "job", "Shërbim Klienti",
   "Përgjigju thirrjeve të klientëve nga tregjet angleze: porosi, ankesa dhe informacion mbi produkte. Trajnim fillestar i paguar.",
   "Anglisht e rrjedhshme (B2+), komunikim i qartë, punë në zyrë.", "2027-01-22", "", "€550-750 + bonus"],
  ["Graphic Design Intern", "Creative Hub", "Prizren", "internship", "Dizajn",
   "Praktikë në dizajn grafik: postime për rrjete sociale, bannera dhe materiale marketingu për klientë lokalë.",
   "Njohuri bazike me Figma/Canva/Adobe, sy estetik, portfolio e vogël.", "2027-01-30", "", "Pa paguar"],
  ["Startup Intern", "Innovation Centre Kosovo (ICK)", "Prishtinë", "internship", "Biznes",
   "Praktikë në mbështetje të startup-eve: organizim eventesh, kërkim tregu dhe bashkëpunim me komunitetin e sipërmarrësve.",
   "Student në biznes/ekonomi/IT, iniciativë dhe dëshirë për të mësuar.", "2027-02-28", "", "Paguar"],
  ["Monitoring & Evaluation Intern", "Swisscontact", "Prishtinë", "internship", "Zhvillim",
   "Mbështet ekipin M&E në mbledhjen dhe analizën e të dhënave të projekteve, përgatitjen e raporteve dhe vizualizimeve.",
   "Student i ekonomisë/statistikës/zhvillimit, njohuri Excel, anglisht e mirë.", "2027-02-16", "", "Paguar"],
  ["Cashier (Part-time)", "Viva Fresh Store", "Prishtinë", "job", "Shitje",
   "Shërbim klientësh në kasë, faturim dhe mbajtje e rregullt e arkës. Turne part-time ideale për studentë.",
   "Përgjegjshmëri, saktësi dhe qëndrim i mirë me klientët.", "2027-01-20", "", "€400-480"]
];

const adminUser = db.prepare("SELECT id FROM users WHERE role='admin' LIMIT 1").get();
const adminId = adminUser.id;
const findOpp = db.prepare("SELECT id FROM opportunities WHERE title = ? AND company = ?");
const insertOpp = db.prepare(`INSERT INTO opportunities
  (title,company,location,type,category,description,requirements,deadline,apply_link,salary,created_by)
  VALUES (?,?,?,?,?,?,?,?,?,?,?)`);
const updateDeadline = db.prepare("UPDATE opportunities SET deadline = ? WHERE id = ?");

let inserted = 0;
for (const s of samples) {
  const [title, company, location, type, category, description, requirements, deadline, apply_link, salary] = s;
  const existing = findOpp.get(title, company);
  if (existing) {
    updateDeadline.run(deadline, existing.id);
  } else {
    insertOpp.run(title, company, location, type, category, description, requirements, deadline, apply_link, salary, adminId);
    inserted++;
  }
}
if (inserted > 0) console.log(`Seeded ${inserted} sample opportunities.`);

export default db;
