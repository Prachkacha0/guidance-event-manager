// ตรวจลิงก์ รหัสอ้างอิง และความตรงกันของ skill สำหรับ Claude Code กับ Codex
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const read = (path) => readFileSync(join(root, path), 'utf8').replaceAll('\r\n', '\n');
const walk = (dir, skip = []) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (['.git', 'node_modules', '__pycache__', ...skip].includes(e.name)) return [];
    const path = join(dir, e.name);
    return e.isDirectory() ? walk(path, skip) : [path];
  });
const defined = (path, pattern) => {
  const ids = [...read(path).matchAll(pattern)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    if (seen.has(id)) errors.push(`${path}: ${id} ถูกนิยามซ้ำ`);
    seen.add(id);
  }
  return ids;
};

const known = new Set([
  ...defined('docs/requirements.md', /^\| ((?:FR|NFR|SCR)-\d+) \|/gm),
  ...defined('docs/backlog.md', /^\| (GEM-\d+) \|/gm),
  ...defined('docs/test-cases.md', /^\| (TC-\d+) \|/gm),
  ...defined('docs/decisions.md', /^\| (OQ-\d+) \|/gm),
]);

// สกิลภายนอกเก็บตามต้นฉบับ จึงไม่ตรวจลิงก์และรหัสอ้างอิงข้างใน
const external = [
  'brainstorming', 'diagnosing-superpowers', 'dispatching-parallel-agents', 'executing-plans',
  'finishing-a-development-branch', 'frontend-design', 'receiving-code-review', 'requesting-code-review',
  'subagent-driven-development', 'systematic-debugging', 'test-driven-development', 'ui-ux-pro-max',
  'using-git-worktrees', 'using-superpowers', 'verification-before-completion', 'writing-plans', 'writing-skills',
];

for (const file of walk(root, external).filter((f) => f.endsWith('.md'))) {
  const name = relative(root, file);
  const text = readFileSync(file, 'utf8');
  for (const [, target] of text.matchAll(/\]\(([^)]+)\)/g)) {
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    if (!existsSync(join(dirname(file), target.split('#')[0]))) errors.push(`${name}: ไม่พบลิงก์ ${target}`);
  }
  for (const [id] of text.matchAll(/\b(?:NFR|FR|SCR|GEM|TC|OQ)-\d+\b/g)) {
    if (!known.has(id)) errors.push(`${name}: อ้าง ${id} ที่ไม่มีนิยาม`);
  }
}

const allSkills = readdirSync(join(root, '.claude/skills')).sort();
const skills = allSkills.filter((s) => s.startsWith('gem-'));
const mirror = readdirSync(join(root, '.agents/skills')).sort();
if (allSkills.join() !== mirror.join()) errors.push('รายชื่อ skill ใน .claude และ .agents ไม่ตรงกัน');
if (allSkills.filter((s) => !s.startsWith('gem-')).join() !== external.join()) errors.push('สกิลภายนอกไม่ตรงกับรายการที่อนุมัติ');
const files = (base) => walk(join(root, base)).map((f) => relative(join(root, base), f)).sort();
const claudeFiles = files('.claude/skills');
if (claudeFiles.join() !== files('.agents/skills').join()) errors.push('ไฟล์ใน .claude/skills และ .agents/skills ไม่ครบเหมือนกัน');
else
  for (const f of claudeFiles)
    if (!readFileSync(join(root, '.claude/skills', f)).equals(readFileSync(join(root, '.agents/skills', f)))) errors.push(`${f}: สองสำเนาไม่ตรงกัน`);
