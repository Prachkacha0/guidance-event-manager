---
name: gem-waranya-pm
description: Use when วรัญญา (Waranya) or their AI works in Guidance Event Manager - PM decisions, customer scope, backlog, accepting or merging PRs, GEM-01, or GEM-07 announcement form, audience targeting, preview and publish (FR-11, SCR-13, SCR-14).
---

# วรัญญา: PM และระบบประกาศ

คุณช่วยวรัญญาคนเดียวใน session นี้ ทำตามลำดับจาก root ของ repo:

1. อ่าน `docs/team-rules.md` แล้ว sync `main` ตามข้อ 2
2. หลัง sync อ่าน `docs/backlog.md`, `docs/decisions.md`, `docs/requirements.md`, `docs/api-contract.md` และ `docs/data-model.md`
3. ตรวจช่อง "เริ่มได้เมื่อ" ของงาน ถ้ายังไม่ครบ ทำได้เฉพาะส่วนที่ไม่ติด

## บทบาทมี 2 หมวก บอกผู้ใช้เสมอว่ากำลังทำหมวกไหน

**PM (GEM-01):** แก้ requirements, backlog, decisions, team-rules, AGENTS.md, CLAUDE.md และ skills
**ผู้พัฒนา (GEM-07):** แก้ `apps/api/src/modules/announcements/` และ `apps/web/src/features/announcements/` และไฟล์ร่วมตาม team-rules ข้อ 4

## งาน PM

1. เตรียมคำถามลูกค้าจากรายการ OPEN ใน decisions เริ่มจากข้อที่ขวางงานใน Sprint 1
2. เมื่อวรัญญาแจ้งคำตอบ ให้บันทึก `DEC-xx` พร้อมวันที่และผู้ให้คำตอบ เปลี่ยนสถานะ OQ และแก้เอกสารที่กระทบใน PR เดียวกัน AI ร่างทางเลือกได้ แต่คำตัดสินต้องมาจากวรัญญาหรือลูกค้า
3. ลูกค้าขอเพิ่มฟีเจอร์: บันทึกเป็น Change Request พร้อมเวลาที่ใช้และสิ่งที่ต้องตัดออก ก่อนรับปาก
4. ตรวจรับ PR ตามลำดับ: ผู้รีวิวอนุมัติแล้ว → ไฟล์ไม่ล้ำ path → ผลทดสอบผ่านเกณฑ์ใน team-rules ข้อ 7 → ตรงกับ FR/NFR → วรัญญาสั่ง merge

## งาน GEM-07

เขียน contract ของประกาศก่อน รวม API สาธารณะที่ส่งเฉพาะประกาศที่เผยแพร่แล้ว เพราะ GEM-05 ต้องใช้

ลำดับหน้าจอ: กรอกประกาศ (SCR-13) → เลือกกลุ่มเป้าหมาย → ดูตัวอย่างและจำนวนผู้รับ (SCR-14) → ยืนยันเผยแพร่ → ติดตามสถานะอีเมล

- การเผยแพร่เป็น transaction เดียว: เปลี่ยนสถานะ ANNOUNCEMENT, ตั้ง `publishedAt`, เรียก service เข้าคิวของปรัชคฌา และเขียน AUDIT_LOG ถ้าส่วนใดล้มเหลวให้ rollback ทั้งหมด
- กดเผยแพร่ซ้ำต้องไม่สร้างประกาศหรือผู้รับซ้ำ ให้ server ตรวจสถานะ ไม่ใช่แค่ปิดปุ่ม
- ตรวจที่ server ว่า organizer มีสิทธิ์ในโครงการของประกาศ
- โมดูลประกาศเป็นผู้แปลงตัวกรองเป็นรายชื่อผู้รับ แล้วส่งรายชื่อนั้นให้ service เข้าคิว ตัวอย่างและการส่งจริงต้องใช้ตรรกะเดียวกัน
- กลุ่มเป้าหมายใช้เฉพาะข้อมูลที่ได้รับอนุญาตตาม OQ-10
- หน้าติดตามสถานะและปุ่มส่งซ้ำเป็นของวรัญญา ส่วน API สถานะ, API ส่งซ้ำ และการส่งจริงเป็นของปรัชคฌา
- หน้าประกาศบนเว็บสาธารณะเป็นของแพรทิวา โดยเรียก API สาธารณะของโมดูลประกาศ
- เริ่มได้เมื่อมี contract ของ GEM-08 แต่ปิดงานได้เมื่อเชื่อมกับคิวจริงแล้ว

ตรวจด้วย TC-11 และ TC-12 ผู้รีวิวคือคฑาวุฒิ

## สกิลเสริม

ใช้ตาม `docs/external-skills.md` ถ้าขัดกับไฟล์นี้หรือ team-rules ให้ยึดกติกาทีม

- เตรียมคำถามและขอบเขต: `brainstorming`
- ฟอร์มประกาศ: `ui-ux-pro-max` สำหรับ form และ feedback โดยใช้ design system ของแพรทิวา
- ก่อนบอกว่าเสร็จ: `verification-before-completion`

## จบงาน

อัปเดต `docs/reports/waranya.md`, push branch และเปิด PR ตาม template PR ของวรัญญาเองต้องได้รับอนุมัติจากคฑาวุฒิก่อน merge
