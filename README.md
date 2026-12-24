# Guidance Event Manager

ระบบรับสมัครและจัดการโครงการของกลุ่มงานแนะแนวการศึกษาและอาชีพ

สถานะ: เตรียมเอกสารและกติกาทีม ยังไม่มีโค้ดแอป (รอ GEM-00)

## เริ่มใช้งานกับ AI

1. Clone repo และเปิด Claude Code หรือ Codex ที่ root
2. เรียก skill ของตน แล้วบอกงานที่จะทำ

| สมาชิก | Claude Code | Codex | งาน Sprint 1 |
|---|---|---|---|
| วรัญญา | `/gem-waranya-pm` | `$gem-waranya-pm` | GEM-01, GEM-07 |
| คฑาวุฒิ | `/gem-kathawut-auth` | `$gem-kathawut-auth` | GEM-00 (เสนอ), GEM-02, GEM-04 |
| ธิติมา | `/gem-thitima-database` | `$gem-thitima-database` | GEM-03, GEM-10 (เสนอ) |
| แพรทิวา | `/gem-praethiwa-frontend` | `$gem-praethiwa-frontend` | GEM-05, GEM-06 |
| ปรัชคฌา | `/gem-prachkacha-registration` | `$gem-prachkacha-registration` | GEM-08, GEM-09 |

ตัวอย่าง: `/gem-thitima-database เริ่ม GEM-03`

## สกิลภายนอก

มี Superpowers, `ui-ux-pro-max` และ `frontend-design` มาใน repo แล้ว ใช้ได้ทั้ง Claude Code และ Codex ดูวิธีเรียกและกติกาที่ [external-skills](docs/external-skills.md)

## เอกสาร

[กติกาทีม](docs/team-rules.md) · [ความต้องการ](docs/requirements.md) · [Backlog](docs/backlog.md) · [คำถามและคำตัดสิน](docs/decisions.md) · [KMUTNB SSO](docs/sso-kmutnb.md) · [ฐานข้อมูล](docs/data-model.md) · [API](docs/api-contract.md) · [กรณีทดสอบ](docs/test-cases.md)

## แก้ skill

แก้ที่ `.claude/skills/` แล้วคัดลอกไฟล์เดียวกันไป `.agents/skills/` จากนั้นรัน `node scripts/check-docs.mjs`
