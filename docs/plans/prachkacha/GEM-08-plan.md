# GEM-08 คิวอีเมลประกาศ: แผนพัฒนา

> **สำหรับ AI ที่ลงมือทำ:** ใช้ `gem-prachkacha-registration` แล้วใช้ `executing-plans` กับ `test-driven-development` ทำทีละ Task และติ๊ก `- [ ]` เมื่อเสร็จ

**เป้าหมาย:** ส่งอีเมลประกาศรายคนผ่านคิว ดูสถานะได้ และส่งซ้ำเฉพาะรายที่ล้มเหลว

**แนวทาง:** PostgreSQL เป็นคิว การเผยแพร่สร้างรายการใน transaction ของ GEM-07 แล้ว worker แยก process หยิบทีละรายการไปส่งผ่าน SMTP ส่วน API อ่านสถานะและเปลี่ยน `FAILED` กลับเป็น `PENDING`

**เทคโนโลยี:** Node.js, Express, PostgreSQL, Docker ตาม SRS (รอ OQ-07) และ Mailpit เป็นกล่องเมลจำลอง

**ข้อกำหนด:** หัวข้อ "คิวอีเมลประกาศ (GEM-08)" ใน [api-contract](../../api-contract.md) ซึ่งอยู่บน branch `docs/prachkacha/GEM-08-contract` จนกว่าจะ merge ถ้า contract เปลี่ยนตอนรีวิว ต้องแก้แผนนี้ก่อนลงมือ

## ข้อกำหนดที่ใช้ทุก Task

- สถานะมี `PENDING`, `SENDING`, `SENT`, `FAILED` เท่านั้น
- ส่งรวมไม่เกิน 3 ครั้งต่อคน (`EMAIL_MAX_ATTEMPTS=3`); `SENDING` ค้างเกิน 10 นาทีเป็น `FAILED` / `DELIVERY_UNKNOWN`
- worker ไม่ส่งซ้ำเอง
- log มีได้เฉพาะ id, สถานะ และ `errorCode` ห้ามมีอีเมล เนื้อหา หรือข้อความดิบจาก SMTP
- test ใช้ PostgreSQL จริงใน Docker และอีเมล `@example.com` เท่านั้น
- ชื่อไฟล์ในแผนไม่ใส่นามสกุล ให้ใช้ `.js` หรือ `.ts` ตาม OQ-07
- ตัวอย่าง test ใช้รูปแบบ `test` / `expect` ให้ปรับตามเครื่องมือที่ GEM-00 เลือก โดยคงชื่อและค่าที่ตรวจ

## จุดเสี่ยงที่ต้องมี test

1. worker เก่าตื่นหลังรายการหมดเวลาและถูกสั่งส่งซ้ำแล้ว: ผลเก่าต้องไม่ทับรอบใหม่ (Task 2)
2. SMTP ล่มขณะมีหลายร้อยรายการรอ: ต้องคง `PENDING` ไม่ใช่ล้มเหลวทั้งหมดจนเสียโควตาส่ง (Task 4)
3. เนื้อหามี HTML หรือหัวข้อมีการขึ้นบรรทัด: ต้องไม่กลายเป็นโค้ดหรือ header เพิ่ม (Task 1, 3)
4. กดส่งซ้ำสองครั้งพร้อมกัน: เข้าคิวรอบเดียวและมี audit เดียว (Task 6)
5. ผู้รับ 5,000 คน: เข้าคิวครบใน transaction เดียว ไม่ชนข้อจำกัดจำนวน parameter (Task 1)

## โครงไฟล์

| ไฟล์ | หน้าที่ |
|---|---|
| `apps/api/src/modules/notifications/errors` | `NotificationError` และ code |
| `apps/api/src/modules/notifications/enqueue` | service เข้าคิว |
| `apps/api/src/modules/notifications/delivery-store` | จอง, บันทึกผล, กู้รายการค้าง |
| `apps/api/src/modules/notifications/status-queries` | query สรุปและรายผู้รับ |
| `apps/api/src/modules/notifications/resend` | ส่งซ้ำ |
| `apps/api/src/modules/notifications/routes` | HTTP endpoint |
| `apps/api/src/worker/mailer` | สร้างข้อความ, ส่ง SMTP, แปลง error |
| `apps/api/src/worker/email-worker` | วนหยิบงาน |
| `apps/api/src/worker/main` | เริ่มและหยุด process, ตรวจค่าตั้ง |
| `tests/integration/notifications/` | test ทั้งหมดของงานนี้ |

