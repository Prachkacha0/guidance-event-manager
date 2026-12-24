# API contract

เจ้าของแต่ละหัวข้อเขียนก่อนเริ่มโค้ด และ merge ก่อนที่คนอื่นจะเรียกใช้

## ข้อตกลงกลาง (ข้อเสนอ, คฑาวุฒิยืนยันใน GEM-00)

- Prefix `/api`, JSON, เวลาเป็น ISO 8601 พร้อม timezone
- Error: `{ "error": { "code": "PROJECT_CLOSED", "message": "ข้อความภาษาไทย", "fields": {} } }`
- `400` ข้อมูลผิด · `401` ยังไม่ login · `403` ไม่มีสิทธิ์ · `404` ไม่พบ · `409` ขัดกับสถานะปัจจุบัน เช่น สมัครซ้ำ
- ห้ามรับ `userId` หรือ `role` ของผู้กระทำจาก body ให้ใช้ค่าจาก session

## รูปแบบต่อ endpoint

ระบุ method + path, บทบาทที่เรียกได้, request, response, error code และรหัส FR

## Auth และผู้ใช้ — คฑาวุฒิ

ยังไม่กำหนด

## โครงการและหน้าสาธารณะ — แพรทิวา

ยังไม่กำหนด

## ประกาศ — วรัญญา

ยังไม่กำหนด ต้องมี API สาธารณะสำหรับประกาศที่เผยแพร่แล้ว ซึ่ง GEM-05 เรียกใช้

## การสมัครและคิวอีเมล — ปรัชคฌา

### การสมัคร (GEM-09)

ยังไม่กำหนด

### คิวอีเมลประกาศ (GEM-08)

สถานะ: เสนอ มีผลเมื่อ merge เข้า `main` · อ้างอิง FR-11, NFR-04, NFR-07, SCR-14 · ผู้ใช้: GEM-07

| ส่วน | เจ้าของ |
|---|---|
| ตรวจสิทธิ์เผยแพร่, แปลงตัวกรองเป็นรายชื่อ, เปลี่ยนสถานะประกาศ, AUDIT_LOG ของการเผยแพร่, หน้าจอ SCR-14 | วรัญญา |
| เข้าคิว, ส่งอีเมล, สถานะรายคน, ส่งซ้ำ และ AUDIT_LOG ของการส่งซ้ำ | ปรัชคฌา |

#### Service ภายใน: `enqueueAnnouncementEmail(tx, input)`

ไม่ใช่ HTTP endpoint โมดูลประกาศเรียกใน transaction เดียวกับการเผยแพร่ โดย `tx` คือ transaction ของฐานข้อมูลที่ผู้เรียกเปิดไว้ (ชนิดจริงขึ้นกับ GEM-00) service ไม่ commit, ไม่ rollback และไม่ส่งอีเมลเอง

```json
{
  "announcementId": "101",
  "projectId": "12",
  "recipientUserIds": ["501", "502"],
  "subject": "เปิดรับสมัครโครงการ",
  "bodyText": "รายละเอียดประกาศ",
  "linkPath": "/announcements/101"
}
```

- `recipientUserIds`: รายชื่อสุดท้ายหลังใช้ตัวกรอง ส่งซ้ำในรายการได้ service นับเป็นคนเดียว ทุกคนต้องมีใน USER และมีอีเมล
- `subject`: 1-200 ตัวอักษร ห้ามขึ้นบรรทัดใหม่
- `bodyText`: ข้อความล้วน ไม่ใช่ HTML ไม่ว่าง worker เป็นผู้ escape และจัดรูปแบบอีเมล
- `linkPath`: path ในเว็บนี้ เริ่มด้วย `/` ตัวเดียว ห้ามเป็น URL เต็ม worker เติมโดเมนจากค่าตั้งของระบบ
- เนื้อหาและอีเมลผู้รับถูกบันทึก ณ เวลาที่เข้าคิว แก้ประกาศหรืออีเมลภายหลังไม่เปลี่ยนฉบับที่ส่ง