if (skills.length !== 5) errors.push(`ต้องมี 5 skills แต่พบ ${skills.length}`);
for (const skill of skills.filter((s) => mirror.includes(s))) {
  const text = read(`.claude/skills/${skill}/SKILL.md`);
  if (text !== read(`.agents/skills/${skill}/SKILL.md`)) errors.push(`${skill}: สองสำเนาไม่ตรงกัน`);
  const front = text.match(/^---\nname: (.+)\ndescription: (.+)\n---\n/);
  if (!front) errors.push(`${skill}: frontmatter ไม่ถูกต้อง`);
  else {
    if (front[1] !== skill) errors.push(`${skill}: name ไม่ตรงกับชื่อโฟลเดอร์`);
    if (front[2].length > 1024 || front[2].includes(': ')) errors.push(`${skill}: description ยาวเกินหรือมี ": "`);
  }
  if (!read('AGENTS.md').includes(skill)) errors.push(`${skill}: ไม่อยู่ใน AGENTS.md`);
}

// เจ้าของงาน, Test ID และผู้รีวิวใน skill ต้องตรงกับ backlog และ team-rules
const members = {
  วรัญญา: 'gem-waranya-pm',
  คฑาวุฒิ: 'gem-kathawut-auth',
  ธิติมา: 'gem-thitima-database',
  แพรทิวา: 'gem-praethiwa-frontend',
  ปรัชคฌา: 'gem-prachkacha-registration',
};
const skillOf = (name) => read(`.claude/skills/${members[name]}/SKILL.md`);
const testOwner = new Map();
const gates = new Map();
for (const line of read('docs/backlog.md').split('\n').filter((l) => /^\| GEM-\d+ \|/.test(l))) {
  const cells = line.split('|').slice(1, -1).map((c) => c.trim());
  const [id, , , ownerCell, , branch, gate, tests] = cells;
  if (cells.length !== 8) errors.push(`backlog ${id}: จำนวนคอลัมน์ผิด`);
  const owner = Object.keys(members).find((n) => ownerCell.startsWith(n));
  if (!owner) {
    errors.push(`backlog ${id}: ไม่รู้จักเจ้าของ`);
    continue;
  }
  const handle = members[owner].split('-')[1];
  if (!branch.includes(`/${handle}/${id}-`)) errors.push(`backlog ${id}: branch ไม่ตรงกับเจ้าของ`);
  if (!skillOf(owner).includes(id)) errors.push(`${members[owner]}: ไม่มี ${id}`);
  const readme = read('README.md').split('\n').find((l) => l.startsWith(`| ${owner} |`));
  if (!readme?.includes(id)) errors.push(`README: ${owner} ไม่มี ${id}`);
  for (const [tc] of tests.matchAll(/TC-\d+/g)) {
    if (testOwner.has(tc)) errors.push(`backlog: ${tc} มีเจ้าของซ้ำ`);
    testOwner.set(tc, owner);
    if (!skillOf(owner).includes(tc)) errors.push(`${members[owner]}: ไม่มี ${tc}`);
  }
  gates.set(id, gate);
}
for (const tc of [...known].filter((k) => k.startsWith('TC-')))
  if (!testOwner.has(tc)) errors.push(`${tc}: ไม่มีงานรับผิดชอบ`);
for (const [, author, reviewer] of read('docs/team-rules.md').matchAll(/^\| (\S+) \| (\S+) \|$/gm)) {
  if (!members[author] || !members[reviewer]) continue;
  if (author === reviewer) errors.push(`team-rules: ${author} รีวิวตัวเอง`);
  if (!skillOf(author).includes(`ผู้รีวิวคือ${reviewer}`)) errors.push(`${members[author]}: ผู้รีวิวไม่ตรงกับ team-rules`);
}
// คำถามที่ระบุว่ากระทบงานใด งานนั้นหรือ skill ของเจ้าของต้องอ้างกลับ
for (const id of gates.keys())
  for (const [oq] of gates.get(id).matchAll(/OQ-\d+/g)) {
    const row = read('docs/decisions.md').split('\n').find((l) => l.startsWith(`| ${oq} |`));
    if (row && !row.includes(id)) errors.push(`decisions ${oq}: ไม่ได้ระบุว่ากระทบ ${id}`);
  }

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`ผ่าน: ${skills.length} skills ของทีม, ${external.length} สกิลภายนอก และ ${known.size} รหัสอ้างอิง (ไม่ได้ทดสอบแอป)`);