## ลำดับ PR

| PR | Task | Branch | เริ่มได้เมื่อ merge แล้ว |
|---|---|---|---|
| 1 | 0-1 | `feat/prachkacha/GEM-08-enqueue` | contract GEM-08, GEM-00, ตาราง notification ของ GEM-03 |
| 2 | 2-4 | `feat/prachkacha/GEM-08-email-queue` | PR 1 |
| 3 | 5-6 | `feat/prachkacha/GEM-08-resend-api` | PR 2, GEM-04 |

PR 1 แยกออกมาเพราะ GEM-07 ใช้ service เข้าคิวได้โดยไม่ต้องรอ worker

---

### Task 0: ด่านก่อนเริ่ม

- [ ] อ่าน contract ฉบับบน `main` เทียบกับแผน ถ้าต่างกันให้แก้แผนก่อน
- [ ] ตรวจ migration ว่ามี `announcementId` (unique, nullable), `subject`, `bodyText`, `linkPath`, `sendStatus`, `attemptCount`, `lockedAt`, `errorCode` และ `AUDIT_LOG.targetId` ถ้าขาดให้ขอธิติมา ห้ามเพิ่ม migration เอง
- [ ] บันทึกคำสั่งรัน test รายไฟล์และชนิดของ transaction จาก GEM-00 ลงในหัวข้อนี้ คำว่า `<test>` ในแผนหมายถึงคำสั่งนั้น
- [ ] ขอคฑาวุฒิเพิ่ม service `worker` และ `mailpit` ใน compose พร้อมตัวแปรใน Task 4
- [ ] รันชุด test เดิมให้ผ่านก่อนแก้โค้ด

### Task 1: เข้าคิวใน transaction ของผู้เรียก

**ไฟล์:** สร้าง `errors`, `enqueue`; test `tests/integration/notifications/enqueue.test`

**ส่งต่อ:** `enqueueAnnouncementEmail(tx, input) -> Promise<{ notificationId: string, queuedCount: number }>` และ `NotificationError { code: string, userIds?: string[] }`

- [ ] **เขียน test ที่ยังไม่ผ่าน**

```js
test('นับ userId ซ้ำเป็นคนเดียวและบันทึก emailSnapshot');
//  recipientUserIds [u1, u1, u2] -> queuedCount 2, สองแถว PENDING, attemptCount 0
test('rollback ของผู้เรียกไม่เหลือรายการในคิว');
//  enqueue แล้วผู้เรียก throw -> NOTIFICATION 0 แถว, RECIPIENT 0 แถว
test('ผู้รับไม่มีอีเมลหนึ่งคน ไม่เข้าคิวให้ใครเลย');
//  code RECIPIENT_INVALID, userIds เท่ากับ [ผู้ไม่มีอีเมล]
test('ประกาศเดิมเข้าคิวพร้อมกันสอง transaction สำเร็จหนึ่ง');
//  อีกตัวได้ NOTIFICATION_ALREADY_QUEUED, มี NOTIFICATION 1 แถว
test.each([
  { recipientUserIds: [], code: 'NO_RECIPIENTS' },
  { subject: '', code: 'EMAIL_INPUT_INVALID' },
  { subject: 'ก'.repeat(201), code: 'EMAIL_INPUT_INVALID' },
  { subject: 'a\r\nBcc: x@example.com', code: 'EMAIL_INPUT_INVALID' },
  { bodyText: '   ', code: 'EMAIL_INPUT_INVALID' },
  { linkPath: 'https://evil.example', code: 'EMAIL_INPUT_INVALID' },
  { linkPath: '//evil.example', code: 'EMAIL_INPUT_INVALID' },
])('ปฏิเสธ input ที่ผิด');
test('เข้าคิวผู้รับ 5000 คนครบใน transaction เดียว'); // queuedCount 5000
```

