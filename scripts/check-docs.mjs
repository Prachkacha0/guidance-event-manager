// ตรวจลิงก์ รหัสอ้างอิง และความตรงกันของ skill สำหรับ Claude Code กับ Codex
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const read = (path) => readFileSync(join(root, path), 'utf8').replaceAll('\r\n', '\n');
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (['.git', 'node_modules'].includes(e.name)) return [];
    const path = join(dir, e.name);
    return e.isDirectory() ? walk(path) : [path];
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

for (const file of walk(root).filter((f) => f.endsWith('.md'))) {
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

const skills = readdirSync(join(root, '.claude/skills')).sort();
const mirror = readdirSync(join(root, '.agents/skills')).sort();
if (skills.join() !== mirror.join()) errors.push('รายชื่อ skill ใน .claude และ .agents ไม่ตรงกัน');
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

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`ผ่าน: ${skills.length} skills และ ${known.size} รหัสอ้างอิง (ไม่ได้ทดสอบแอป)`);
