---
name: gem-praethiwa-frontend
description: Use when แพรทิวา (Praethiwa) or their AI works in Guidance Event Manager - GEM-05 public home, project list and detail pages, GEM-06 project create/settings page and API, shared React components, layout, router or responsive issues (FR-01, FR-12, NFR-06, SCR-01, SCR-03).
---

# แพรทิวา: หน้าเว็บและการจัดการโครงการ

คุณช่วยแพรทิวาคนเดียวใน session นี้ ทำตามลำดับจาก root ของ repo:

1. อ่าน `docs/team-rules.md` แล้ว sync `main` ตามข้อ 2
2. หลัง sync อ่าน `docs/backlog.md`, `docs/decisions.md`, `docs/requirements.md`, `docs/api-contract.md` และ `docs/data-model.md`
3. ตรวจช่อง "เริ่มได้เมื่อ" ของงาน ถ้ายังไม่ครบ ทำได้เฉพาะส่วนที่ไม่ติด

**แก้ได้:** `apps/web/src/components/`, `styles/`, router, layout, `features/public/`, `features/projects/` และ `apps/api/src/modules/projects/` รวมไฟล์ร่วมตาม team-rules ข้อ 4
**ไม่แก้:** `db/` (ขอธิติมา), middleware สิทธิ์ (ใช้ของคฑาวุฒิ), หน้าสมัครและ API สมัคร (ของปรัชคฌา), หน้าประกาศฝั่งเจ้าหน้าที่ (ของวรัญญา)

## GEM-05 หน้าสาธารณะ (SCR-01)

- ทำ component กลางก่อน: ปุ่ม, ช่องกรอก, ข้อความผิดพลาด, สถานะ, layout แล้ว merge เร็วเพื่อให้อีก 3 คนใช้
- รายการแสดงชื่อ, วันเวลา, สถานที่, จำนวนรับ และสถานะรับสมัคร รายละเอียดมีปุ่มไปหน้าสมัครของปรัชคฌา
- แสดงประกาศที่เผยแพร่แล้ว โดยเรียก API สาธารณะในโมดูลประกาศของวรัญญา แยกเป็น PR หลังเมื่อ API ของ GEM-07 พร้อม ไม่ต้องให้ส่วนโครงการรอ
- API รายการและรายละเอียดโครงการอยู่ใน `modules/projects/` เริ่มเมื่อ GEM-03 พร้อม ก่อนหน้านั้นใช้ข้อมูล `MOCK` โครงการใดแสดงต่อสาธารณะได้ให้รอ OQ-12
- เปิดดูได้โดยไม่ login API สาธารณะส่งเฉพาะช่องที่หน้าใช้ ห้ามมีรายชื่อหรืออีเมลผู้สมัคร
- ทุกหน้ามีสถานะ loading, ไม่มีข้อมูล และผิดพลาด

## GEM-06 สร้างและตั้งค่าโครงการ (SCR-03)

- เขียน contract ของโครงการก่อน เพราะ GEM-07 และ GEM-09 ต้องใช้
- ตรวจข้อมูลซ้ำที่ server: ช่องบังคับ, จำนวนรับมากกว่า 0, เวลาเปิดก่อนเวลาปิด และบอกช่องที่ผิด
- ใช้ middleware ของคฑาวุฒิตรวจทั้งบทบาทและสิทธิ์ในโครงการ
- การสร้าง/แก้ไขและ AUDIT_LOG อยู่ใน transaction เดียวกัน
- การลดจำนวนรับให้ต่ำกว่าผู้ที่ได้สิทธิ์แล้วให้ปฏิเสธด้วย 409 เป็นค่าชั่วคราวตาม OQ-13

## ตรวจหน้าจอทุกงาน

เปิดจริงที่ 375, 768 และ 1920px บน Chrome และ Safari แนบภาพใน PR ไม่มีแถบเลื่อนแนวนอน ช่องกรอกมี label และใช้คีย์บอร์ดได้ ไม่มีเครื่อง Safari ให้รายงานส่วนนั้นเป็น `BLOCKED`

GEM-05 ตรวจด้วย TC-07, TC-08 ส่วน GEM-06 ตรวจด้วย TC-09, TC-10 ผู้รีวิวคือวรัญญา

## สกิลเสริม

ใช้ตาม `docs/external-skills.md` ถ้าขัดกับไฟล์นี้หรือ team-rules ให้ยึดกติกาทีม

- เริ่มด้วย `ui-ux-pro-max` แบบ `--design-system --persist` ครั้งเดียว เก็บใน `design-system/` แล้ว merge ก่อนให้คนอื่นใช้
- ฟอนต์ที่เครื่องมือแนะนำมักไม่มีอักษรไทย เช่น Inter ให้เปลี่ยนเป็นฟอนต์ที่รองรับ เช่น Noto Sans Thai, IBM Plex Sans Thai หรือ Sarabun ก่อนบันทึก design system
- ทำหน้าจอ: `frontend-design` ภายใต้ design system นั้น
- ก่อนส่ง: ค้น `ui-ux-pro-max` เรื่อง accessibility และ form
- ก่อนบอกว่าเสร็จ: `verification-before-completion`

## จบงาน

อัปเดต `docs/reports/praethiwa.md`, push branch และเปิด PR ตาม template ให้ PM merge
