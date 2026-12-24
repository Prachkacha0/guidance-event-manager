# กติกาการทำงานร่วมกัน

## 1. อำนาจตัดสินใจ

- **วรัญญา (PM)**: ขอบเขตงาน, ลำดับความสำคัญ, คำตอบจากลูกค้า, ตรวจรับ และ merge เข้า `main`
- **เจ้าของ path**: การตัดสินใจทางเทคนิคใน path ของตน
- เปลี่ยน requirement หลังลูกค้าเซ็นรับ = Change Request ต้องให้ PM ตกลงกับลูกค้าก่อน

## 2. Sync ก่อนเริ่มทุก session

```sh
git status --short --branch
git fetch --prune origin
git switch main
git pull --ff-only origin main
git switch <branch งานของตน>      # ครั้งแรก: git switch -c <branch> main
git merge --no-edit main
```

- มีไฟล์แก้ค้าง: commit งานของตนบน branch ของตนก่อน ห้าม `reset --hard`, `clean -fd` หรือ stash ให้อัตโนมัติ
- pull ไม่สำเร็จ: อ่านและวิเคราะห์ได้ แต่ยังไม่แก้โค้ด และแจ้งว่า `BLOCKED`
- conflict ในไฟล์ของคนอื่น: คุยกับเจ้าของ ห้ามเลือก ours/theirs ทั้งไฟล์

## 3. Branch และ commit

- หนึ่งงานต่อหนึ่ง branch ชื่อตามตารางใน [backlog](backlog.md) เช่น `feat/prachkacha/GEM-09-registration`
- แก้บั๊ก: `fix/<ชื่อ>/<เลข issue>-<คำสั้น>` โดยเจ้าของ path เป็นคนแก้
- commit ใช้รูปแบบ `feat(registration): ...`, `fix(auth): ...`, `docs: ...` และ stage เฉพาะไฟล์ที่ตรวจแล้ว

## 4. เจ้าของไฟล์

โครงสร้างนี้เป็นเป้าหมาย งาน GEM-00 เป็นผู้สร้าง

| Path | เจ้าของ |
|---|---|
| `docs/requirements.md`, `docs/backlog.md`, `docs/decisions.md`, `docs/team-rules.md`, `AGENTS.md`, skills | วรัญญา |
| `apps/api/src/modules/announcements/`, `apps/web/src/features/announcements/` | วรัญญา |
| `apps/api/src/modules/auth/`, `users/`, `audit/`; `apps/web/src/features/auth/`, `admin/` | คฑาวุฒิ |
| `apps/api/src/app.*`, root config, `package.json`, lockfile, Dockerfile, compose, CI | คฑาวุฒิ |
| `docs/sso-kmutnb.md` | คฑาวุฒิ |
| `db/` (migrations, seed), `docs/data-model.md` | ธิติมา |
| `docs/test-cases.md`, `tests/integration/` | ธิติมา (ทุกคนเพิ่มกรณีของงานตนผ่าน PR ได้) |
| `apps/web/src/components/`, `styles/`, router, layout | แพรทิวา |
| `apps/web/src/features/public/`, `projects/`; `apps/api/src/modules/projects/` | แพรทิวา |
| `apps/api/src/modules/registrations/`, `notifications/`; `apps/api/src/worker/`; `apps/web/src/features/registrations/` | ปรัชคฌา |
| `docs/api-contract.md` | ทุกคน เฉพาะหัวข้อ API ของตน |
| `docs/reports/<ชื่อ>.md` | เจ้าของชื่อ |

ต้องการให้คนอื่นแก้ไฟล์ของเขา ให้เปิด Issue ระบุ: ต้องการอะไร, เพื่องานไหน, หน้าตา input/output และต้องใช้เมื่อไร งานกลางต้อง merge ก่อน แล้วคนที่ใช้จึง pull ไปทำต่อ

## 5. ตกลง API ก่อนเขียน

เจ้าของ API เขียน endpoint, request, response และ error ลงใน [api-contract](api-contract.md) และ merge ก่อน ฝั่งที่เรียกใช้ทำหน้าจอด้วย mock ไปก่อนได้ แต่ต้องติดป้าย `MOCK` และยังไม่นับว่าเชื่อมต่อแล้ว

## 6. การทดสอบ

- รันแอปและทดสอบผ่าน Docker กับ PostgreSQL จริง ห้ามใช้ SQLite หรือ mock แทนในการทดสอบ transaction, unique constraint และการสมัครพร้อมกัน
- ใช้ข้อมูลสมมติเท่านั้น
- รายงานทุกกรณีด้วย Test ID, คำสั่งที่รัน, ผลที่คาด, ผลจริง, สถานะ `PASS` / `FAIL` / `BLOCKED` / `NOT RUN` และ commit SHA
- ห้ามลบ assertion, skip หรือแก้ผลที่คาดให้ตรงกับบั๊ก

## 7. PR และรีวิว

| ผู้เขียน | ผู้รีวิว |
|---|---|
| วรัญญา | คฑาวุฒิ |
| คฑาวุฒิ | ปรัชคฌา |
| ธิติมา | ปรัชคฌา |
| แพรทิวา | วรัญญา |
| ปรัชคฌา | ธิติมา |

1. merge `main` ล่าสุดเข้า branch แล้วรัน test ใหม่
2. ตรวจว่าไม่ล้ำ path: `git diff --name-only main...HEAD`
3. push branch และเปิด PR ตาม template
4. ผู้รีวิวอนุมัติ แล้ว PM ตรวจรับและ squash merge PR ของ PM เองก็ต้องมีคฑาวุฒิอนุมัติก่อน

สถานะงาน: `Ready → In Progress → Review → Done` โดย Done คือ merge และ PM ตรวจรับแล้ว ไม่ใช่เมื่อเขียนโค้ดเสร็จ

## 8. รายงานและคำถาม

- อัปเดต `docs/reports/<ชื่อ>.md` บน branch งานเมื่อจบ session, ติดปัญหา หรือเปิด PR แล้ว push
- คำถามถึง PM เขียนในไฟล์รายงานของตน ใช้รหัส `Q-<ชื่อ>-<เลข>` พร้อมทางเลือก, ข้อเสนอ และงานที่ติด แล้วแจ้ง PM ทาง Issue
- PM บันทึกคำตอบเป็น `DEC-xx` ใน [decisions](decisions.md) บน `main` คำตอบที่อยู่แค่ในแชตยังไม่ถือเป็นข้อยุติ
- push ไม่สำเร็จต้องบอกตรงๆ ว่าทีมยังไม่เห็นรายงาน
