// TOEIC mode data: business word families with Thai meanings, and fill-in-the-blank questions. All sentences are original.
// #n starts a topic (0 office, 1 finance, 2 marketing, 3 travel). @root|part of speech|Thai starts a family; then parts|part of speech|meaning|Thai
const TOEIC_TOPICS = ['Office & Hiring', 'Finance & Contracts', 'Marketing & Sales', 'Travel & Service'];
const TOEIC_MORPHS = {
  ory: ['S', 'related to; a list or place', '→ adj / noun'],
  cy: ['S', 'the state or quality of', '→ noun']
};
const TOEIC_WORDS = `
#0
@employ|v|จ้างงาน
employ-er|n|a person or company that gives people jobs|นายจ้าง
employ-ee|n|a person who works for a company|พนักงาน ลูกจ้าง
employ-ment|n|paid work|การจ้างงาน
employ-ed|adj|having a job|มีงานทำ
un-employ-ed|adj|without a job|ว่างงาน
un-employ-ment|n|the state of not having a job|การว่างงาน
@manage|v|จัดการ บริหาร
manage-er|n|a person who runs a team or business|ผู้จัดการ
manage-ment|n|running a team or business|การบริหาร ฝ่ายบริหาร
manage-able|adj|easy enough to deal with|จัดการได้
un-manage-able|adj|too difficult to control|จัดการไม่ได้
mis-manage|v|to run something badly|บริหารผิดพลาด
mis-manage-ment|n|bad management|การบริหารที่ผิดพลาด
manage-er-ial|adj|about a manager's work|เกี่ยวกับการบริหาร
@product|n|ผลิตภัณฑ์
product-ion|n|the process of making goods|การผลิต
product-ive|adj|getting a lot of work done|มีประสิทธิผล
product-ive-ly|adv|in a way that gets a lot done|อย่างมีประสิทธิผล
product-ive-ity|n|how much work gets done|ผลิตภาพ ประสิทธิผลการทำงาน
un-product-ive|adj|not getting much done|ไม่มีประสิทธิผล
over-product-ion|n|making more than is needed|การผลิตมากเกินไป
@apply|v|สมัคร
apply-ation|n|a written request for a job|ใบสมัคร การสมัคร
apply-ant|n|a person who asks for a job|ผู้สมัคร
apply-able|adj|that affects a person or case|ที่ใช้ได้ ที่เกี่ยวข้อง
re-apply|v|to ask for a job again|สมัครใหม่
@qualify|v|มีคุณสมบัติ
qualify-ed|adj|having the right skills for a job|มีคุณสมบัติเหมาะสม
un-qualify-ed|adj|without the right skills|ขาดคุณสมบัติ
over-qualify-ed|adj|having more skills than needed|คุณสมบัติเกินความจำเป็น
qualify-ation|n|a skill or exam you need for a job|คุณสมบัติ วุฒิ
dis-qualify|v|to stop someone from taking part|ตัดสิทธิ์
dis-qualify-ation|n|being stopped from taking part|การตัดสิทธิ์
@recruit|v|สรรหาพนักงาน
recruit-er|n|a person who finds new workers|ผู้สรรหาบุคลากร
recruit-ment|n|finding new workers|การสรรหาบุคลากร
@supervise|v|ควบคุมดูแล
supervise-or|n|a person who checks others' work|หัวหน้างาน
supervise-ion|n|watching over people's work|การควบคุมดูแล
supervise-ory|adj|about checking others' work|เกี่ยวกับการกำกับดูแล
supervise-ed|adj|with someone watching or checking|ที่มีผู้ดูแล
un-supervise-ed|adj|with nobody watching or checking|ไม่มีผู้ดูแล
@organize|v|จัดระเบียบ จัดงาน
organize-er|n|a person who plans an event|ผู้จัดงาน
organize-ed|adj|planned well and in good order|เป็นระเบียบ
organize-ation|n|a company or group|องค์กร
organize-ation-al|adj|about a company or group|เกี่ยวกับองค์กร
re-organize|v|to arrange in a new way|จัดระเบียบใหม่
re-organize-ation|n|a change in how a company is arranged|การปรับโครงสร้างองค์กร
dis-organize-ed|adj|not planned or kept in order|ไม่เป็นระเบียบ
@attend|v|เข้าร่วม
attend-ance|n|being at an event|การเข้าร่วม
attend-ee|n|a person who is at an event|ผู้เข้าร่วม
attend-ant|n|a person whose job is to help guests|พนักงานต้อนรับ ผู้ดูแล
attend-ed|adj|with people taking part|ที่มีผู้เข้าร่วม
un-attend-ed|adj|left alone with nobody watching|ที่ไม่มีคนเฝ้า
@communicate|v|สื่อสาร
communicate-ion|n|sharing information|การสื่อสาร
communicate-ive|adj|able to talk to others easily|สื่อสารเก่ง
mis-communicate|v|to give a message badly|สื่อสารผิดพลาด
mis-communicate-ion|n|a message not understood correctly|การสื่อสารที่ผิดพลาด
@evaluate|v|ประเมิน
evaluate-ion|n|judging how good something is|การประเมิน
evaluate-or|n|a person who judges quality|ผู้ประเมิน
re-evaluate|v|to judge something again|ประเมินใหม่
re-evaluate-ion|n|the act of judging again|การประเมินใหม่
@perform|v|ปฏิบัติงาน
perform-ance|n|how well someone does a job|ผลการปฏิบัติงาน
perform-er|n|a person who does a job or a show|ผู้ปฏิบัติงาน ผู้แสดง
out-perform|v|to do better than others|ทำได้ดีกว่า
under-perform|v|to do worse than expected|ทำได้ต่ำกว่าคาด
@train|v|ฝึกอบรม
train-er|n|a person who teaches job skills|ผู้ฝึกสอน
train-ee|n|a person who is learning a job|ผู้เข้ารับการฝึก
train-ing|n|learning the skills for a job|การฝึกอบรม
re-train|v|to teach new job skills|ฝึกอบรมใหม่
train-ed|adj|having learned the skills for a job|ที่ผ่านการฝึกอบรม
un-train-ed|adj|without job training|ไม่ได้รับการฝึก
@author|n|ผู้มีอำนาจ ผู้เขียน
author-ity|n|the power to give orders|อำนาจ เจ้าหน้าที่
author-ize|v|to give official permission|อนุญาต มอบอำนาจ
author-ize-ed|adj|having official permission|ที่ได้รับอนุญาต
author-ize-ation|n|official permission|การอนุญาต
un-author-ize-ed|adj|without official permission|ที่ไม่ได้รับอนุญาต
@direct|v|กำกับ ชี้ทาง
direct-or|n|a person who leads a department|ผู้อำนวยการ
direct-ion|n|the way to go; guidance|ทิศทาง คำแนะนำ
direct-ly|adv|with nothing in between|โดยตรง
direct-ory|n|a list of names and numbers|สมุดรายชื่อ
in-direct|adj|not in a straight way|ทางอ้อม
in-direct-ly|adv|not in a straight way|โดยทางอ้อม
re-direct|v|to send to a different place|ส่งต่อไปที่อื่น
@operate|v|ดำเนินงาน
operate-ion|n|the work of running something|การดำเนินงาน
operate-ion-al|adj|working and ready to use|พร้อมใช้งาน เกี่ยวกับการดำเนินงาน
operate-or|n|a person who runs a machine|ผู้ควบคุมเครื่อง
co-operate|v|to work together|ร่วมมือ
co-operate-ion|n|working together|ความร่วมมือ
co-operate-ive|adj|willing to work together|ให้ความร่วมมือ
@profession|n|วิชาชีพ
profession-al|adj|showing skill and good behavior at work|เป็นมืออาชีพ
profession-al-ly|adv|in a skilled way|อย่างมืออาชีพ
profession-al-ism|n|skill and good behavior at work|ความเป็นมืออาชีพ
un-profession-al|adj|not acceptable at work|ไม่เป็นมืออาชีพ
@responsible|adj|รับผิดชอบ
responsible-ity|n|a duty you must do|ความรับผิดชอบ
responsible-ly|adv|in a careful, sensible way|อย่างมีความรับผิดชอบ
ir-responsible|adj|not careful about duties|ไม่รับผิดชอบ
ir-responsible-ity|n|not caring about duties|ความไม่รับผิดชอบ
@efficient|adj|มีประสิทธิภาพ
efficient-ly|adv|without wasting time or money|อย่างมีประสิทธิภาพ
efficient-cy|n|working well without waste|ประสิทธิภาพ
in-efficient|adj|wasting time or money|ไม่มีประสิทธิภาพ
in-efficient-ly|adv|in a way that wastes time|อย่างไม่มีประสิทธิภาพ
in-efficient-cy|n|wasting time or money|ความไร้ประสิทธิภาพ
@complete|v|ทำให้เสร็จ
complete-ion|n|finishing something|การทำเสร็จ
complete-ly|adv|in every way; fully|อย่างสมบูรณ์
in-complete|adj|not finished; missing parts|ไม่สมบูรณ์
in-complete-ly|adv|not fully|อย่างไม่สมบูรณ์
@assist|v|ช่วยเหลือ
assist-ant|n|a person who helps someone at work|ผู้ช่วย
assist-ance|n|help|ความช่วยเหลือ
assist-ed|adj|given help|ที่ได้รับความช่วยเหลือ
un-assist-ed|adj|without help|โดยไม่มีคนช่วย
#1
@pay|v|จ่าย
pay-ment|n|money you give for something|การชำระเงิน
pay-able|adj|that must be paid|ที่ต้องชำระ
pay-ee|n|a person who receives money|ผู้รับเงิน
pre-pay|v|to pay before you get something|จ่ายล่วงหน้า
pre-pay-ment|n|money paid in advance|การชำระล่วงหน้า
re-pay|v|to give back borrowed money|ชำระคืน
re-pay-ment|n|money given back|การชำระคืน
over-pay|v|to pay too much|จ่ายเกิน
over-pay-ment|n|money paid that was too much|การจ่ายเงินเกิน
under-pay|v|to pay too little|จ่ายน้อยเกินไป
@invest|v|ลงทุน
invest-or|n|a person who puts money into a business|นักลงทุน
invest-ment|n|money put into a business|การลงทุน
re-invest|v|to put profits back into a business|ลงทุนซ้ำ
re-invest-ment|n|putting profits back in|การลงทุนซ้ำ
@finance|n|การเงิน
finance-al|adj|about money|ด้านการเงิน
finance-al-ly|adv|in a way that is about money|ในด้านการเงิน
non-finance-al|adj|not about money|ที่ไม่ใช่ด้านการเงิน
re-finance|v|to replace a loan with a new one|รีไฟแนนซ์
@account|n|บัญชี
account-ant|n|a person who keeps money records|นักบัญชี
account-able|adj|having to explain your actions|ที่ต้องรับผิดชอบ
account-able-ity|n|being responsible for your actions|ความรับผิดชอบที่ตรวจสอบได้
@tax|n|ภาษี
tax-able|adj|that you must pay tax on|ที่ต้องเสียภาษี
tax-ation|n|the system of collecting tax|การเก็บภาษี
non-tax-able|adj|that you pay no tax on|ที่ไม่ต้องเสียภาษี
pre-tax|adj|before tax is taken away|ก่อนหักภาษี
@audit|n|การตรวจสอบบัญชี
audit-or|n|a person who checks company accounts|ผู้สอบบัญชี
audit-ed|adj|officially checked|ที่ผ่านการตรวจสอบบัญชี
un-audit-ed|adj|not officially checked|ที่ยังไม่ได้ตรวจสอบบัญชี
re-audit|v|to check the accounts again|ตรวจสอบบัญชีอีกครั้ง
@approve|v|อนุมัติ
approve-al|n|official permission|การอนุมัติ
approve-ed|adj|officially accepted|ที่อนุมัติแล้ว
dis-approve|v|to think something is wrong|ไม่เห็นด้วย
dis-approve-al|n|thinking something is wrong|ความไม่เห็นด้วย
pre-approve|v|to accept in advance|อนุมัติล่วงหน้า
pre-approve-ed|adj|accepted in advance|ที่อนุมัติล่วงหน้า
@agree|v|ตกลง เห็นด้วย
agree-ment|n|a decision or contract between people|ข้อตกลง สัญญา
agree-able|adj|pleasant; ready to say yes|น่าพอใจ ยินดีตกลง
dis-agree|v|to have a different opinion|ไม่เห็นด้วย
dis-agree-ment|n|a difference of opinion|ความขัดแย้งทางความคิด
@negotiate|v|เจรจาต่อรอง
negotiate-ion|n|talks to reach a deal|การเจรจาต่อรอง
negotiate-or|n|a person who talks to reach a deal|ผู้เจรจา
negotiate-able|adj|that can be changed by talking|ที่ต่อรองได้
non-negotiate-able|adj|that cannot be changed|ที่ต่อรองไม่ได้
re-negotiate|v|to discuss a deal again|เจรจาใหม่
re-negotiate-ion|n|new talks about a deal|การเจรจาใหม่
@value|n|มูลค่า คุณค่า
value-able|adj|worth a lot|มีค่า
in-value-able|adj|extremely useful|มีค่ามาก ประเมินค่าไม่ได้
value-ation|n|deciding how much something is worth|การประเมินมูลค่า
under-value|v|to think something is worth too little|ประเมินค่าต่ำไป
over-value|v|to think something is worth too much|ประเมินค่าสูงไป
@profit|n|กำไร
profit-able|adj|making money|ที่ทำกำไร
profit-able-ly|adv|in a way that makes money|อย่างมีกำไร
profit-able-ity|n|how much money a business makes|ความสามารถในการทำกำไร
un-profit-able|adj|not making money|ไม่ทำกำไร
non-profit|adj|not trying to make money|ที่ไม่แสวงหากำไร
@estimate|v|ประมาณการ
estimate-ion|n|a judgment about size or cost|การประมาณการ
estimate-ed|adj|calculated roughly|โดยประมาณ
over-estimate|v|to guess too high|ประเมินสูงเกินไป
under-estimate|v|to guess too low|ประเมินต่ำเกินไป
@expense|n|ค่าใช้จ่าย
expense-ive|adj|costing a lot|แพง
expense-ive-ly|adv|in a way that costs a lot|อย่างแพง
in-expense-ive|adj|not costing much|ราคาไม่แพง
in-expense-ive-ly|adv|at a low price|ในราคาไม่แพง
@deduct|v|หัก
deduct-ion|n|an amount taken away|การหัก ค่าลดหย่อน
deduct-ible|adj|that can be taken off your tax|ที่หักลดหย่อนได้
non-deduct-ible|adj|that cannot be taken off your tax|ที่หักลดหย่อนไม่ได้
@legal|adj|ถูกกฎหมาย
legal-ly|adv|according to the law|ตามกฎหมาย
legal-ity|n|being allowed by law|ความชอบด้วยกฎหมาย
legal-ize|v|to make something allowed by law|ทำให้ถูกกฎหมาย
il-legal|adj|not allowed by law|ผิดกฎหมาย
il-legal-ly|adv|in a way the law does not allow|อย่างผิดกฎหมาย
@valid|adj|มีผลใช้ได้
valid-ity|n|being officially acceptable|ความมีผลใช้ได้
valid-ate2|v|to make or prove something official|ตรวจรับรอง ทำให้มีผล
valid-ate2-ion|n|proving something is correct|การตรวจรับรอง
in-valid|adj|not officially acceptable|ใช้ไม่ได้ เป็นโมฆะ
in-valid-ate2|v|to make something not official|ทำให้เป็นโมฆะ
@comply|v|ปฏิบัติตาม
comply-ance|n|following the rules|การปฏิบัติตามกฎ
comply-ant|adj|following the rules|ที่ปฏิบัติตามกฎ
non-comply-ance|n|not following the rules|การไม่ปฏิบัติตามกฎ
non-comply-ant|adj|not following the rules|ที่ไม่ปฏิบัติตามกฎ
@renew|v|ต่ออายุ
renew-al|n|making a contract last longer|การต่ออายุ
renew-able|adj|that can be made to last longer|ที่ต่ออายุได้
non-renew-able|adj|that cannot be made to last longer|ที่ต่ออายุไม่ได้
renew-ed|adj|started again|ที่ต่ออายุแล้ว ที่เริ่มใหม่
@confident|adj|มั่นใจ
confident-ly|adv|in a sure way|อย่างมั่นใจ
over-confident|adj|too sure of yourself|มั่นใจเกินไป
confident-ial|adj|that must be kept secret|เป็นความลับ
confident-ial-ly|adv|in secret|อย่างเป็นความลับ
confident-ial-ity|n|keeping information secret|การรักษาความลับ
@contract|n|สัญญา
contract-or|n|a company hired to do a job|ผู้รับเหมา
sub-contract|v|to pay another company to do part of a job|จ้างเหมาช่วง
sub-contract-or|n|a company hired by a contractor|ผู้รับเหมาช่วง
@reimburse|v|เบิกจ่ายคืน
reimburse-ment|n|money paid back to you|การเบิกจ่ายคืน
reimburse-able|adj|that you can get paid back for|ที่เบิกคืนได้
#2
@market|n|ตลาด
market-ing|n|the work of selling and advertising|การตลาด
market-er|n|a person who sells or advertises|นักการตลาด
market-able|adj|easy to sell|ที่ขายได้ง่าย
market-able-ity|n|how easy something is to sell|ความสามารถในการขาย
un-market-able|adj|very hard to sell|ที่ขายไม่ออก
super-market|n|a large shop for food|ซูเปอร์มาร์เก็ต
@advertise|v|โฆษณา
advertise-ment|n|a notice that helps sell something|โฆษณา
advertise-er|n|a company that pays for ads|ผู้ลงโฆษณา
advertise-ing|n|the business of making ads|การโฆษณา
advertise-ed|adj|shown in ads|ที่ลงโฆษณา
un-advertise-ed|adj|not shown in ads|ที่ไม่ได้ลงโฆษณา
@compete|v|แข่งขัน
compete-or|n|a rival company|คู่แข่ง
compete-ion|n|companies trying to beat each other|การแข่งขัน
compete-ive|adj|as good as or better than others|ที่แข่งขันได้
compete-ive-ly|adv|in a way that beats rivals|อย่างแข่งขันได้
un-compete-ive|adj|worse than other companies|ที่แข่งขันไม่ได้
@consume|v|บริโภค
consume-er|n|a person who buys goods|ผู้บริโภค
consume-ion|n|the amount people use|การบริโภค ปริมาณการใช้
consume-able|adj|made to be used up|ที่ใช้แล้วหมดไป
over-consume-ion|n|using too much|การบริโภคมากเกินไป
@custom|n|ธรรมเนียม
custom-er|n|a person who buys from a shop|ลูกค้า
custom-ize|v|to change something for one person|ปรับแต่งตามต้องการ
custom-ize-ed|adj|changed for one person|ที่ปรับแต่งเฉพาะ
custom-ize-ation|n|changing something for a buyer|การปรับแต่งเฉพาะ
custom-ary|adj|usual|ตามธรรมเนียม
@attract|v|ดึงดูด
attract-ion|n|something people want to see|สิ่งดึงดูดใจ
attract-ive|adj|nice to look at; interesting|น่าดึงดูด
attract-ive-ly|adv|in a way that looks nice|อย่างน่าดึงดูด
attract-ive-ness|n|the quality of being attractive|ความน่าดึงดูด
un-attract-ive|adj|not nice or interesting|ไม่น่าดึงดูด
@brand|n|ตราสินค้า
brand-ed|adj|sold with a company's name|ที่มีตราสินค้า
un-brand-ed|adj|sold without a company name|ที่ไม่มีตราสินค้า
re-brand|v|to give a new name or image|ปรับภาพลักษณ์แบรนด์
co-brand|v|to sell under two company names|ทำแบรนด์ร่วมกัน
co-brand-ed|adj|sold under two company names|ที่ทำแบรนด์ร่วมกัน
@distribute|v|แจกจ่าย จัดจำหน่าย
distribute-ion|n|sending goods to shops|การจัดจำหน่าย
distribute-or|n|a company that sends goods to shops|ผู้จัดจำหน่าย
re-distribute|v|to share out in a new way|แจกจ่ายใหม่
re-distribute-ion|n|sharing out in a new way|การแจกจ่ายใหม่
@innovate|v|สร้างสิ่งใหม่
innovate-ion|n|a new idea or product|นวัตกรรม
innovate-ive|adj|using new ideas|ที่ใช้ความคิดใหม่
innovate-or|n|a person who has new ideas|ผู้สร้างนวัตกรรม
@effect|n|ผลกระทบ
effect-ive|adj|working well|มีประสิทธิผล ได้ผล
effect-ive-ly|adv|in a way that works well|อย่างได้ผล
effect-ive-ness|n|how well something works|ความได้ผล
in-effect-ive|adj|not working well|ไม่ได้ผล
in-effect-ive-ly|adv|in a way that does not work|อย่างไม่ได้ผล
@popular|adj|เป็นที่นิยม
popular-ity|n|being liked by many people|ความนิยม
popular-ize|v|to make many people like something|ทำให้เป็นที่นิยม
popular-ly|adv|by many people|อย่างแพร่หลาย
un-popular|adj|not liked by many people|ไม่เป็นที่นิยม
un-popular-ity|n|not being liked by many people|ความไม่เป็นที่นิยม
@create|v|สร้างสรรค์
create-ion|n|making something new|การสร้างสรรค์
create-ive|adj|full of new ideas|มีความคิดสร้างสรรค์
create-ive-ity|n|the ability to have new ideas|ความคิดสร้างสรรค์
create-or|n|a person who makes something new|ผู้สร้าง
re-create|v|to make something again|สร้างขึ้นใหม่
un-create-ive|adj|without new ideas|ไม่มีความคิดสร้างสรรค์
@success|n|ความสำเร็จ
success-ful|adj|getting the result you want|ที่ประสบความสำเร็จ
success-ful-ly|adv|with the result you want|อย่างประสบความสำเร็จ
un-success-ful|adj|not getting the result you want|ที่ไม่สำเร็จ
un-success-ful-ly|adv|without the result you want|อย่างไม่สำเร็จ
@promote|v|ส่งเสริม เลื่อนตำแหน่ง
promote-ion|n|a sales campaign; a better job|การส่งเสริมการขาย การเลื่อนตำแหน่ง
promote-ion-al|adj|made to help sell something|เพื่อส่งเสริมการขาย
promote-er|n|a person who helps sell an event|ผู้จัดหรือผู้ส่งเสริม
@demonstrate|v|สาธิต
demonstrate-ion|n|showing how something works|การสาธิต
demonstrate-or|n|a person who shows a product|ผู้สาธิต
@sell|v|ขาย
sell-er|n|a person or shop that sells|ผู้ขาย
re-sell|v|to sell something you bought|ขายต่อ
re-sell-er|n|a shop that sells things it bought|ผู้ขายต่อ
over-sell|v|to sell more than there is|ขายเกินจำนวน
out-sell|v|to sell more than a rival|ขายได้มากกว่า
under-sell|v|to sell at a lower price than rivals|ขายตัดราคา
@recommend|v|แนะนำ
recommend-ed|adj|said to be good|ที่แนะนำ
recommend-ation|n|advice about what is good|คำแนะนำ
#3
@reserve|v|จอง สำรอง
reserve-ed|adj|kept for one person|ที่จองไว้
reserve-ation|n|a booked room, table or seat|การจอง
un-reserve-ed|adj|not booked for anyone|ที่ไม่ได้จอง
@accommodate|v|รองรับ ให้ที่พัก
accommodate-ion|n|a place to stay|ที่พัก
accommodate-ing|adj|helpful and easy to deal with|เอื้อเฟื้อ ช่วยเหลือดี
@arrive|v|มาถึง
arrive-al|n|getting to a place|การมาถึง
@depart|v|ออกเดินทาง
depart-ure|n|leaving a place|การออกเดินทาง
@confirm|v|ยืนยัน
confirm-ed|adj|said to be certain|ที่ยืนยันแล้ว
confirm-ation|n|a message that says it is certain|การยืนยัน
re-confirm|v|to check again that it is certain|ยืนยันอีกครั้ง
un-confirm-ed|adj|not yet certain|ที่ยังไม่ยืนยัน
@cancel|v|ยกเลิก
cancel-ation|n|stopping a plan or booking|การยกเลิก
@port|n|ท่าเรือ
trans-port|v|to move people or goods|ขนส่ง
trans-port-ation|n|moving people or goods|การขนส่ง
@refund|n|เงินคืน
refund-able|adj|that you can get your money back for|ที่ขอเงินคืนได้
non-refund-able|adj|that you cannot get money back for|ที่ขอเงินคืนไม่ได้
refund-ed|adj|given back as money|ที่คืนเงินแล้ว
@book|v|จอง
book-ing|n|a room or seat kept for you|การจอง
pre-book|v|to book in advance|จองล่วงหน้า
re-book|v|to change to a new booking|จองใหม่
over-book|v|to sell more seats than there are|รับจองเกินจำนวน
over-book-ed|adj|with more bookings than seats|ที่ถูกจองเกิน
@comfort|n|ความสบาย
comfort-able|adj|pleasant to use or be in|สะดวกสบาย
comfort-able-ly|adv|in a pleasant way|อย่างสบาย
un-comfort-able|adj|not pleasant to use or be in|ไม่สบาย อึดอัด
un-comfort-able-ly|adv|in an unpleasant way|อย่างอึดอัด
dis-comfort|n|slight pain or an unpleasant feeling|ความไม่สบาย
@convenient|adj|สะดวก
convenient-ly|adv|in an easy, useful way|อย่างสะดวก
in-convenient|adj|causing small problems|ไม่สะดวก
in-convenient-ly|adv|in a way that causes problems|อย่างไม่สะดวก
@rely|v|พึ่งพา
rely-able|adj|that you can trust|เชื่อถือได้
rely-able-ly|adv|in a way you can trust|อย่างเชื่อถือได้
rely-able-ity|n|how much you can trust something|ความน่าเชื่อถือ
rely-ance|n|needing someone or something|การพึ่งพา
un-rely-able|adj|that you cannot trust|เชื่อถือไม่ได้
@deliver|v|จัดส่ง
deliver-y|n|bringing goods to a place|การจัดส่ง
deliver-able|adj|that can be sent or provided|ที่ส่งมอบได้
re-deliver|v|to bring goods again|จัดส่งอีกครั้ง
deliver-ed|adj|brought to a place|ที่จัดส่งแล้ว
un-deliver-ed|adj|not yet brought to a place|ที่ยังไม่ได้ส่ง
@available|adj|ว่าง หาได้
available-ity|n|being free or ready to use|ความพร้อม การมีอยู่
un-available|adj|not free or ready to use|ไม่ว่าง หาไม่ได้
un-available-ity|n|not being free or ready|การไม่ว่าง การไม่มี
@pack|v|บรรจุ จัดกระเป๋า
pack-ed|adj|full of people; put in a bag|แน่น ที่บรรจุแล้ว
pack-age|n|a box that is sent|พัสดุ แพ็กเกจ
re-pack|v|to put things in a bag again|จัดกระเป๋าใหม่
un-pack|v|to take things out of a bag|นำของออกจากกระเป๋า
un-pack-ed|adj|taken out of the bag|ที่นำออกแล้ว
@accept|v|ยอมรับ
accept-able|adj|good enough|ที่ยอมรับได้
accept-able-ly|adv|in a way that is good enough|อย่างที่ยอมรับได้
accept-ance|n|saying yes to an offer|การยอมรับ
un-accept-able|adj|not good enough|ที่ยอมรับไม่ได้
un-accept-able-ly|adv|in a way that is not good enough|อย่างที่ยอมรับไม่ได้
@access|n|การเข้าถึง
access-ible|adj|easy to reach or use|เข้าถึงได้
access-ible-ity|n|how easy something is to reach|การเข้าถึงได้
in-access-ible|adj|hard or impossible to reach|เข้าถึงไม่ได้
@inspect|v|ตรวจสอบ
inspect-ion|n|an official check|การตรวจสอบ
inspect-or|n|a person who checks officially|ผู้ตรวจสอบ
re-inspect|v|to check again|ตรวจสอบอีกครั้ง
re-inspect-ion|n|a second official check|การตรวจสอบซ้ำ
@connect|v|เชื่อมต่อ
connect-ion|n|a link; a second flight|การเชื่อมต่อ เที่ยวบินต่อ
connect-or|n|a part that joins two things|ตัวเชื่อมต่อ
connect-ed|adj|joined to something|ที่เชื่อมต่อแล้ว
dis-connect|v|to end a link|ตัดการเชื่อมต่อ
dis-connect-ed|adj|no longer joined|ที่ถูกตัดการเชื่อมต่อ
re-connect|v|to join again|เชื่อมต่อใหม่
@satisfy|v|ทำให้พอใจ
satisfy-ed|adj|pleased with something|พึงพอใจ
satisfy-ion|n|the feeling of being pleased|ความพึงพอใจ
satisfy-ory|adj|good enough|น่าพอใจ
un-satisfy-ory|adj|not good enough|ไม่น่าพอใจ
dis-satisfy-ed|adj|not pleased with something|ไม่พอใจ
dis-satisfy-ion|n|the feeling of not being pleased|ความไม่พอใจ
@frequent|adj|บ่อย
frequent-ly|adv|often|บ่อยครั้ง
frequent-cy|n|how often something happens|ความถี่
in-frequent|adj|not happening often|ไม่บ่อย
in-frequent-ly|adv|not often|อย่างไม่บ่อย
@vacant|adj|ว่าง
vacant-cy|n|a free room or job|ห้องว่าง ตำแหน่งว่าง
@place|v|วาง จัดวาง
re-place|v|to use a new one instead|แทนที่
re-place-ment|n|a new one used instead|ของหรือคนที่มาแทน
re-place-able|adj|that can be changed for a new one|ที่เปลี่ยนแทนได้
mis-place|v|to lose something for a short time|วางผิดที่ หาไม่เจอ
place-ment|n|putting something in a position|การจัดวาง การจัดหางาน
`;
// topic|sentence with ____|answer|other choices|Thai translation|why (Thai)
const TOEIC_QUIZ = `
0|All ____ must wear an ID card in the office building.|employees|employment,employ,employed|พนักงานทุกคนต้องติดบัตรประจำตัวในอาคารสำนักงาน|หลัง All ต้องเป็นคำนามพหูพจน์ที่หมายถึงคน และเป็นประธานของ must wear
0|Ms. Tan was promoted to marketing ____ last month.|manager|manage,manageable,managing|คุณแทนได้เลื่อนตำแหน่งเป็นผู้จัดการฝ่ายการตลาดเมื่อเดือนที่แล้ว|หลัง promoted to ต้องเป็นชื่อตำแหน่ง จึงใช้คำนาม -er
0|Flexible working hours have made the team more ____.|productive|production,productively,productivity|เวลาทำงานที่ยืดหยุ่นทำให้ทีมทำงานได้ผลมากขึ้น|โครงสร้าง make + กรรม + adjective และ more นำหน้าคำคุณศัพท์
0|Please send your ____ to the human resources office by Friday.|application|applicable,apply,applied|กรุณาส่งใบสมัครไปที่ฝ่ายทรัพยากรบุคคลภายในวันศุกร์|หลัง your ต้องเป็นคำนาม
0|Each ____ will have a short interview with the director.|applicant|applying,applicable,apply|ผู้สมัครแต่ละคนจะได้สัมภาษณ์สั้นๆ กับผู้อำนวยการ|หลัง Each ต้องเป็นคำนามเอกพจน์ และผู้ที่ถูกสัมภาษณ์คือคน จึงใช้ -ant
0|Mr. Sato is highly ____ for the position of sales manager.|qualified|qualify,qualification,qualifying|คุณซาโตะมีคุณสมบัติเหมาะสมอย่างยิ่งสำหรับตำแหน่งผู้จัดการฝ่ายขาย|highly เป็น adverb ขยายคำคุณศัพท์ จึงใช้ qualified
0|New staff must work under the ____ of an experienced engineer.|supervision|supervise,supervised,supervisory|พนักงานใหม่ต้องทำงานภายใต้การดูแลของวิศวกรที่มีประสบการณ์|the ____ of ต้องเป็นคำนาม
0|The company will ____ its sales department next year.|reorganize|reorganization,organizer,organizational|บริษัทจะปรับโครงสร้างฝ่ายขายในปีหน้า|หลัง will ต้องเป็นกริยารูปพื้นฐาน re- แปลว่า อีกครั้ง
0|More than 200 ____ registered for the leadership workshop.|attendees|attendance,attend,attending|มีผู้เข้าร่วมกว่า 200 คนลงทะเบียนเวิร์กช็อปภาวะผู้นำ|หลังตัวเลขต้องเป็นคำนามพหูพจน์ที่หมายถึงคน
0|Good ____ between departments helps prevent mistakes.|communication|communicate,communicative,communicated|การสื่อสารที่ดีระหว่างแผนกช่วยป้องกันความผิดพลาด|หลังคำคุณศัพท์ Good ต้องเป็นคำนาม
0|The manager writes a performance ____ for each worker every June.|evaluation|evaluate,evaluated,evaluates|ผู้จัดการเขียนใบประเมินผลงานของพนักงานแต่ละคนทุกเดือนมิถุนายน|a performance ____ เป็นคำนามประสม จึงต้องเป็นคำนาม
0|Only ____ staff may enter the computer room.|authorized|authorize,authority,authorization|เฉพาะพนักงานที่ได้รับอนุญาตเท่านั้นที่เข้าห้องคอมพิวเตอร์ได้|หน้าคำนาม staff ต้องเป็นคำคุณศัพท์
0|Please report any safety problem ____ to your team leader.|directly|direct,direction,director|กรุณารายงานปัญหาความปลอดภัยต่อหัวหน้าทีมโดยตรง|ขยายกริยา report จึงต้องเป็น adverb ลงท้าย -ly
0|The new factory will be fully ____ by the end of March.|operational|operate,operation,operator|โรงงานใหม่จะพร้อมดำเนินงานเต็มที่ภายในสิ้นเดือนมีนาคม|หลัง be fully ต้องเป็นคำคุณศัพท์
0|The new software helps the staff work more ____.|efficiently|efficient,efficiency,inefficient|ซอฟต์แวร์ใหม่ช่วยให้พนักงานทำงานได้อย่างมีประสิทธิภาพมากขึ้น|ขยายกริยา work จึงต้องเป็น adverb
0|Your form is ____, so please add your phone number.|incomplete|completion,completely,complete|แบบฟอร์มของคุณยังไม่ครบ กรุณาเพิ่มเบอร์โทรศัพท์|ต้องเพิ่มข้อมูล แปลว่ายังไม่ครบ ใช้ in- ที่แปลว่า ไม่
1|A late fee is added if ____ is not received by the 5th.|payment|payable,pay,paid|จะมีค่าปรับหากไม่ได้รับชำระเงินภายในวันที่ 5|ต้องเป็นคำนาม เพราะเป็นประธานของ is not received
1|The loan ____ will take five years.|repayment|repay,repaid,repayable|การชำระคืนเงินกู้จะใช้เวลาห้าปี|The loan ____ เป็นคำนามประสมที่เป็นประธาน จึงต้องเป็นคำนาม
1|Several foreign ____ have shown interest in the project.|investors|invest,invested,investing|นักลงทุนต่างชาติหลายรายสนใจโครงการนี้|หลัง Several foreign ต้องเป็นคำนามพหูพจน์ที่หมายถึงคน
1|The company published its annual ____ report yesterday.|financial|financially,finances,refinance|บริษัทเผยแพร่รายงานการเงินประจำปีเมื่อวานนี้|หน้าคำนาม report ต้องเป็นคำคุณศัพท์
1|Our ____ checks every invoice before it is paid.|accountant|accountable,accounted,accountability|นักบัญชีของเราตรวจใบแจ้งหนี้ทุกใบก่อนจ่ายเงิน|หลัง Our ต้องเป็นคำนาม และผู้ที่ตรวจคือคน จึงใช้ -ant
1|Travel costs over $500 need the ____ of a manager.|approval|approve,approved,approving|ค่าเดินทางที่เกิน 500 ดอลลาร์ต้องได้รับการอนุมัติจากผู้จัดการ|the ____ of ต้องเป็นคำนาม
1|Both companies signed the ____ on Monday morning.|agreement|agree,agreeable,agreed|ทั้งสองบริษัทลงนามในข้อตกลงเมื่อเช้าวันจันทร์|หลัง the ต้องเป็นคำนาม ซึ่งเป็นกรรมของ signed
1|The price is ____, so feel free to make an offer.|negotiable|nonnegotiable,negotiation,negotiate|ราคาต่อรองได้ เสนอราคามาได้เลย|หลัง is ใช้คำคุณศัพท์ และ make an offer บอกว่ายังต่อรองได้
1|The training was ____; it helped us save thousands of dollars.|invaluable|value,undervalue,valuation|การอบรมมีค่ามาก ช่วยให้เราประหยัดได้หลายพันดอลลาร์|invaluable แปลว่ามีค่ามาก ไม่ได้แปลว่าไม่มีค่า
1|The store closed because it was no longer ____.|profitable|profitably,profit,profitability|ร้านปิดตัวเพราะไม่ทำกำไรอีกต่อไป|หลัง was ต้องเป็นคำคุณศัพท์
1|The ____ cost of the repairs is about $3,000.|estimated|estimate,estimation,estimates|ค่าซ่อมโดยประมาณอยู่ที่ราว 3,000 ดอลลาร์|หน้าคำนาม cost ต้องเป็นคำคุณศัพท์
1|We chose this printer because it is reliable and ____.|inexpensive|expense,expensively,inexpensively|เราเลือกเครื่องพิมพ์นี้เพราะเชื่อถือได้และราคาไม่แพง|and เชื่อมคำชนิดเดียวกัน reliable เป็นคำคุณศัพท์
1|Your password is ____, so please enter the correct one.|invalid|validity,validate,valid|รหัสผ่านของคุณใช้ไม่ได้ กรุณากรอกรหัสที่ถูกต้อง|ต้องกรอกใหม่ แปลว่าใช้ไม่ได้ ใช้ in- ที่แปลว่า ไม่
1|All products must be in ____ with safety rules.|compliance|comply,compliant,complied|สินค้าทุกชิ้นต้องเป็นไปตามกฎความปลอดภัย|สำนวน in compliance with แปลว่า เป็นไปตาม
1|The ____ of the contract will be discussed next week.|renewal|renew,renewed,renewable|การต่อสัญญาจะมีการหารือในสัปดาห์หน้า|The ____ of ต้องเป็นคำนาม
1|Customer information is strictly ____ and must not be shared.|confidential|confidentially,confidentiality,confidently|ข้อมูลลูกค้าเป็นความลับอย่างเคร่งครัดและห้ามเปิดเผย|strictly เป็น adverb ขยายคำคุณศัพท์
1|Keep your receipts to get ____ for travel expenses.|reimbursement|reimburse,reimbursable,reimburses|เก็บใบเสร็จไว้เพื่อเบิกค่าเดินทางคืน|get ในที่นี้แปลว่า ได้รับ ต้องตามด้วยคำนาม
2|We placed an ____ in the local newspaper.|advertisement|advertise,advertised,advertises|เราลงโฆษณาในหนังสือพิมพ์ท้องถิ่น|หลัง an ต้องเป็นคำนาม และสิ่งที่ลงในหนังสือพิมพ์คือโฆษณา
2|Our main ____ has just lowered its prices.|competitor|compete,competitive,competitively|คู่แข่งหลักของเราเพิ่งลดราคา|หลัง Our main ต้องเป็นคำนาม และเป็นประธานเอกพจน์ของ has
2|The hotel offers ____ prices during the low season.|competitive|competitively,compete,competitor|โรงแรมเสนอราคาที่แข่งขันได้ในช่วงโลว์ซีซั่น|หน้าคำนาม prices ต้องเป็นคำคุณศัพท์
2|____ are now buying more products online than in stores.|Consumers|Consumption,Consume,Consumed|ปัจจุบันผู้บริโภคซื้อสินค้าออนไลน์มากกว่าในร้าน|ประธานของ are buying ต้องเป็นคนพหูพจน์
2|You can ____ the product with your company logo.|customize|customer,customized,customary|คุณปรับแต่งสินค้าด้วยโลโก้บริษัทของคุณได้|หลัง can ต้องเป็นกริยารูปพื้นฐาน ลงท้าย -ize
2|The new packaging makes the product more ____ to young buyers.|attractive|attract,attraction,attractively|บรรจุภัณฑ์ใหม่ทำให้สินค้าน่าดึงดูดขึ้นสำหรับผู้ซื้อวัยรุ่น|make + กรรม + adjective และ more นำหน้าคำคุณศัพท์
2|The company decided to ____ after its image was damaged.|rebrand|branded,unbranded,rebranded|บริษัทตัดสินใจปรับภาพลักษณ์แบรนด์หลังภาพลักษณ์เสียหาย|หลัง decided to ต้องเป็นกริยารูปพื้นฐาน
2|The ____ sends our goods to shops across the country.|distributor|distribute,distributed,distributing|ผู้จัดจำหน่ายส่งสินค้าของเราไปยังร้านค้าทั่วประเทศ|หลัง The ต้องเป็นคำนาม และเป็นประธานของ sends
2|The company is famous for its ____ designs.|innovative|innovate,innovation,innovatively|บริษัทมีชื่อเสียงจากงานออกแบบที่ล้ำสมัย|หน้าคำนาม designs ต้องเป็นคำคุณศัพท์
2|Social media is an ____ way to reach new customers.|effective|effect,effectively,effectiveness|โซเชียลมีเดียเป็นวิธีที่ได้ผลในการเข้าถึงลูกค้าใหม่|an ____ way ต้องเป็นคำคุณศัพท์ขยาย way
2|The ____ of the new phone surprised even its designers.|popularity|popular,popularly,popularize|ความนิยมของโทรศัพท์รุ่นใหม่ทำให้แม้แต่ผู้ออกแบบยังแปลกใจ|The ____ of ต้องเป็นคำนาม
2|The sales team ____ launched three products this year.|successfully|success,successful,unsuccessful|ทีมขายเปิดตัวสินค้าสามรายการได้สำเร็จในปีนี้|อยู่ระหว่างประธานกับกริยา launched ต้องเป็น adverb
2|The store is giving away ____ gifts this weekend.|promotional|promote,promotes,promoter|ร้านแจกของขวัญส่งเสริมการขายสุดสัปดาห์นี้|หน้าคำนาม gifts ต้องเป็นคำคุณศัพท์
2|The salesperson gave a ____ of the new coffee machine.|demonstration|demonstrate,demonstrated,demonstrates|พนักงานขายสาธิตเครื่องชงกาแฟรุ่นใหม่|gave a ____ of ต้องเป็นคำนาม
2|On the ____ of a friend, she bought the smaller model.|recommendation|recommend,recommended,recommends|เธอซื้อรุ่นเล็กกว่าตามคำแนะนำของเพื่อน|On the ____ of ต้องเป็นคำนาม
2|The design team is known for its ____.|creativity|creative,create,creatively|ทีมออกแบบเป็นที่รู้จักในเรื่องความคิดสร้างสรรค์|หลัง its ที่จบประโยค ต้องเป็นคำนาม
3|I would like to make a ____ for two nights.|reservation|reserve,reserved,reserves|ฉันต้องการจองห้องพักสองคืน|make a ____ ต้องเป็นคำนาม
3|The tour price includes flights and hotel ____.|accommodation|accommodate,accommodated,accommodates|ราคาทัวร์รวมตั๋วเครื่องบินและที่พักในโรงแรม|and เชื่อมคำนาม flights กับ hotel ____ จึงต้องเป็นคำนาม
3|Please check in at least two hours before ____.|departure|depart,departed,departs|กรุณาเช็กอินอย่างน้อยสองชั่วโมงก่อนออกเดินทาง|หลัง before ใช้คำนามได้โดยไม่ต้องมีประธาน
3|You will receive a ____ email after booking your ticket.|confirmation|confirm,confirms,unconfirmed|คุณจะได้รับอีเมลยืนยันหลังจองตั๋ว|confirmation email เป็นคำนามประสม แปลว่า อีเมลยืนยัน
3|Public ____ in the city is cheap and easy to use.|transportation|transported,transports,transportable|ขนส่งสาธารณะในเมืองราคาถูกและใช้ง่าย|หลังคำคุณศัพท์ Public ต้องเป็นคำนาม
3|These tickets are ____, so you cannot get your money back.|nonrefundable|refundable,refund,refunds|ตั๋วเหล่านี้ขอเงินคืนไม่ได้|ขอเงินคืนไม่ได้ จึงใช้ non-
3|The flight was ____, so some passengers had to wait.|overbooked|overbook,booking,rebook|เที่ยวบินรับจองเกินจำนวน ผู้โดยสารบางคนจึงต้องรอ|หลัง was ใช้ -ed และ over- แปลว่า มากเกินไป
3|The seats in business class are very ____.|comfortable|comfort,comfortably,discomfort|ที่นั่งชั้นธุรกิจสบายมาก|very ขยายคำคุณศัพท์
3|The hotel is ____ located next to the train station.|conveniently|convenient,inconvenient,convenience|โรงแรมตั้งอยู่ในทำเลสะดวก ติดกับสถานีรถไฟ|ขยาย located จึงต้องเป็น adverb
3|We need a more ____ taxi service, because this one is always late.|reliable|reliably,reliability,unreliable|เราต้องการบริการแท็กซี่ที่เชื่อถือได้มากกว่านี้ เพราะเจ้านี้มาสายเสมอ|หน้าคำนาม taxi service ต้องเป็นคำคุณศัพท์ และต้องการสิ่งที่ดีกว่าเดิม
3|Free ____ is offered on orders over $50.|delivery|deliver,delivered,delivers|จัดส่งฟรีเมื่อสั่งซื้อเกิน 50 ดอลลาร์|หลังคำคุณศัพท์ Free ต้องเป็นคำนาม
3|Please call to check the ____ of rooms.|availability|available,unavailable,availably|กรุณาโทรมาเช็กว่ามีห้องว่างหรือไม่|the ____ of ต้องเป็นคำนาม
3|The beach is easily ____ by bus.|accessible|access,accessibility,inaccessible|เดินทางไปชายหาดโดยรถบัสได้ง่าย|easily เป็น adverb ขยายคำคุณศัพท์
3|A safety ____ of the elevators is done every month.|inspection|inspect,inspector,inspected|มีการตรวจสอบความปลอดภัยของลิฟต์ทุกเดือน|A safety ____ เป็นคำนาม และสิ่งที่ is done คือการตรวจ ไม่ใช่คน
3|The hotel aims for complete customer ____.|satisfaction|satisfy,satisfied,satisfactory|โรงแรมมุ่งให้ลูกค้าพึงพอใจอย่างเต็มที่|customer ____ เป็นคำนามประสม จึงต้องเป็นคำนาม
3|Trains to the airport run more ____ in the morning.|frequently|frequent,frequency,infrequent|รถไฟไปสนามบินวิ่งถี่ขึ้นในช่วงเช้า|ขยายกริยา run จึงต้องเป็น adverb
3|The guest asked for a ____ because the lamp was broken.|replacement|replace,replaced,replaceable|แขกขอของเปลี่ยนใหม่เพราะโคมไฟเสีย|asked for a ____ ต้องเป็นคำนาม
`;
