# Backlog

## Sprint 1

ชั่วโมงมาจากแผนส่วนที่ 4.3 ของ SRS "เริ่มได้เมื่อ" คืองานที่ต้อง merge เข้า `main` ก่อนเริ่มเขียนโค้ดจริง

| งาน | รายละเอียด | อ้างอิง | เจ้าของ | ชม. | Branch | เริ่มได้เมื่อ | Test |
|---|---|---|---|---|---|---|---|
| GEM-00 | โครง repo: web, api, PostgreSQL, Docker, คำสั่ง test | OQ-07 | คฑาวุฒิ (เสนอ, OQ-08) | ไม่อยู่ในแผน | `chore/kathawut/GEM-00-foundation` | OQ-07 | TC-01 |
| GEM-01 | ยืนยันความต้องการและขอบเขตกับลูกค้า | FR-01, FR-02, FR-07 | วรัญญา | 6 | `docs/waranya/GEM-01-scope` | ทันที | - |
| GEM-02 | ตรวจสิทธิ์เชื่อมต่อ ICIT, แหล่งข้อมูลกลุ่มเป้าหมาย, บริการอีเมล | FR-02, FR-11, NFR-01, NFR-02 | คฑาวุฒิ | 4 | `docs/kathawut/GEM-02-icit-access` | ทันที | - |
| GEM-03 | ออกแบบฐานข้อมูลและ migration พร้อม unique constraint | NFR-03, NFR-04 | ธิติมา | 8 | `feat/thitima/GEM-03-schema` | ออกแบบ: ทันที; migration: GEM-00 | TC-02, TC-03 |
| GEM-04 | API login, RBAC, ทดสอบเข้า URL ตรง | FR-02, FR-07, SCR-02, SCR-11 | คฑาวุฒิ | 8 | `feat/kathawut/GEM-04-auth-rbac` | GEM-00, GEM-03 | TC-04, TC-05, TC-06, TC-19, TC-20 |
| GEM-05 | หน้าแรกสาธารณะ รายการ และรายละเอียด | FR-12, SCR-01 | แพรทิวา | 8 | `feat/praethiwa/GEM-05-public-pages` | GEM-00 | TC-07, TC-08 |
| GEM-06 | หน้าสร้าง/ตั้งค่าโครงการพร้อม API | FR-01, SCR-03 | แพรทิวา | 8 | `feat/praethiwa/GEM-06-project-management` | GEM-03, GEM-04 | TC-09, TC-10 |
| GEM-07 | ฟอร์มประกาศ เลือกเป้าหมาย ดูตัวอย่าง สั่งเผยแพร่ | FR-11, SCR-13, SCR-14 | วรัญญา | 10 | `feat/waranya/GEM-07-announcements` | GEM-04, GEM-06, contract ของ GEM-08 | TC-11, TC-12 |
| GEM-08 | คิวอีเมลรายผู้รับ ติดตามสถานะ ส่งซ้ำ audit | FR-11, NFR-04, NFR-07 | ปรัชคฌา | 10 | `feat/prachkacha/GEM-08-email-queue` | คิวและ worker: GEM-03; ส่งซ้ำและ audit: GEM-04 | TC-13, TC-14 |
| GEM-09 | ฟอร์มสมัคร API โควตา กันสมัครซ้ำ บัญชีสำรอง | FR-03, SCR-04, NFR-03 | ปรัชคฌา | 10 | `feat/prachkacha/GEM-09-registration` | GEM-04, GEM-06 | TC-15, TC-16, TC-17, TC-18 |
| GEM-10 | ทดสอบรวม: สิทธิ์, สมัครพร้อมกัน, หน้าสาธารณะ, เผยแพร่สองช่องทาง | FR-02, FR-03, FR-11, FR-12, NFR-01, NFR-03, NFR-07 | ธิติมาประสาน (เสนอ, OQ-08), ทุกคนร่วม | 6 | `test/thitima/GEM-10-integration` | GEM-04 ถึง GEM-09 | ทั้งหมด |

รวมตามแผน: วรัญญา 16, คฑาวุฒิ 12, ธิติมา 8, แพรทิวา 16, ปรัชคฌา 20, ทีมร่วม 6 = 78 ชม.

ลำดับหลัก: `GEM-00 → GEM-03 → GEM-04 → GEM-06 → GEM-07 / GEM-09 → GEM-10` ส่วน GEM-05 และ GEM-08 ทำขนานได้

## ยังไม่อยู่ใน Sprint 1

FR-04, FR-05, FR-06, FR-08, FR-09, FR-10 และ SCR-12 ยังไม่มีเจ้าของ ห้ามเริ่มจนกว่า PM จะมอบหมายในตารางนี้
