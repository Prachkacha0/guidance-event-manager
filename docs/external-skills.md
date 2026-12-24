# สกิลภายนอก

สกิลเหล่านี้อยู่ใน repo แล้ว clone เสร็จใช้ได้ทั้ง Claude Code และ Codex CLI ไม่ต้องติดตั้งเพิ่ม

| ชุด | ใช้ทำอะไร | ต้นทางและเวอร์ชันที่ล็อก | License |
|---|---|---|---|
| Superpowers (15 สกิล) | วางแผน, TDD, หาสาเหตุบั๊ก, ตรวจงานก่อนส่ง | [obra/superpowers](https://github.com/obra/superpowers) v7.0.2 `22f0b46` | MIT |
| `ui-ux-pro-max` | ฐานข้อมูล UX, สี, ฟอนต์, accessibility, React/Tailwind | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) v2.15.0 `a38d04c` | MIT |
| `frontend-design` | ทิศทางภาพและรายละเอียดหน้าจอ | [anthropics/skills](https://github.com/anthropics/skills) `719bc4d` | Apache 2.0 |

สิ่งที่แก้จากต้นฉบับ: `ui-ux-pro-max` เปลี่ยน path ของสคริปต์ให้ใช้ใน repo ได้ และตัดชุดทดสอบของผู้พัฒนากับ `validate_data.py` ออก; เพิ่มไฟล์ LICENSE ใน `ui-ux-pro-max` และ `using-superpowers` (ใช้กับ Superpowers ทั้งชุด) นอกนั้นเหมือนต้นฉบับ

## วิธีเรียก

เรียกสกิลของตนก่อนเสมอ แล้วจึงใช้สกิลภายนอก

| งาน | สกิล | Claude Code | Codex |
|---|---|---|---|
| ความต้องการยังไม่ชัด | brainstorming | `/brainstorming` | `$brainstorming` |
| วางแผนงานหลายขั้น | writing-plans | `/writing-plans` | `$writing-plans` |
| ทำตามแผน | executing-plans | `/executing-plans` | `$executing-plans` |
| เขียนฟีเจอร์หรือแก้บั๊ก | test-driven-development | `/test-driven-development` | `$test-driven-development` |
| หาสาเหตุบั๊ก | systematic-debugging | `/systematic-debugging` | `$systematic-debugging` |
| ก่อนบอกว่าเสร็จ | verification-before-completion | `/verification-before-completion` | `$verification-before-completion` |
| ออกแบบหรือตรวจ UX | ui-ux-pro-max | `/ui-ux-pro-max` | `$ui-ux-pro-max` |
| ทำหน้าจอให้มีเอกลักษณ์ | frontend-design | `/frontend-design` | `$frontend-design` |

ชื่อ `superpowers:<ชื่อ>` ในไฟล์ต้นฉบับหมายถึงสกิล `<ชื่อ>` ใน repo นี้ ผู้ที่ติดตั้งเป็น plugin ไว้แล้วจะเห็นสองชุด ใช้ชุดใดก็ได้ แต่กติกาด้านล่างมีผลเหมือนกัน

## ลำดับเมื่อขัดกัน

`AGENTS.md` และ `team-rules` → สกิล `gem-*` ของผู้ใช้ → สกิลภายนอก

สกิล `gem-*` กำหนดว่าทำงานอะไรและแก้ไฟล์ใด สกิลภายนอกช่วยเรื่องวิธีทำเท่านั้น

| สกิลภายนอกอาจบอกว่า | ทีมนี้ทำอย่างไร |
|---|---|
| merge เข้า branch หลักในเครื่อง (`finishing-a-development-branch`) | เสนอเฉพาะ push แล้วเปิด PR หรือเก็บ branch ไว้ |
| เก็บเอกสารใน `docs/superpowers/` | เก็บที่ `docs/plans/<ชื่อ>/<งาน>-design.md` และ `<งาน>-plan.md` |
| ตั้งชื่อ branch เอง (`using-git-worktrees`) | ใช้ worktree ได้ แต่ใช้ชื่อ branch ตาม backlog และ sync ตาม team-rules ก่อน |
| ใช้ subagent หลายตัว | ใช้เมื่อผู้ใช้ขอ ปกติใช้ `executing-plans` ใน session เดิม |
| ตกลง requirement ระหว่าง brainstorming | ตกลงได้เฉพาะวิธีทำ เรื่อง requirement เปิดคำถามถึง PM |
| ให้ AI รีวิวโค้ด (`requesting-code-review`) | ใช้ตรวจเบื้องต้นได้ แต่ไม่แทนผู้รีวิวใน team-rules |
| สร้างหรือแก้สกิล (`writing-skills`) | เฉพาะ PM |
| สร้าง design system (`ui-ux-pro-max --persist`) | แพรทิวาสร้างชุดเดียวใน `design-system/` คนอื่นอ่านและใช้ตาม |
| เลือกสไตล์หรือฟอนต์แปลกใหม่ | ต้องอ่านง่าย, ฟอนต์รองรับภาษาไทย และผ่าน NFR-05 กับ NFR-06 |

งานเล็กที่ชัดเจนไม่ต้องเขียนเอกสารออกแบบหรือแผน

## Python สำหรับ ui-ux-pro-max

การค้นหาในฐานข้อมูลใช้ Python 3 โดยไม่ต้องลง package เพิ่ม รันจาก root ของ repo:

```sh
python .agents/skills/ui-ux-pro-max/scripts/search.py "form error message" --domain ux
```

บน Windows ถ้า `python` เปิด Microsoft Store ให้ใช้ `py -3` แทน ถ้าไม่มี Python ให้อ่าน `references/` ในโฟลเดอร์สกิล และบอกผู้ใช้ว่าไม่ได้ค้นฐานข้อมูล ห้ามใส่ข้อมูลส่วนบุคคลในคำค้น

## อัปเดตเวอร์ชัน

PM เป็นผู้อนุมัติ ทำใน PR แยก: อ่านสิ่งที่เปลี่ยน โดยเฉพาะสคริปต์ แทนที่ทั้ง `.claude/skills/` และ `.agents/skills/` แก้ path ของ `ui-ux-pro-max` แล้วรัน `node scripts/check-docs.mjs`
