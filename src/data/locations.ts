export type ZoneId = 'front' | 'center' | 'left' | 'right';

export interface ZoneMeta {
  id: ZoneId;
  label: string;
  color: string;
  badgeBg: string;
  badgeText: string;
}

export interface CampusLocation {
  id: string;
  name: string;
  shortName?: string;
  zone: ZoneId;
  category: string;
  description: string;
  highlights: string[];
  position: [number, number, number];
  labelOffset: [number, number, number];
  cameraOffset: [number, number, number];
  targetOffset?: [number, number, number];
}

export const ZONES: ZoneMeta[] = [
  {
    id: 'front',
    label: 'ด้านหน้า',
    color: '#d97706',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-900',
  },
  {
    id: 'center',
    label: 'โซนกลาง',
    color: '#db2777',
    badgeBg: 'bg-rose-100',
    badgeText: 'text-rose-900',
  },
  {
    id: 'left',
    label: 'โซนซ้าย',
    color: '#059669',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-900',
  },
  {
    id: 'right',
    label: 'โซนขวา',
    color: '#0284c7',
    badgeBg: 'bg-sky-100',
    badgeText: 'text-sky-900',
  },
];

export const OVERVIEW_CAMERA = {
  position: [0, 42, 54] as [number, number, number],
  target: [0, 0, 2] as [number, number, number],
};

