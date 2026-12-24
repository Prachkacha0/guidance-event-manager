# เชื่อมต่อ KMUTNB SSO (ICIT Account)

สรุปจากคู่มือขอ SSO ของอาจารย์ที่ปรึกษา (21/12/2569) และ [เอกสาร API ทางการ](https://sso.kmutnb.ac.th/site/api-document) (อ่านเมื่อ 24/12/2569) ถ้าไม่ตรงกันให้ยึดเอกสารทางการฉบับล่าสุด

## ใครทำอะไร

| ขั้น | ผู้ทำ | สิ่งที่ต้องทำ |
|---|---|---|
| 1 | คฑาวุฒิ | เตรียมข้อมูลในตาราง "ข้อมูลสำหรับกรอก" ให้อาจารย์ |
| 2 | อาจารย์ที่ปรึกษา | [ลงทะเบียนเป็นนักพัฒนา](https://sso.kmutnb.ac.th/site/developer-terms) |
| 3 | อาจารย์ที่ปรึกษา | จัดการแอป > เพิ่มแอป แล้วกรอกข้อมูลและบันทึก |
| 4 | อาจารย์ที่ปรึกษา | แก้ไขแอป เพิ่มบัญชีทดสอบใน Specific Username for Login |
| 5 | อาจารย์ที่ปรึกษา | กด Reset Client Credentials, Download JSON และส่งให้คฑาวุฒิทางช่องทางส่วนตัว |
| 6 | คฑาวุฒิ | ใส่ค่าใน `.env` ของตน แล้วทดสอบ login (อยู่ใน GEM-04) |
| 7 | คฑาวุฒิกับอาจารย์ | ดูผลหรือสาเหตุที่ล้มเหลวใน App Log |

การ Reset ทำให้ secret เดิมใช้ไม่ได้ทันที ต้องแจ้งทุกคนที่ใช้อยู่ก่อนกด

## ข้อมูลสำหรับกรอก (ร่าง ให้ทีมยืนยันก่อนส่ง)

| ช่อง | ค่า |
|---|---|
| Application Name | Guidance Event Manager |
| Application Description | ระบบรับสมัครและจัดการโครงการของกลุ่มงานแนะแนวการศึกษาและอาชีพ |
| หมวดหมู่ | เลือกตามตัวเลือกที่มีในหน้าเว็บ |
| Homepage URL | `https://github.com/Prachkacha0/guidance-event-manager` |
| Login URL | `http://localhost:3000/api/auth/login` |
| Redirect URIs | `http://localhost:3000/api/auth/callback` |
| Scope | `openid profile email student_info personnel_info` |
| Allowed Account Types | `student`, `personnel` (ประเภทอื่นรอ OQ-11) |
| Specific Username for Login | บัญชี ICIT ของสมาชิกทีมและอาจารย์ที่ยินยอม ไม่ใส่ `@kmutnb.ac.th` |

พอร์ตและ path ต้องตรงกับ GEM-00 ทุกตัวอักษร ห้ามเขียนรายชื่อบัญชีจริงลงใน repo นี้

## Endpoint

| หน้าที่ | URL |
|---|---|
| Discovery | `https://sso.kmutnb.ac.th/.well-known/openid-configuration` |
| Authorization | `GET https://sso.kmutnb.ac.th/auth/authorize` |
| Token | `POST https://sso.kmutnb.ac.th/auth/token` |
| UserInfo | `GET https://sso.kmutnb.ac.th/resources/userinfo` |
| JWKS | `https://sso.kmutnb.ac.th/.well-known/jwks.json` |

## ลำดับ login

1. `/api/auth/login` สุ่ม `state`, `nonce` และ PKCE verifier เก็บฝั่ง server ผูกกับ browser แล้ว redirect ไป authorize ด้วย `response_type=code` และ `code_challenge_method=S256`
2. ผู้ใช้กรอกรหัสผ่านและ OTP ที่หน้า KMUTNB SSO เท่านั้น แอปต้องไม่มีช่องรับรหัสผ่าน ICIT
3. `/api/auth/callback` ตรวจ `state` ก่อน แล้วใช้ `code` ซึ่งใช้ได้ครั้งเดียวไปแลก token จาก server โดยส่ง client credentials ผ่าน Basic auth วิธีเดียว
4. ตรวจ `id_token`: ลายเซ็น RS256 จาก JWKS, `iss`, `aud`, `exp`, `nonce`
5. เรียก UserInfo ด้วย header `Authorization: Bearer` ห้ามใส่ token ใน URL และ `sub` ต้องตรงกับ `id_token`
6. สร้างหรืออัปเดต USER แล้วออก session ของแอปเอง

ใช้ library OpenID Connect ที่มีผู้ดูแลแทนการเขียนการตรวจ token เอง

- refresh token, revoke, introspection และ logout จาก SSO **ยังไม่เปิดใช้งาน** จึงใช้ session ของแอป ปุ่มออกจากระบบล้างเฉพาะ session ของแอป และต้องบอกผู้ใช้ว่ายังไม่ได้ออกจาก SSO
- access token อายุ 1 ชั่วโมง ใช้เฉพาะตอน login แล้วทิ้ง ไม่บันทึกลงฐานข้อมูล

## จับคู่ข้อมูลกับตาราง USER

| USER | จาก UserInfo (มี scope `openid`) |
|---|---|
| icitAccount | `sub` / `preferred_username` |
| fullName | `name` |
| email | `email` |
| studentCode | `kmutnb_student_info.stu_code` |
| faculty | นักศึกษา `fac_name_thai`; บุคลากร `faculty_name` |
| department | นักศึกษา `dept_name_thai`; บุคลากร `department_name` |
| program | `kmutnb_student_info.div_name_thai` |
| position | `kmutnb_personnel_info.position_name` |

- เอกสารย่อเนื้อหาใน `kmutnb_student_info` และ `kmutnb_personnel_info` ไว้ ชื่อช่องข้างในอ้างจากตัวอย่างแบบ OAuth จึงต้องยืนยันกับผลจริงครั้งแรก
- สองก้อนนี้เป็น `null` ได้เมื่อระบบต้นทางไม่ตอบใน 10 วินาที ต้อง login ต่อได้ และห้ามเขียน `null` ทับข้อมูลเดิม
- `kmutnb_account_type` บอกประเภทบัญชี **ไม่ใช่บทบาทในแอป** บุคลากรทุกคนไม่ใช่ organizer บทบาทเริ่มต้นคือ participant และ admin เป็นผู้เปลี่ยน ส่วน admin คนแรกตั้งด้วยคำสั่งฝั่ง server ใน GEM-04
- ห้ามขอ scope `pid` และไม่เก็บเพศ, รูป, `person_key` หรือช่องอื่นที่ไม่อยู่ในตาราง
- มีชั้นปีและระดับการศึกษา (`curr_study_year`, `level_desc`) จะเก็บได้เมื่อมีคำตอบ OQ-10

SSO ให้ข้อมูลเฉพาะผู้ที่ login เข้าแอปแล้ว เอกสารไม่มี API สำหรับดึงรายชื่อนักศึกษาทั้งหมด การส่งประกาศถึงคนที่ไม่เคย login ต้องมีแหล่งข้อมูลอื่น (OQ-10)

## ค่าลับ

```dotenv
SSO_ISSUER=https://sso.kmutnb.ac.th
SSO_CLIENT_ID=
SSO_CLIENT_SECRET=
SSO_REDIRECT_URI=http://localhost:3000/api/auth/callback
```

- commit ได้เฉพาะ `.env.example` ที่ค่าลับว่าง ห้ามใส่ค่าลับใน frontend, log, Issue, ภาพหน้าจอ หรือข้อความถึง AI
- เก็บไฟล์ JSON ไว้นอกโฟลเดอร์ repo
- secret หลุดเมื่อใด ให้แจ้งอาจารย์กด Reset ทันที การลบ commit ไม่เพียงพอ

## ระหว่างรออนุมัติ

- ก่อนได้ credentials ใช้ `MOCK` provider ตามกติกาใน GEM-04
- Development mode login ได้เฉพาะบัญชีที่ลงทะเบียนไว้ ใช้ scope `dummy_student_info` และ `dummy_personnel_info` เป็นข้อมูลจำลองได้ ถ้าอาจารย์เพิ่ม scope นี้ในแอปด้วย
- E2E อัตโนมัติใช้ MOCK ส่วน login จริงให้เจ้าของบัญชีทดสอบเอง เพราะต้องใช้ OTP

## ขึ้นระบบจริง

1. ขอโดเมน, เปิด firewall เฉพาะ port ที่จำเป็น และติดตั้ง HTTPS ที่ใบรับรองถูกต้อง
2. มีหน้านโยบายความเป็นส่วนตัว, ช่องทางติดต่อ, คู่มือผู้ใช้ และเหตุผลของแต่ละ scope
3. อาจารย์เปลี่ยน Homepage, Login และ Redirect URL เป็นของจริง
4. อาจารย์กด Reset Client Credentials เพื่อเลิกใช้ secret ช่วงพัฒนา แล้วทดสอบ login ใหม่
5. อาจารย์กด "ขออนุมัติแอป" คู่มือระบุประมาณ 1 วันทำการ แต่เอกสารทางการระบุ 3-5 วันทำการ ให้วางแผนที่ 5 วัน
6. อนุมัติแล้วทุกบัญชีตามประเภทที่เลือกจึงจะ login ได้

พบข้อมูลส่วนบุคคลรั่วไหล ต้องแจ้งผู้ให้บริการ SSO ภายใน 72 ชั่วโมงนับแต่ทราบเหตุ
