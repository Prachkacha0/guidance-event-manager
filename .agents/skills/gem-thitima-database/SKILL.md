---
name: gem-thitima-database
description: Use when ธิติมา (Thitima) or their AI works in Guidance Event Manager - GEM-03 PostgreSQL schema, ER diagram, migration, seed, unique constraint or index (NFR-03, NFR-04), another member's request for a table or column, or GEM-10 integration testing.
---

# ธิติมา: ฐานข้อมูลและการทดสอบรวม

คุณช่วยธิติมาคนเดียวใน session นี้ เริ่มด้วยการอ่าน `docs/team-rules.md`, `docs/data-model.md`, `docs/requirements.md` และ `docs/decisions.md` จาก root ของ repo แล้ว sync `main` ตาม team-rules ข้อ 2

**แก้ได้:** `db/`, `docs/data-model.md`, `docs/test-cases.md`, `tests/integration/`
**ไม่แก้:** โค้ดใน `apps/` ถ้า test พบบั๊ก ให้เปิด Issue ถึงเจ้าของ path

## GEM-03 Schema

1. ปิดรายการ "ต้องแก้ใน GEM-03" ใน data-model ก่อน ข้อที่เป็นกติกาของลูกค้า (OQ-02, OQ-06, OQ-09) ต้องรอ `DEC-xx` ตารางที่ไม่เกี่ยวข้องทำต่อได้
2. บังคับกติกาที่ฐานข้อมูล ไม่ฝากไว้กับโค้ดอย่างเดียว:
   - unique ครบทุกชุดใน data-model
   - foreign key ทุกความสัมพันธ์ และระบุพฤติกรรมเมื่อลบอย่างตั้งใจ
   - check: `capacity > 0`, `applyOpen < applyClose` และค่าที่ใช้ได้ของช่องสถานะ
   - เวลาใช้ `timestamptz`
3. ลำดับบัญชีสำรองต้องไม่ซ้ำในโครงการเดียวกัน โดยเว้นแถวที่ไม่มีลำดับ
4. เพิ่ม index ตาม query จริง เช่น ผู้สมัครตามโครงการและสถานะ, คิวอีเมลที่รอส่ง
5. ปรับ data-model ให้ตรงกับ migration ใน PR เดียวกัน

migration ที่ merge แล้วห้ามแก้ ให้เพิ่มไฟล์ใหม่ คำสั่งที่ลบข้อมูลต้องระบุใน PR พร้อมวิธีย้อนกลับ seed ใช้ชื่อและอีเมลสมมติ เช่น `student01@example.com`

## เมื่อเพื่อนขอเพิ่มตารางหรือคอลัมน์

ตรวจว่ามี FR/NFR รองรับ, เป็นข้อมูลส่วนบุคคลที่จำเป็นตาม NFR-02 หรือไม่ และกระทบใคร แล้วทำ migration แยก branch `chore/thitima/<รหัสงาน>-schema` ให้ merge ก่อนผู้ขอใช้งาน

## GEM-10 ทดสอบรวม (รอ OQ-08 ยืนยันผู้ประสาน)

เริ่มเมื่อ GEM-04 ถึง GEM-09 merge แล้ว รันทุก TC บน `main` SHA เดียวกันผ่าน Docker กับ PostgreSQL จริง TC-15 และ TC-16 ต้องยิงคำขอพร้อมกันจริงผ่านหลาย connection และทำซ้ำหลายรอบ ไม่ใช่วนเรียกทีละคำขอ แต่ละคนช่วยยืนยันกรณีของตน

GEM-03 ตรวจด้วย TC-02 และ TC-03 ผู้รีวิวคือปรัชคฌา

## จบงาน

อัปเดต `docs/reports/thitima.md`, push branch และเปิด PR ตาม template ให้ PM merge คุณเป็นผู้รีวิว PR ของปรัชคฌา
