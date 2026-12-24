# แบบจำลองข้อมูล

ร่างจาก SRS ส่วนที่ 2.1 ธิติมาเป็นเจ้าของ และจะปรับให้ตรง migration ใน GEM-03

| ตาราง | คอลัมน์ตาม SRS |
|---|---|
| USER | id, icitAccount, fullName, email, role, studentCode, faculty, program, department, position |
| PROJECT | id, organizerId, name, description, eventStart, location, coordinator, applyOpen, applyClose, capacity, conditions |
| REGISTRATION | id, projectId, userId, applyStatus, waitlistOrder, appliedAt |
| CONFIRMATION | id, registrationId, confirmStatus, deadline, respondedAt |
| ATTENDANCE | id, registrationId, attendStatus, checkedInAt, qrToken |
| CERTIFICATE | id, registrationId, certificateNo, certStatus, issuedAt |
| SURVEY_QUESTION | id, projectId, questionText, questionType |
| SURVEY_RESPONSE | id, registrationId, surveyStatus, submittedAt |
| SURVEY_ANSWER | id, responseId, questionId, score, comment |
| ANNOUNCEMENT | id, projectId, organizerId, title, content, imageUrl, targetFilter, status, publishedAt |
| NOTIFICATION | id, projectId, type, sendAt |
| NOTIFICATION_RECIPIENT | id, notificationId, userId, emailSnapshot, sendStatus, attemptCount, sentAt, errorMessage |
| AUDIT_LOG | id, userId, action, targetType, createdAt |

## ห้ามซ้ำ

- `USER.icitAccount`, `ATTENDANCE.qrToken`, `CERTIFICATE.certificateNo`
- `REGISTRATION(projectId, userId)`
- `NOTIFICATION_RECIPIENT(notificationId, userId)`

## ต้องแก้ใน GEM-03

- SRS เขียนว่ามี 11 ตาราง แต่ระบุจริง 13 ตาราง
- หมายเหตุใน SRS อ้าง `announcementId` แต่ NOTIFICATION ไม่มีคอลัมน์นี้ เสนอเพิ่มแบบ nullable
- AUDIT_LOG มี `targetType` แต่ไม่มี id ของรายการที่ถูกกระทำ เสนอเพิ่ม `targetId`
- PROJECT ไม่มีเวลาสิ้นสุด และไม่มีสถานะร่าง/เผยแพร่ รอ OQ-12
- ค่าที่ใช้ได้ของช่องสถานะทุกช่อง และที่เก็บความยินยอม PDPA (OQ-06)
- เงื่อนไขการสมัครเป็นข้อความหรือเกณฑ์ที่ระบบตรวจได้ (OQ-14)
- `yearLevel` และ `educationLevel` มีให้จาก SSO แต่ไม่อยู่ในรายการของ NFR-02 เพิ่มได้เมื่อมีคำตอบ OQ-10
- ที่เก็บ session และค่า `state` ระหว่าง login สำหรับ GEM-04
- ช่องสำหรับ worker จองและกู้รายการที่ค้างใน NOTIFICATION_RECIPIENT ให้ตกลงกับปรัชคฌา
- การกระทำของระบบ เช่น worker หรือคำสั่งตั้ง admin คนแรก ไม่มีผู้ใช้ เสนอให้ `AUDIT_LOG.userId` เป็น nullable