export const CAMPUS_LOCATIONS: CampusLocation[] = [
  // ================= ด้านหน้า (Front Entrance) =================
  {
    id: 'front-precision',
    name: 'ศูนย์การเรียนรู้เกษตรประณีต',
    zone: 'front',
    category: 'ป้ายศูนย์เรียนรู้ด้านหน้า',
    description:
      'จุดเรียนรู้การทำเกษตรแบบประณีตบนพื้นที่ขนาดเล็ก ใช้ทรัพยากรอย่างคุ้มค่าและสร้างผลผลิตคุณภาพสูงตลอดปี',
    highlights: ['การจัดการแปลงขนาดเล็ก', 'เกษตรผสมผสาน', 'เพิ่มมูลค่าผลผลิต'],
    position: [-25, 0, 23],
    labelOffset: [0, 4.6, 0],
    cameraOffset: [0, 6.5, 13],
    targetOffset: [0, 1.5, 0],
  },
  {
    id: 'front-sufficiency',
    name: 'ศูนย์เรียนรู้เศรษฐกิจพอเพียง',
    zone: 'front',
    category: 'ประตูทางเข้าหลัก',
    description:
      'ศูนย์กลางการเรียนรู้ตามแนวพระราชดำริเศรษฐกิจพอเพียง ของวิทยาลัยเกษตรและเทคโนโลยีพะเยา เป็นจุดต้อนรับผู้เยี่ยมชมสู่พื้นที่เรียนรู้ทุกฐาน',
    highlights: ['พอประมาณ มีเหตุผล', 'ภูมิคุ้มกันที่ดี', 'เกษตรทฤษฎีใหม่'],
    position: [0, 0, 23],
    labelOffset: [0, 5.4, 0],
    cameraOffset: [0, 7.5, 15],
    targetOffset: [0, 1.8, 0],
  },
  {
    id: 'front-bio',
    name: 'โครงการชีววิถีเพื่อการพัฒนาอย่างยั่งยืน',
    zone: 'front',
    category: 'ป้ายโครงการด้านหน้า',
    description:
      'ฐานเรียนรู้การเกษตรปลอดภัยด้วยจุลินทรีย์ที่มีประสิทธิภาพ ลดสารเคมี ฟื้นฟูดินและสิ่งแวดล้อมอย่างยั่งยืน',
    highlights: ['เกษตรชีวภาพ', 'ลดสารเคมี 100%', 'อนุรักษ์สิ่งแวดล้อม'],
    position: [25, 0, 23],
    labelOffset: [0, 4.6, 0],
    cameraOffset: [0, 6.5, 13],
    targetOffset: [0, 1.5, 0],
  },

  // ================= โซนกลาง (Central Zone) =================
  {
    id: 'pink-arch',
    name: 'ซุ้มพวงชมพู',
    zone: 'center',
    category: 'จุดแลนด์มาร์กถ่ายภาพ',
    description:
      'ซุ้มไม้เลื้อยดอกพวงชมพูสีหวานบานสะพรั่งตลอดแนวทางเดินกลาง เป็นจุดพักสายตาและจุดต้อนรับอันสดใสของศูนย์เรียนรู้',
    highlights: ['ไม้เลื้อยประดับซุ้ม', 'ดอกบานตลอดปี', 'จุดเช็กอินยอดนิยม'],
    position: [0, 0, 14],
    labelOffset: [0, 6.0, 0],
    cameraOffset: [5.5, 6.0, 11],
    targetOffset: [0, 2.2, 0],
  },
  {
    id: 'water-tank',
    name: 'แท็งก์น้ำ',
    zone: 'center',
    category: 'ระบบสาธารณูปโภค',
    description:
      'ถังเก็บน้ำสำรองสำหรับจ่ายน้ำเข้าสู่แปลงผัก โรงเรือน และระบบรดน้ำหยดในโซนเกษตรประณีตอย่างทั่วถึง',
    highlights: ['ระบบน้ำการเกษตร', 'กักเก็บน้ำสำรอง', 'จ่ายน้ำทุกโซน'],
    position: [-6.5, 0, 8],
    labelOffset: [0, 4.8, 0],
    cameraOffset: [-6, 5.5, 9],
    targetOffset: [0, 1.6, 0],
  },
  {
    id: 'passion-arch',
    name: 'ซุ้มเสาวรส',
    zone: 'center',
    category: 'โรงเรือนไม้เลื้อย',
    description:
      'โรงเรือนโค้งปลูกเสาวรสปลอดสารพิษ มีร่มเงาเย็นสบาย พร้อมผลเสาวรสห้อยระย้าให้นักศึกษาและผู้เยี่ยมชมได้ศึกษาการดูแล',
    highlights: ['โรงเรือนโค้งโปร่งแสง', 'ไม้ผลเลื้อยซุ้ม', 'เก็บเกี่ยวผลสด'],
    position: [0, 0, 1.5],
    labelOffset: [0, 5.6, 0],
    cameraOffset: [8, 6.5, 11],
    targetOffset: [0, 1.8, 0],
  },
  {
    id: 'rest-house',
    name: 'บ้านพัก',
    zone: 'center',
    category: 'อาคารพักผ่อน',
    description:
      'บ้านพักสไตล์พื้นบ้านมุงหญ้าคาและไม้ไผ่ ยกพื้นสูงรับลมธรรมชาติ สำหรับพักผ่อนและสาธิตวิถีชีวิตเกษตรกรพอเพียง',
    highlights: ['สถาปัตยกรรมพื้นถิ่น', 'หลังคาหญ้าคาลดความร้อน', 'จุดพักผ่อน'],
    position: [-2.8, 0, -12],
    labelOffset: [0, 5.4, 0],
    cameraOffset: [-6, 6.5, 11],
    targetOffset: [0, 1.8, 0],
  },
  {
    id: 'restroom',
    name: 'ห้องน้ำ',
    zone: 'center',
    category: 'สิ่งอำนวยความสะดวก',
    description:
      'อาคารห้องน้ำสะอาด แยกชาย-หญิง พร้อมระบบบำบัดน้ำเสียชีวภาพที่เป็นมิตรต่อสิ่งแวดล้อมสำหรับผู้มาศึกษาดูงาน',
    highlights: ['แยกสัดส่วนชาย-หญิง', 'สะอาดปลอดภัย', 'บำบัดน้ำชีวภาพ'],
    position: [6.8, 0, -12],
    labelOffset: [0, 5.2, 0],
    cameraOffset: [6, 6.5, 11],
    targetOffset: [0, 1.8, 0],
  },

  // ================= โซนซ้าย (Left Zone) =================
  {
    id: 'nursery',
    name: 'โรงเพาะชำ',
    zone: 'left',
    category: 'ฐานเพาะพันธุ์พืช',
    description:
      'โรงเรือนเพาะเมล็ดและอนุบาลต้นกล้าพืชผัก ไม้ผล และสมุนไพร ก่อนย้ายลงปลูกในแปลงจริงทั่ววิทยาลัย',
    highlights: ['เพาะกล้าคุณภาพ', 'ควบคุมความชื้น', 'อนุบาลพันธุ์ไม้'],
    position: [-30, 0, 14],
    labelOffset: [0, 5.4, 0],
    cameraOffset: [7.5, 6.5, 11],
    targetOffset: [0, 1.8, 0],
  },
  {
    id: 'reception-gazebo',
    name: 'ซุ้มรับรองแขก',
    zone: 'left',
    category: 'ศาลาต้อนรับ',
    description:
      'ศาลาไม้ทรงหกเหลี่ยมหลังคากระเบื้องสีอบอุ่น ใช้ต้อนรับคณะศึกษาดูงาน ประชุมกลุ่มย่อย และพักรับประทานอาหารว่าง',
    highlights: ['จุดบรรยายสรุป', 'ศาลารับรองคณะดูงาน', 'โปร่งโล่งสบาย'],
    position: [-18, 0, 14],
    labelOffset: [0, 5.6, 0],
    cameraOffset: [7, 6.5, 11],
    targetOffset: [0, 1.8, 0],
  },
  {
    id: 'chrysanthemum-left',
    name: 'เก๊กฮวย (โซนซ้าย)',
    zone: 'left',
    category: 'แปลงไม้ดอกสมุนไพร',
    description:
      'แนวกระถางดอกเก๊กฮวยสีเหลืองสดใสที่ปลูกเรียงรายตลอดแนวทางเดิน ใช้แปรรูปเป็นชาสมุนไพรและช่วยล่อแมลงผสมเกสร',
    highlights: ['ดอกสีเหลืองอร่าม', 'แปรรูปชาสมุนไพร', 'ดึงดูดผึ้งผสมเกสร'],
    position: [-10.8, 0, 10],
    labelOffset: [0, 3.2, 0],
    cameraOffset: [5, 5, 8],
    targetOffset: [0, 1.0, 0],
  },
  {
    id: 'pig-pen',
    name: 'คอกหมู',
    zone: 'left',
    category: 'ฐานปศุสัตว์',
    description:
      'โรงเรือนเลี้ยงสุกรหลุมและสุกรชีวภาพ ใช้จุลินทรีย์ EM ลดกลิ่นเหม็น และนำมูลสุกรไปผลิตปุ๋ยหมักคุณภาพดี',
    highlights: ['คอกหมูชีวภาพไร้กลิ่น', 'ระบบหมุนเวียนปุ๋ยคอก', 'ปศุสัตว์ยั่งยืน'],
    position: [-30, 0, 3.5],
    labelOffset: [0, 5.4, 0],
    cameraOffset: [8, 6.5, 10],
    targetOffset: [0, 1.6, 0],
  },
  {
    id: 'em-plot',
    name: 'แปลงการใช้ EM',
    zone: 'left',
    category: 'แปลงทดลองเกษตรอินทรีย์',
    description:
      'แปลงสาธิตการปลูกผักผสมผสานร่วมกับน้ำหมักจุลินทรีย์ EM ช่วยให้พืชเจริญเติบโตแข็งแรง ดินร่วนซุย และปลอดสารพิษ',
    highlights: ['น้ำหมักจุลินทรีย์ EM', 'ดินอุดมสมบูรณ์', 'ผักใบเขียวสดกรอบ'],
    position: [-18, 0, 3],
    labelOffset: [0, 4.4, 0],
    cameraOffset: [7, 7.5, 11],
    targetOffset: [0, 1.0, 0],
  },
  {
    id: 'microbe-bank',
    name: 'ธนาคารจุลินทรีย์',
    zone: 'left',
    category: 'ฐานผลิตปุ๋ยชีวภาพ',
    description:
      'หอถังหมักขยายหัวเชื้อจุลินทรีย์ EM และสารชีวภัณฑ์สำหรับแจกจ่ายให้นักศึกษาและเกษตรกรในชุมชนจังหวัดพะเยา',
    highlights: ['ขยายหัวเชื้อ EM', 'บริการชุมชน', 'ลดต้นทุนปุ๋ยเคมี'],
    position: [-30, 0, -6],
    labelOffset: [0, 6.4, 0],
    cameraOffset: [8, 6.5, 11],
    targetOffset: [0, 2.2, 0],
  },
  {
    id: 'frog-pond',
    name: 'บ่อกบ',
    zone: 'left',
    category: 'ฐานประมงพื้นบ้าน',
    description:
      'บ่อเลี้ยงกบแบบธรรมชาติมีใบบัวและไม้น้ำให้ร่มเงา สร้างรายได้เสริมและเป็นแหล่งเรียนรู้การเพาะเลี้ยงสัตว์น้ำจืด',
    highlights: ['เลี้ยงกบในระบบนิเวศ', 'กอบัวร่มรื่น', 'ลดต้นทุนอาหาร'],
    position: [-20.5, 0, -6.5],
    labelOffset: [0, 3.6, 0],
    cameraOffset: [6, 6.5, 9],
    targetOffset: [0, 0.8, 0],
  },
  {
    id: 'fish-pond',
    name: 'บ่อปลา',
    zone: 'left',
    category: 'ฐานประมงน้ำจืด',
    description:
      'บ่อเลี้ยงปลานิล ปลาดุก และปลาตะเพียน พร้อมระบบน้ำหมุนเวียนและพืชน้ำช่วยกรองคุณภาพน้ำให้สะอาดอยู่เสมอ',
    highlights: ['ปลาน้ำจืดเศรษฐกิจ', 'น้ำหมุนเวียนธรรมชาติ', 'แหล่งโปรตีนชุมชน'],
    position: [-12.2, 0, -6.5],
    labelOffset: [0, 3.6, 0],
    cameraOffset: [6, 6.5, 9],
    targetOffset: [0, 0.8, 0],
  },
  {
    id: 'chicken-coop',
    name: 'เล้าไก่',
    zone: 'left',
    category: 'ฐานสัตว์ปีก',
    description:
      'โรงเรือนเลี้ยงไก่ไข่อารมณ์ดีแบบปล่อยลาน มีคอกตาข่ายโปร่งสบาย เก็บไข่ไก่สดใหม่ได้ทุกวัน และนำมูลไก่ไปทำปุ๋ย',
    highlights: ['ไก่ไข่ปล่อยลาน', 'ไข่สดปลอดสาร', 'โรงเรือนระบายอากาศดี'],
    position: [-30, 0, -15],
    labelOffset: [0, 5.2, 0],
    cameraOffset: [8, 6.5, 10],
    targetOffset: [0, 1.5, 0],
  },
  {
    id: 'lemongrass-left',
    name: 'แปลงตะไคร้ (โซนซ้าย)',
    zone: 'left',
    category: 'แปลงพืชสมุนไพร',
    description:
      'แปลงปลูกตะไคร้แกงและตะไคร้หอมเป็นแถวเป็นแนว ช่วยไล่แมลงศัตรูพืชในแปลงข้างเคียงและเก็บเกี่ยวจำหน่ายได้ตลอดปี',
    highlights: ['สมุนไพรไล่แมลง', 'ปลูกง่ายโตไว', 'สร้างรายได้ต่อเนื่อง'],
    position: [-20.5, 0, -16],
    labelOffset: [0, 3.8, 0],
    cameraOffset: [6, 7, 10],
    targetOffset: [0, 0.8, 0],
  },
  {
    id: 'sweet-potato',
    name: 'แปลงมัน',
    zone: 'left',
    category: 'แปลงพืชหัว',
    description:
      'แปลงยกร่องปลูกมันเทศและมันม่วง เน้นการบำรุงดินด้วยปุ๋ยหมักชีวภาพ ให้หัวมันใหญ่ รสชาติหวานหอม',
    highlights: ['มันม่วงและมันเทศ', 'ยกร่องระบายน้ำดี', 'ปุ๋ยหมักอินทรีย์'],
    position: [-12, 0, -16],
    labelOffset: [0, 3.8, 0],
    cameraOffset: [6, 7, 10],
    targetOffset: [0, 0.8, 0],
  },
  {
    id: 'mushroom-house',
    name: 'โรงเพาะเห็ด',
    zone: 'left',
    category: 'ฐานเพาะเห็ดเศรษฐกิจ',
    description:
      'โรงเรือนเพาะเห็ดนางฟ้า เห็ดขอนขาว และเห็ดหูหนู ควบคุมอุณหภูมิและความชื้นให้เหมาะสมเพื่อเก็บดอกเห็ดสดทุกเช้า',
    highlights: ['เห็ดนางฟ้าภูฏาน', 'ควบคุมความชื้น', 'เก็บผลผลิตทุกวัน'],
    position: [-30, 0, -24],
    labelOffset: [0, 6.4, 0],
    cameraOffset: [8, 7.5, 12],
    targetOffset: [0, 2.2, 0],
  },

  // ================= โซนขวา (Right Zone) =================
  {
    id: 'welcome-sign',
    name: 'ยินดีต้อนรับ',
    zone: 'right',
    category: 'ป้ายต้อนรับโซนขวา',
    description:
      'ป้ายไม้ต้อนรับผู้มาเยือนเข้าสู่โซนสวนผักปลอดสาร สวนผลไม้ และลำธารธรรมชาติฝั่งขวาของวิทยาลัย',
    highlights: ['ป้ายไม้ธรรมชาติ', 'ทางเข้าโซนสวนผัก', 'ติดลำธารน้ำใส'],
    position: [11.5, 0, 14],
    labelOffset: [0, 4.0, 0],
    cameraOffset: [4.5, 5.0, 8.5],
    targetOffset: [0, 1.3, 0],
  },
  {
    id: 'chrysanthemum-right',
    name: 'เก๊กฮวย (โซนขวา)',
    zone: 'right',
    category: 'ไม้ดอกประดับและสมุนไพร',
    description:
      'กระถางดอกเก๊กฮวยบานสะพรั่งริมทางเดินโซนกลางฝั่งขวา เพิ่มสีสันสดใสและเป็นแหล่งศึกษาสมุนไพรดอก',
    highlights: ['ดอกเก๊กฮวยเหลืองทอง', 'ประดับแนวทางเดิน', 'สมุนไพรฤทธิ์เย็น'],
    position: [7.5, 0, 11.5],
    labelOffset: [0, 3.2, 0],
    cameraOffset: [5, 5, 8],
    targetOffset: [0, 1.0, 0],
  },
  {
    id: 'lime-trees',
    name: 'ต้นมะนาว',
    zone: 'right',
    category: 'ไม้ผลในภาชนะ',
    description:
      'ต้นมะนาวแป้นปลูกในกระถางและวงบ่อ บังคับให้ออกลูกนอกฤดูได้ง่าย ดกเต็มต้นตลอดทั้งปี',
    highlights: ['มะนาวแป้นลูกดก', 'ปลูกในกระถางประหยัดพื้นที่', 'ออกผลนอกฤดู'],
    position: [7.5, 0, 5.5],
    labelOffset: [0, 4.2, 0],
    cameraOffset: [6, 5.5, 8],
    targetOffset: [0, 1.3, 0],
  },
  {
    id: 'banana-trees',
    name: 'ต้นกล้วย',
    zone: 'right',
    category: 'สวนไม้ผลริมคลอง',
    description:
      'กอกล้วยน้ำว้าและกล้วยหอมริมลำธาร ช่วยรักษาความชุ่มชื้นให้ริมตลิ่งและใช้ประโยชน์ได้ทุกส่วนตั้งแต่ใบตองถึงผล',
    highlights: ['กล้วยน้ำว้าออร์แกนิก', 'รักษาริมตลิ่งลำธาร', 'ใช้ประโยชน์ครบทุกส่วน'],
    position: [20, 0, 12],
    labelOffset: [0, 5.8, 0],
    cameraOffset: [-6, 7.0, 11],
    targetOffset: [0, 2.0, 0],
  },
  {
    id: 'vegetable-plot',
    name: 'แปลงผัก',
    zone: 'right',
    category: 'แปลงผักยกร่องปลอดสาร',
    description:
      'แปลงผักยกแคร่ไม้พร้อมทางเดินหินสะดวกสบาย ปลูกผักกาด กะหล่ำปลี มะเขือเทศ และผักสลัดหลากหลายชนิด',
    highlights: ['ผักยกแคร่ดูแลง่าย', 'ทางเดินหินสะอาด', 'ผักสลัดและมะเขือเทศ'],
    position: [20, 0, 0],
    labelOffset: [0, 4.4, 0],
    cameraOffset: [-7, 7.5, 12],
    targetOffset: [0, 1.0, 0],
  },
  {
    id: 'lemongrass-right',
    name: 'ตะไคร้ (โซนขวา)',
    zone: 'right',
    category: 'แปลงสมุนไพรริมลำธาร',
    description:
      'แปลงปลูกตะไคร้ขนาดใหญ่ล้อมรั้วไม้ ใกล้ร่มไม้ใหญ่และลำธารธรรมชาติ เพื่อขยายพันธุ์และส่งจำหน่ายในตลาดเกษตร',
    highlights: ['แปลงขยายพันธุ์ตะไคร้', 'ล้อมรั้วเป็นระเบียบ', 'ผลผลิตเกรดคุณภาพ'],
    position: [21, 0, -15],
    labelOffset: [0, 4.0, 0],
    cameraOffset: [-7, 7.5, 12],
    targetOffset: [0, 1.0, 0],
  },
];
