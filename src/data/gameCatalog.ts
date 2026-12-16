export type UpcomingGame = {
  id: string;
  title: string;
  description: string;
  note: string;
};

export const upcomingGames: UpcomingGame[] = [
  {
    id: "truth-or-dare",
    title: "จริงหรือกล้า",
    description: "เลือกตอบให้จริง หรือรับคำท้า",
    note: "กำลังชง...",
  },
  {
    id: "guess-the-mind",
    title: "เกมทายใจ",
    description: "ลองเดาว่าเพื่อนคิดอะไรอยู่",
    note: "กำลังชง...",
  },
  {
    id: "vote",
    title: "เกมโหวต",
    description: "ชี้พร้อมกันว่าใครเข้าข่ายที่สุด",
    note: "กำลังชง...",
  },
  {
    id: "challenge",
    title: "เกมท้าทาย",
    description: "คำสั่งสนุก ๆ สำหรับคนในวง",
    note: "กำลังชง...",
  },
  {
    id: "competition",
    title: "เกมแข่งขัน",
    description: "วัดดวงและวัดไหวพริบกันในวง",
    note: "กำลังชง...",
  },
  {
    id: "deep-talk",
    title: "Deep Talk",
    description: "คำถามชวนคุยให้รู้จักกันมากขึ้น",
    note: "กำลังชง...",
  },
  {
    id: "couples",
    title: "เกมสำหรับคู่รัก",
    description: "เกมสำหรับสองคนที่อยากใกล้กันขึ้น",
    note: "กำลังชง...",
  },
  {
    id: "adult",
    title: "โหมด 18+",
    description: "พื้นที่สำหรับเนื้อหาผู้ใหญ่ในอนาคต",
    note: "ค่อยเปิดทีหลัง",
  },
];
