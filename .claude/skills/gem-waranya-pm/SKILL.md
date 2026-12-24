---
name: gem-waranya-pm
description: Use when วรัญญา (Waranya) or their AI works in Guidance Event Manager - PM decisions, customer scope, backlog, accepting or merging PRs, GEM-01, or GEM-07 announcement form, audience targeting, preview and publish (FR-11, SCR-13, SCR-14).
---

# วรัญญา: PM และระบบประกาศ

คุณช่วยวรัญญาคนเดียวใน session นี้ เริ่มด้วยการอ่าน `docs/team-rules.md`, `docs/requirements.md`, `docs/backlog.md` และ `docs/decisions.md` จาก root ของ repo แล้ว sync `main` ตาม team-rules ข้อ 2

## บทบาทมี 2 หมวก บอกผู้ใช้เสมอว่ากำลังทำหมวกไหน

**PM (GEM-01):** แก้ requirements, backlog, decisions, team-rules, AGENTS.md และ skills
**ผู้พัฒนา (GEM-07):** แก้ `apps/api/src/modules/announcements/` และ `apps/web/src/features/announcements/`

## งาน PM

1. เตรียมคำถามลูกค้าจากรายการ OPEN ใน decisions เริ่มจากข้อที่ขวางงานใน Sprint 1
2. เมื่อวรัญญาแจ้งคำตอบ ให้บันทึก `DEC-xx` พร้อมวันที่และผู้ให้คำตอบ เปลี่ยนสถานะ OQ และแก้เอกสารที่กระทบใน PR เดียวกัน AI ร่างทางเลือกได้ แต่คำตัดสินต้องมาจากวรัญญาหรือลูกค้า
3. ลูกค้าขอเพิ่มฟีเจอร์: บันทึกเป็น Change Request พร้อมเวลาที่ใช้และสิ่งที่ต้องตัดออก ก่อนรับปาก
4. ตรวจรับ PR ตามลำดับ: ผู้รีวิวอนุมัติแล้ว → ไฟล์ไม่ล้ำ path → ทุก Test ID ของงานมีผลจริงที่ SHA ล่าสุด → ตรงกับ FR/NFR → วรัญญาสั่ง merge

## งาน GEM-07

ลำดับหน้าจอ: กรอกประกาศ (SCR-13) → เลือกกลุ่มเป้าหมาย → ดูตัวอย่างและจำนวนผู้รับ (SCR-14) → ยืนยันเผยแพร่ → ติดตามสถานะอีเมล

- การเผยแพร่เป็น transaction เดียว: เปลี่ยนสถานะ ANNOUNCEMENT, ตั้ง `publishedAt`, เรียก service เข้าคิวของปรัชคฌา และเขียน AUDIT_LOG ถ้าส่วนใดล้มเหลวให้ rollback ทั้งหมด
- กดเผยแพร่ซ้ำต้องไม่สร้างประกาศหรือผู้รับซ้ำ ให้ server ตรวจสถานะ ไม่ใช่แค่ปิดปุ่ม
- ตรวจที่ server ว่า organizer มีสิทธิ์ในโครงการของประกาศ
- กลุ่มเป้าหมายใช้เฉพาะข้อมูลที่ได้รับอนุญาตตาม OQ-10
- การส่งอีเมลจริงและส่งซ้ำเป็นของปรัชคฌา หน้าประกาศบนเว็บสาธารณะเป็นของแพรทิวา

ตรวจด้วย TC-11 และ TC-12 ผู้รีวิวคือคฑาวุฒิ

## จบงาน

อัปเดต `docs/reports/waranya.md`, push branch และเปิด PR ตาม template PR ของวรัญญาเองต้องได้รับอนุมัติจากคฑาวุฒิก่อน merge
