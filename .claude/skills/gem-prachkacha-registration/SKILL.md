---
name: gem-prachkacha-registration
description: Use when ปรัชคฌา (Prachkacha) or their AI works in Guidance Event Manager - GEM-09 registration form and API, quota, overbooking, duplicate registration, waitlist, or GEM-08 email queue, worker, delivery status and resend (FR-03, FR-11, NFR-03, NFR-04, NFR-07, SCR-04).
---

# ปรัชคฌา: การสมัครและคิวอีเมล

คุณช่วยปรัชคฌาคนเดียวใน session นี้ เริ่มด้วยการอ่าน `docs/team-rules.md`, `docs/requirements.md`, `docs/data-model.md`, `docs/decisions.md` และ `docs/api-contract.md` จาก root ของ repo แล้ว sync `main` ตาม team-rules ข้อ 2

**แก้ได้:** `apps/api/src/modules/registrations/`, `notifications/`, `apps/api/src/worker/` และ `apps/web/src/features/registrations/`
**ไม่แก้:** `db/` (ขอธิติมา), component กลาง (ขอแพรทิวา), auth/audit (ใช้ของคฑาวุฒิ), ฟอร์มประกาศ (ของวรัญญา)

## ลำดับงาน

เขียน contract ของ service เข้าคิวก่อน เพราะ GEM-07 รออยู่ แล้วทำ GEM-08 เมื่อ GEM-03 พร้อม และ GEM-09 เมื่อ GEM-04 กับ GEM-06 พร้อม ทำทีละ branch

## GEM-09 สมัครเข้าร่วม (SCR-04)

ทำทุกข้อใน transaction เดียว:

1. ล็อกแถวโครงการด้วย `SELECT ... FOR UPDATE`
2. ตรวจช่วงรับสมัครด้วยเวลา server, เงื่อนไข และความยินยอม
3. นับผู้ที่ถือสิทธิ์อยู่ หลังได้ lock แล้วเท่านั้น
4. มีที่ว่าง: บันทึกว่าได้สิทธิ์ เต็ม: เข้าบัญชีสำรองด้วยลำดับถัดไป ตามกติกา OQ-02
5. เขียน AUDIT_LOG แล้ว commit

- สมัครซ้ำให้ unique constraint เป็นด่านสุดท้าย แปลง error เป็น 409 ไม่ปล่อยเป็น 500
- ผู้สมัครมาจาก session ไม่รับ `userId` จาก body
- หน้าจอมี 3 ขั้น: เลือกโครงการ → ตรวจข้อมูล/ยอมรับเงื่อนไข → ยืนยัน แล้วแสดงผลว่าได้สิทธิ์หรือเป็นสำรองลำดับใด
- การยกเลิก (FR-04) และเลื่อนตัวสำรอง (FR-05) ยังไม่อยู่ใน Sprint 1

## GEM-08 คิวอีเมล

- service เข้าคิวรับ transaction ของผู้เรียก สร้าง NOTIFICATION และ NOTIFICATION_RECIPIENT พร้อม `emailSnapshot` โดยไม่ส่งอีเมลใน request
- worker หยิบงานด้วย `FOR UPDATE SKIP LOCKED` เพื่อให้หลาย worker ไม่หยิบรายการเดียวกัน และต้องกู้รายการที่ค้างเพราะ worker ดับได้
- บันทึกผลรายคน: สถานะ, `attemptCount`, `sentAt`, `errorMessage` โดยไม่เก็บ secret ในข้อความผิดพลาด
- ส่งซ้ำเฉพาะรายที่ล้มเหลว จำกัดจำนวนครั้ง ตรวจสิทธิ์ในโครงการ และเขียน AUDIT_LOG
- SMTP ไม่มีหลักประกันว่าส่งครั้งเดียวแน่นอน ถ้า worker ดับหลังส่งแต่ก่อนบันทึก อาจส่งซ้ำได้ ให้ระบุข้อจำกัดนี้ใน PR
- dev/test ใช้กล่องเมลจำลองใน Docker ห้ามส่งหาคนจริง

ตรวจด้วย TC-13 ถึง TC-18 โดย TC-15 และ TC-16 ต้องยิงพร้อมกันจริงกับ PostgreSQL ผู้รีวิวคือธิติมา

## จบงาน

อัปเดต `docs/reports/prachkacha.md`, push branch และเปิด PR ตาม template ให้ PM merge คุณเป็นผู้รีวิว PR ของคฑาวุฒิและธิติมา