- [ ] รัน `<test> enqueue` ต้องล้มเหลวเพราะยังไม่มี `enqueueAnnouncementEmail`
- [ ] สร้าง NOTIFICATION ด้วย `ON CONFLICT DO NOTHING RETURNING id` ถ้าไม่ได้แถวให้โยน `NOTIFICATION_ALREADY_QUEUED` แล้วเพิ่มผู้รับด้วย `INSERT ... SELECT` จาก USER โดยส่ง id เป็น array parameter ตัวเดียว
- [ ] ปฏิเสธ `linkPath` ที่ไม่ขึ้นต้นด้วย `/`, ขึ้นต้นด้วย `//` หรือมี `\` หรืออักขระควบคุม
- [ ] รัน `<test> enqueue` ต้องผ่านทั้งหมด แล้ว commit `feat(notifications): enqueue announcement emails` และเปิด PR 1

### Task 2: จอง บันทึกผล และกู้รายการค้าง

**ไฟล์:** สร้าง `delivery-store`; test `delivery-store.test`

**ส่งต่อ:**

- `claimNext(db) -> Promise<Delivery | null>` โดย `Delivery = { recipientId, attempt, email, subject, bodyText, linkPath }`
- `markSent(db, { recipientId, attempt }) -> Promise<boolean>`
- `markFailed(db, { recipientId, attempt, errorCode }) -> Promise<boolean>`
- `failStale(db, olderThanMinutes) -> Promise<number>`

- [ ] **เขียน test ที่ยังไม่ผ่าน**

```js
test('สอง connection จองพร้อมกันได้คนละรายการ');      // recipientId ไม่ซ้ำ, attempt เป็น 1 ทั้งคู่
test('มีรายการเดียว อีก connection ได้ null โดยไม่รอ');
test('markSent ตั้ง sentAt และล้าง lockedAt กับ error');
test('failStale เปลี่ยนเฉพาะ SENDING ที่เกิน 10 นาที'); // 11 นาที -> FAILED/DELIVERY_UNKNOWN, 9 นาที -> คงเดิม
test('worker เก่าบันทึกทับรอบใหม่ไม่ได้');
//  จอง attempt 1 -> failStale -> ตั้ง PENDING -> จอง attempt 2
//  markSent(attempt 1) คืน false และสถานะยังเป็น SENDING attempt 2
```

- [ ] รัน `<test> delivery-store` ต้องล้มเหลว
- [ ] จองทีละหนึ่งรายการแล้ว commit ก่อนต่อ SMTP เพื่อไม่ถือ lock ระหว่างส่ง

```sql
UPDATE notification_recipient
SET send_status = 'SENDING', attempt_count = attempt_count + 1, locked_at = now()
WHERE id = (
  SELECT id FROM notification_recipient
  WHERE send_status = 'PENDING'
  ORDER BY id FOR UPDATE SKIP LOCKED LIMIT 1
)
RETURNING id, attempt_count, notification_id, email_snapshot;
```

ชื่อตารางและคอลัมน์ให้ใช้ตาม migration จริง

- [ ] `markSent` และ `markFailed` แก้เฉพาะแถวที่ `SENDING` และ `attemptCount` ตรงกับ `attempt` ที่จอง คืน `false` ถ้าไม่ตรง
- [ ] รัน `<test> delivery-store` ต้องผ่าน แล้ว commit `feat(notifications): add safe delivery claims`

### Task 3: สร้างข้อความและส่ง SMTP

**ไฟล์:** สร้าง `apps/api/src/worker/mailer`; test `mailer.test`

**ส่งต่อ:** `createMailer(config) -> { isReady(): Promise<boolean>, send(delivery): Promise<void> }`; `send` โยน `MailError { errorCode }`

- [ ] **เขียน test ที่ยังไม่ผ่าน**

```js
test('escape HTML และแนบฉบับข้อความล้วน');
//  bodyText '<script>x</script>' -> html มี '&lt;script&gt;' และไม่มี '<script>'
test('ลิงก์ใช้ APP_BASE_URL กับ linkPath');   // http://localhost:3000/announcements/101
test('ผู้รับหนึ่งคนต่อหนึ่งข้อความ');           // to มีหนึ่งที่อยู่, ไม่มี cc หรือ bcc
test.each([
  ['ปลายทางปฏิเสธผู้รับด้วย 5xx', 'RECIPIENT_REJECTED'],
  ['ต่อไม่ได้, login ไม่ผ่าน หรือ 4xx', 'PROVIDER_UNAVAILABLE'],
  ['หลุดหรือหมดเวลาหลังเริ่มส่งเนื้อหา', 'DELIVERY_UNKNOWN'],
  ['error อื่น', 'SEND_FAILED'],
])('แปลง error: %s');
```

- [ ] รัน `<test> mailer` ต้องล้มเหลว
- [ ] ใช้ Nodemailer ตั้งเวลารวมต่อข้อความไม่เกิน 60 วินาที ซึ่งต้องสั้นกว่า 10 นาทีของรายการค้าง ถ้าแยกไม่ได้ว่าหลุดก่อนหรือหลังเริ่มส่งเนื้อหา ให้ใช้ `DELIVERY_UNKNOWN`
- [ ] รัน `<test> mailer` ต้องผ่าน แล้ว commit `feat(worker): render and send announcement emails`

### Task 4: Worker process (TC-13)

**ไฟล์:** สร้าง `email-worker`, `main` ใน `apps/api/src/worker/`; test `email-worker.test`; เพิ่มตัวแปรใน `.env.example`

**ใช้:** ฟังก์ชันจาก Task 2 และ `createMailer` จาก Task 3
**ส่งต่อ:** `runOnce({ db, mailer }) -> Promise<'sent' | 'failed' | 'idle' | 'provider-down'>`

| ตัวแปร | ค่า dev |
|---|---|
| `APP_BASE_URL` | `http://localhost:3000` |
| `SMTP_HOST`, `SMTP_PORT` | `mailpit`, `1025` |
| `SMTP_USER`, `SMTP_PASSWORD` | ว่าง |
| `EMAIL_FROM` | `noreply@example.com` |
| `EMAIL_MAX_ATTEMPTS` | `3` |