ผลลัพธ์: `{ "notificationId": "9001", "queuedCount": 2 }`

เมื่อผิดพลาด service โยน error ที่มี `code` และ**ผู้เรียกต้อง rollback ทั้ง transaction** ไม่มีการเข้าคิวเพียงบางส่วน

| `code` | ความหมาย | HTTP ที่แนะนำให้ API เผยแพร่ตอบ |
|---|---|---|
| `EMAIL_INPUT_INVALID` | หัวข้อ, เนื้อหา หรือ path ไม่ถูกต้อง | 400 |
| `NO_RECIPIENTS` | ไม่มีผู้รับ | 400 |
| `RECIPIENT_INVALID` | มีผู้รับที่ไม่พบหรือไม่มีอีเมล พร้อม `userIds` สำหรับ log ภายใน | 409 ให้ดูตัวอย่างใหม่ |
| `NOTIFICATION_ALREADY_QUEUED` | ประกาศนี้เข้าคิวแล้ว | 409 |

ลำดับที่ API เผยแพร่ต้องทำ:

1. เปิด transaction และล็อกแถว ANNOUNCEMENT ด้วย `FOR UPDATE`
2. ตรวจสิทธิ์และสถานะ ถ้าเผยแพร่แล้วให้ตอบ 409 โดยไม่เรียก service
3. ใช้ตัวกรองเดียวกับหน้าตัวอย่างหารายชื่อ โดยตัดผู้ไม่มีอีเมลออกทั้งในตัวอย่างและตอนส่ง
4. เปลี่ยนสถานะประกาศ, เรียก service, เขียน AUDIT_LOG แล้ว commit

หนึ่งประกาศมีได้หนึ่ง NOTIFICATION ฐานข้อมูลเป็นด่านสุดท้ายกันการกดซ้ำ

#### สถานะการส่ง

| `sendStatus` | ความหมาย | ไปต่อที่ |
|---|---|---|
| `PENDING` | รอส่ง | `SENDING` |
| `SENDING` | worker จองแล้ว `attemptCount` เพิ่ม 1 ตอนจอง | `SENT`, `FAILED` |
| `SENT` | ผู้ให้บริการอีเมลรับเรื่องแล้ว **ไม่ได้ยืนยันว่าถึงกล่องจดหมาย** | จบ |
| `FAILED` | ส่งไม่สำเร็จหรือไม่ทราบผล | `PENDING` เมื่อสั่งส่งซ้ำ |

- worker ลองหนึ่งครั้งต่อการเข้าคิว ไม่ส่งซ้ำเอง ผู้ใช้เป็นผู้สั่ง
- ส่งได้รวมไม่เกิน 3 ครั้งต่อคน (ค่าตั้งต้น ปรับได้จากค่าตั้งของระบบ)
- `SENDING` ค้างเกิน 10 นาที เปลี่ยนเป็น `FAILED` ด้วย `DELIVERY_UNKNOWN` หน้าจอต้องเตือนว่าการส่งซ้ำอาจทำให้ผู้รับได้สองฉบับ
- `error.code` มี `RECIPIENT_REJECTED`, `PROVIDER_UNAVAILABLE`, `DELIVERY_UNKNOWN`, `SEND_FAILED` ส่วน `message` เป็นข้อความไทยที่ปลอดภัย ไม่ใช่ข้อความดิบจาก SMTP

#### สิทธิ์ของ HTTP endpoint ด้านล่าง

Organizer ที่มีสิทธิ์ในโครงการเท่านั้น ไม่ login ได้ 401 บทบาทอื่นรวม Admin และ Organizer ของโครงการอื่นได้ 403 ไม่พบรายการได้ 404 ทุก id ใน JSON เป็น string

#### `GET /api/announcements/:announcementId/email-status`

