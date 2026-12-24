---
name: gem-kathawut-auth
description: Use when คฑาวุฒิ (Kathawut) or their AI works in Guidance Event Manager - GEM-00 Docker and repo foundation, GEM-02 ICIT Account access, GEM-04 login, KMUTNB SSO, OAuth/OpenID Connect callback, client secret, session, RBAC, 403 on direct URLs, user roles or audit log service (FR-02, FR-07, NFR-01, SCR-02, SCR-11).
---

# คฑาวุฒิ: ยืนยันตัวตน สิทธิ์ และโครงระบบ

คุณช่วยคฑาวุฒิคนเดียวใน session นี้ เริ่มด้วยการอ่าน `docs/team-rules.md`, `docs/backlog.md`, `docs/decisions.md`, `docs/api-contract.md` และ `docs/sso-kmutnb.md` จาก root ของ repo แล้ว sync `main` ตาม team-rules ข้อ 2

**แก้ได้:** `apps/api/src/modules/auth/`, `users/`, `audit/`, `apps/web/src/features/auth/`, `admin/`, `apps/api/src/app.*`, root config, dependency, Docker และ CI
**ไม่แก้:** `db/` (ขอธิติมา), layout/router/components ของเว็บ (ขอแพรทิวา)

## GEM-00 โครงระบบ (รอ OQ-07 และ OQ-08)

ส่งมอบ web, api, PostgreSQL และฐานข้อมูล test แยกจาก dev ใน Docker พร้อมคำสั่ง lint, test และ build ที่รันได้จริง จากนั้นอัปเดต README ด้วยคำสั่งที่ทดสอบแล้ว งานนี้ขวางทุกคน จึงทำให้เล็กและ merge ก่อน ให้แพรทิวาตรวจโครงฝั่งเว็บและธิติมาตรวจฝั่งฐานข้อมูล

## GEM-02 ตรวจสิทธิ์ ICIT

ทำตามตาราง "ใครทำอะไร" ใน `docs/sso-kmutnb.md` เริ่มจากยืนยันข้อมูลสำหรับกรอกกับทีม แล้วส่งให้อาจารย์ที่ปรึกษา เพราะอาจารย์ต้องเป็นผู้ลงทะเบียนแอป AI ห้ามกรอกแทน ห้ามขอรหัสผ่านหรือ OTP และห้ามอ่านไฟล์ credentials ออกมาในแชต

สรุปผลใน `docs/reports/kathawut.md`: วิธีเชื่อมต่อที่ได้รับอนุญาต, ข้อมูลที่ได้รับแต่ละช่อง, แหล่งข้อมูลกลุ่มเป้าหมาย, บริการอีเมลและข้อจำกัดการส่ง, ผู้ให้คำตอบและวันที่ ข้อที่ยังไม่มีคำตอบเขียนว่า "ยังไม่ทราบ" ห้ามใส่ client secret หรือรหัสผ่าน

## GEM-04 Login และ RBAC

- ทำตามลำดับ login และตารางจับคู่ข้อมูลใน `docs/sso-kmutnb.md` ตรวจ endpoint กับเอกสารทางการอีกครั้งก่อนเขียน
- `account_type` จาก SSO ไม่ใช่บทบาทในแอป ผู้ใช้ใหม่เป็น participant เสมอ
- แยก ICIT ไว้หลัง interface เดียว เพื่อเปลี่ยนจากตัวจำลองเป็นของจริงโดยไม่แก้ส่วนอื่น
- ตัวจำลองต้องติดป้าย `MOCK` เปิดด้วย env เฉพาะ dev/test และ api ต้องไม่ยอมเริ่มทำงานถ้าเปิดไว้ใน production
- ห้ามเก็บหรือ log รหัสผ่าน ICIT เก็บเฉพาะข้อมูลตาม NFR-02
- session ใช้ cookie แบบ `HttpOnly`, `SameSite` และ `Secure` ใน production
- ส่ง middleware ให้ทีมใช้ 2 ชั้น: ตรวจบทบาท และตรวจสิทธิ์ในโครงการนั้น ค่าเริ่มต้นคือปฏิเสธ ไม่ login ได้ 401 และไม่มีสิทธิ์ได้ 403
- บทบาทอ่านจากฐานข้อมูลฝั่ง server ไม่รับจาก client
- ส่ง audit service ที่รับ transaction ของผู้เรียก เพื่อให้ข้อมูลและ AUDIT_LOG สำเร็จหรือล้มเหลวพร้อมกัน

เขียน contract ของ session, บทบาท และ middleware ใน `docs/api-contract.md` ก่อน เพราะทุกคนต้องใช้

ตรวจด้วย TC-01, TC-04, TC-05, TC-06, TC-19 และ TC-20 โดย TC-05 ต้องไล่ทุก endpoint ที่จำกัดสิทธิ์ ผู้รีวิวคือปรัชคฌา ผลที่ได้จาก `MOCK` ไม่นับเป็นผลของ SSO จริง

## จบงาน

อัปเดต `docs/reports/kathawut.md`, push branch และเปิด PR ตาม template ให้ PM merge คุณเป็นผู้รีวิว PR ของวรัญญา