- [ ] **เขียน test ที่ยังไม่ผ่าน**

```js
test('TC-13: สามคน คนกลางถูกปฏิเสธ');
//  SENT, FAILED/RECIPIENT_REJECTED, SENT และ attemptCount เป็น 1 ทุกคน
test('SMTP ล่มก่อนจอง ทุกคนยัง PENDING และ attemptCount 0'); // runOnce คืน 'provider-down'
test('FAILED ไม่ถูกส่งซ้ำเอง');                              // runOnce รอบถัดไปคืน 'idle'
test('ส่งสำเร็จแต่บันทึกผลไม่ได้ กลายเป็น DELIVERY_UNKNOWN หลังหมดเวลา'); // mailer.send ถูกเรียก 1 ครั้ง
test('นอก production ปฏิเสธ SMTP_HOST ที่ไม่ใช่ mailpit, localhost หรือ 127.0.0.1');
test('log ไม่มีอีเมลหรือเนื้อหา');
```

- [ ] รัน `<test> email-worker` ต้องล้มเหลว
- [ ] แต่ละรอบเรียก `failStale(db, 10)`, ตรวจ `mailer.isReady()`, จอง, ส่ง แล้วบันทึกผล เมื่อ `idle` รอ 2 วินาที เมื่อ `provider-down` รอ 30 วินาที
- [ ] เมื่อได้รับ `SIGTERM` ให้หยุดจองงานใหม่ รอรายการปัจจุบันจบ แล้วปิดฐานข้อมูล
- [ ] รัน `<test> email-worker` ต้องผ่าน แล้วเปิดระบบจริงใน Docker เข้าคิว 3 คน และดูว่า Mailpit ได้ข้อความภาษาไทยถูกต้อง 3 ฉบับ
- [ ] commit `feat(worker): deliver queued announcement emails` และเปิด PR 2 พร้อมข้อจำกัดว่า SMTP ไม่รับประกันการส่งครั้งเดียว

### Task 5: API สถานะ

**ไฟล์:** สร้าง `status-queries`, `routes`; แก้บรรทัด mount ใน `apps/api/src/app`; test `status-api.test`

**ใช้:** middleware login, บทบาท และสิทธิ์ในโครงการจาก GEM-04
**ส่งต่อ:** router ที่มี `GET /api/announcements/:announcementId/email-status` และ `GET /api/notifications/:notificationId/recipients`

- [ ] **เขียน test ที่ยังไม่ผ่าน**