สรุปสำหรับหน้า SCR-14 ตอบ 404 `NOTIFICATION_NOT_FOUND` ถ้าประกาศยังไม่เข้าคิว

```json
{
  "notificationId": "9001",
  "announcementId": "101",
  "total": 120,
  "counts": { "PENDING": 10, "SENDING": 2, "SENT": 105, "FAILED": 3 },
  "resendableCount": 2,
  "queuedAt": "2027-01-10T09:00:00+07:00"
}
```

ผลรวมของ `counts` เท่ากับ `total` เสมอ หน้าจอเรียกซ้ำได้ทุก 5 วินาทีขณะยังมี `PENDING` หรือ `SENDING` แล้วหยุด

#### `GET /api/notifications/:notificationId/recipients`

Query: `status` (ไม่บังคับ), `page` เริ่มที่ 1, `pageSize` ค่าเริ่มต้น 20 สูงสุด 100 ค่าผิดได้ 400 `VALIDATION_ERROR` เรียงตาม `recipientId`

```json
{
  "items": [
    {
      "recipientId": "70001",
      "fullName": "ผู้รับ ตัวอย่าง",
      "email": "student01@example.com",
      "sendStatus": "FAILED",
      "attemptCount": 1,
      "sentAt": null,
      "error": { "code": "PROVIDER_UNAVAILABLE", "message": "บริการอีเมลไม่พร้อมใช้งาน" },
      "canResend": true
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 3
}
```

`email` คืออีเมลที่ใช้ส่งจริง (`emailSnapshot`) `error` เป็น `null` เมื่อไม่ใช่ `FAILED` และ `canResend` เป็นจริงเมื่อ `FAILED` และยังไม่ครบจำนวนครั้ง

#### `POST /api/notifications/:notificationId/resend`

Body `{}` หมายถึงทุกคนที่ส่งซ้ำได้ หรือระบุ `{ "recipientIds": ["70001"] }` จำนวน 1-100 รายการ

ตอบ 202 เมื่อเข้าคิวแล้ว ยังไม่ได้แปลว่าส่งสำเร็จ:

```json
{ "requeuedCount": 1, "skipped": [{ "recipientId": "70002", "reason": "MAX_ATTEMPTS" }] }
```

- `skipped` มีเฉพาะเมื่อระบุ `recipientIds` เหตุผลคือ `NOT_FAILED` หรือ `MAX_ATTEMPTS`
- 400 `VALIDATION_ERROR`: body ผิด หรือมี id ที่ไม่อยู่ใน notification นี้ ไม่ส่งซ้ำให้ใครเลย
- 409 `NOTHING_TO_RESEND`: ไม่มีรายการที่ส่งซ้ำได้ รวมถึงกดครั้งที่สองติดกัน
- ล็อกแถวก่อนเปลี่ยนสถานะ และเขียน AUDIT_LOG `NOTIFICATION_RESEND` ใน transaction เดียวกัน

#### สิ่งที่ต้องมีในฐานข้อมูล (ขอธิติมาใน GEM-03)

- NOTIFICATION: `announcementId` แบบ nullable และ unique, `subject`, `bodyText`, `linkPath`; ใช้ `sendAt` เป็นเวลาที่เข้าคิว
- NOTIFICATION_RECIPIENT: `sendStatus` ตาม 4 ค่าข้างบน, `attemptCount` เริ่มที่ 0, `lockedAt` แบบ nullable, `errorCode` แบบ nullable
- index สำหรับหยิบ `PENDING` และหา `SENDING` ที่ค้าง
- `AUDIT_LOG.targetId` เพื่ออ้าง notification ที่ส่งซ้ำ

#### ข้อจำกัด

ผู้รับต้องมีแถวใน USER ถ้า OQ-10 สรุปว่าต้องส่งถึงคนที่ไม่เคย login ต้องแก้ contract และตารางก่อน