```js
test('สรุปครบทุกสถานะแม้เป็นศูนย์');        // ผลรวม counts เท่ากับ total
test('resendableCount ไม่นับคนที่ครบ 3 ครั้ง');
test('กรอง FAILED และแบ่งหน้าโดยไม่ซ้ำหรือข้าม');
test('ตอบเฉพาะช่องใน contract');             // ไม่มี studentCode, userId, lockedAt
test.each([
  ['ไม่ login', 401], ['participant', 403], ['admin', 403],
  ['organizer โครงการอื่น', 403], ['organizer เจ้าของ', 200],
])('สิทธิ์ทั้งสอง endpoint: %s');
test('ประกาศยังไม่เข้าคิว');                 // 404 NOTIFICATION_NOT_FOUND
test.each(['page=0', 'pageSize=101', 'status=OTHER'])('query ผิด'); // 400 VALIDATION_ERROR
```

- [ ] รัน `<test> status-api` ต้องล้มเหลว
- [ ] หา `projectId` จาก notification หรือ announcement ในฐานข้อมูลก่อนตรวจสิทธิ์ ห้ามรับจาก client
- [ ] รัน `<test> status-api` ต้องผ่าน แล้ว commit `feat(notifications): expose delivery status`

### Task 6: ส่งซ้ำ (TC-14)

**ไฟล์:** สร้าง `resend`; แก้ `routes`; test `resend-api.test`

**ใช้:** audit service ของ GEM-04 ที่รับ transaction
**ส่งต่อ:** `resendFailed(tx, { notificationId, recipientIds?, actorUserId }) -> Promise<{ requeuedCount, skipped }>` และ `POST /api/notifications/:notificationId/resend`

- [ ] **เขียน test ที่ยังไม่ผ่าน**

```js
test('TC-14: ส่งซ้ำเฉพาะ FAILED แล้ว worker ส่งสำเร็จ');
//  SENT เดิม attemptCount 1 คงเดิม; FAILED -> PENDING -> SENT, attemptCount 2
//  AUDIT_LOG NOTIFICATION_RESEND 1 แถว
test('กดพร้อมกันสองครั้ง');     // 202 หนึ่ง, 409 NOTHING_TO_RESEND หนึ่ง, audit 1 แถว
test('ระบุรายคน');              // skipped มี NOT_FAILED และ MAX_ATTEMPTS ตามจริง
test('id ของ notification อื่น'); // 400 และไม่มีแถวใดเปลี่ยน
test.each([{ recipientIds: [] }, { recipientIds: Array(101).fill('1') }, { recipientIds: 'x' }])('body ผิด'); // 400
test('audit ล้มเหลว');           // rollback, แถวยังเป็น FAILED
test('สิทธิ์เหมือน Task 5');       // 401, 403, 403, 403, 202
```

- [ ] รัน `<test> resend-api` ต้องล้มเหลว
- [ ] ล็อกแถวเป้าหมายเรียงตาม id ด้วย `FOR UPDATE` แล้วตรวจสถานะหลังได้ lock คง `attemptCount` เดิม ล้าง error และเขียน audit ใน transaction เดียวกัน
- [ ] รัน `<test> resend-api` ต้องผ่าน แล้ว commit `feat(notifications): resend failed emails`

### ปิดงาน

- [ ] merge `main` ล่าสุด แล้วรัน lint, test ทั้งหมด และ build ใหม่
- [ ] รัน test ที่มีการทำงานพร้อมกันใน Task 1, 2 และ 6 ซ้ำ 20 รอบ ต้องผ่านทุกรอบ
- [ ] ทดสอบกับหน้าของ GEM-07 ใน Docker ถ้า GEM-07 ยังไม่พร้อม ให้รายงานส่วนนี้เป็น `BLOCKED`
- [ ] อัปเดต `docs/reports/prachkacha.md` ด้วยผลจริงของ TC-13 และ TC-14, เปิด PR 3 และขอธิติมารีวิว

## นอกขอบเขต

ฟอร์มประกาศและหน้า SCR-14 (วรัญญา), migration (ธิติมา), ตรวจอีเมลตีกลับหลังผู้ให้บริการรับเรื่อง, อีเมลยืนยันสิทธิ์ FR-05 และการส่งถึงคนที่ไม่เคย login (OQ-10)
