export interface MomentFrame {
  src: string
  w?: number
  h?: number
  orientation?: string
  washRgb?: string
  date?: string
  camera?: string
  meta?: string
}

export interface TravelFolio {
  id: string
  tier: 'journey' | 'walk'
  roll: string
  title: string
  subtitle: string
  city: string
  region: string
  dateRange: string
  year: string
  days: string
  totalArchiveCount: number
  camera: string
  note: string
  frames: MomentFrame[]
}

export interface SayItem {
  id: number
  date: string
  time: string
  category: 'tech' | 'life'
  location: string
  content: string
  images: string[]
  likes: number
  secret?: boolean
}

export interface CadencePoint {
  ym: string
  count: number
}

export interface MomentsDataset {
  totalRealMoments: number
  folios: TravelFolio[]
  says: SayItem[]
  secretSays: SayItem[]
  cadence: CadencePoint[]
}

export const MOMENTS_DATA: MomentsDataset = {
  "totalRealMoments": 42,
  "folios": [
    {
      "id": "malaysia",
      "tier": "journey",
      "roll": "ROLL 01",
      "title": "马来西亚",
      "subtitle": "南洋海风与慢下来的四天",
      "city": "马来西亚",
      "region": "出境远行",
      "dateRange": "2026.08.28 — 08.31",
      "year": "2026",
      "days": "4 日",
      "totalArchiveCount": 198,
      "camera": "Apple iPhone 16 Plus",
      "note": "跨过一片海，把夏末的湿度、街角光影和热带傍晚一并装进胶片里。",
      "frames": [
        {
          "src": "photos/malaysia-01.webp",
          "w": 1400,
          "h": 1050,
          "orientation": "landscape",
          "washRgb": "97, 116, 105",
          "date": "2026-08-28",
          "camera": "Apple iPhone 16 Plus",
          "meta": "52mm · f/1.6 · 1/4065s · ISO 32"
        },
        {
          "src": "photos/malaysia-02.webp",
          "w": 1400,
          "h": 1050,
          "orientation": "landscape",
          "washRgb": "131, 117, 106",
          "date": "2026-08-29",
          "camera": "Apple iPhone 16 Plus",
          "meta": "26mm · f/1.6 · 1/25s · ISO 640"
        },
        {
          "src": "photos/malaysia-03.webp",
          "w": 787,
          "h": 1400,
          "orientation": "portrait",
          "washRgb": "176, 177, 182",
          "date": "",
          "camera": "",
          "meta": "14mm · f/2.2 · 1/2083s · ISO 50"
        },
        {
          "src": "photos/malaysia-04.webp",
          "w": 1400,
          "h": 1050,
          "orientation": "landscape",
          "washRgb": "108, 91, 89",
          "date": "2026-08-30",
          "camera": "Apple iPhone 16 Plus",
          "meta": "45mm · f/1.6 · 1/2364s · ISO 50"
        },
        {
          "src": "photos/malaysia-05.webp",
          "w": 1050,
          "h": 1400,
          "orientation": "portrait",
          "washRgb": "111, 92, 77",
          "date": "2026-08-29",
          "camera": "Apple iPhone 16 Plus",
          "meta": "26mm · f/1.6 · 1/100s · ISO 64"
        },
        {
          "src": "photos/malaysia-06.webp",
          "w": 1400,
          "h": 1050,
          "orientation": "landscape",
          "washRgb": "108, 101, 89",
          "date": "2026-08-30",
          "camera": "Apple iPhone 16 Plus",
          "meta": "26mm · f/1.6 · 1/3448s · ISO 50"
        },
        {
          "src": "photos/malaysia-07.webp",
          "w": 1050,
          "h": 1400,
          "orientation": "portrait",
          "washRgb": "94, 83, 73",
          "date": "2026-08-30",
          "camera": "Apple iPhone 16 Plus",
          "meta": "26mm · f/1.6 · 1/4950s · ISO 50"
        },
        {
          "src": "photos/malaysia-08.webp",
          "w": 1400,
          "h": 1050,
          "orientation": "landscape",
          "washRgb": "130, 144, 160",
          "date": "2026-08-31",
          "camera": "Apple iPhone 16 Plus",
          "meta": "26mm · f/1.6 · 1/6993s · ISO 50"
        }
      ]
    },
    {
      "id": "sichuan",
      "tier": "journey",
      "roll": "ROLL 02",
      "title": "毕业四川游",
      "subtitle": "山色、烟火与告别高中后的第一场远行",
      "city": "四川",
      "region": "跨省远行",
      "dateRange": "2025.06.16 — 06.21",
      "year": "2025",
      "days": "6 日",
      "totalArchiveCount": 110,
      "camera": "Apple iPhone 16 Plus",
      "note": "六天跨越盆地与群山，把少年时代最后一页留给川西的风和成都的晚霞。",
      "frames": [
        {
          "src": "photos/sichuan-01.webp",
          "w": 1400,
          "h": 1050,
          "orientation": "landscape",
          "washRgb": "100, 98, 82",
          "date": "2025-06-17",
          "camera": "Apple iPhone 16 Plus",
          "meta": "26mm · f/1.6 · 1/667s · ISO 50"
        },
        {
          "src": "photos/sichuan-02.webp",
          "w": 1400,
          "h": 1050,
          "orientation": "landscape",
          "washRgb": "145, 108, 74",
          "date": "2025-06-18",
          "camera": "Apple iPhone 16 Plus",
          "meta": "26mm · f/1.6 · 1/50s · ISO 160"
        },
        {
          "src": "photos/sichuan-03.webp",
          "w": 1050,
          "h": 1400,
          "orientation": "portrait",
          "washRgb": "119, 103, 92",
          "date": "2025-06-16",
          "camera": "Apple iPhone 16 Plus",
          "meta": "26mm · f/1.6 · 1/60s · ISO 320"
        },
        {
          "src": "photos/sichuan-04.webp",
          "w": 1400,
          "h": 1050,
          "orientation": "landscape",
          "washRgb": "89, 72, 56",
          "date": "2025-06-18",
          "camera": "Apple iPhone 16 Plus",
          "meta": "26mm · f/1.6 · 1/50s · ISO 320"
        },
        {
          "src": "photos/sichuan-05.webp",
          "w": 1050,
          "h": 1400,
          "orientation": "portrait",
          "washRgb": "88, 67, 44",
          "date": "2025-06-17",
          "camera": "Apple iPhone 16 Plus",
          "meta": "26mm · f/1.6 · 1/50s · ISO 200"
        },
        {
          "src": "photos/sichuan-06.webp",
          "w": 1400,
          "h": 1050,
          "orientation": "landscape",
          "washRgb": "125, 135, 147",
          "date": "2025-06-19",
          "camera": "Apple iPhone 16 Plus",
          "meta": "26mm · f/1.6 · 1/840s · ISO 50"
        },
        {
          "src": "photos/sichuan-07.webp",
          "w": 1050,
          "h": 1400,
          "orientation": "portrait",
          "washRgb": "114, 146, 147",
          "date": "2025-06-21",
          "camera": "Apple iPhone 16 Plus",
          "meta": "79mm · f/1.6 · 1/33s · ISO 200"
        },
        {
          "src": "photos/sichuan-08.webp",
          "w": 1400,
          "h": 1050,
          "orientation": "landscape",
          "washRgb": "81, 91, 65",
          "date": "2025-06-20",
          "camera": "Apple iPhone 16 Plus",
          "meta": "26mm · f/1.6 · 1/255s · ISO 64"
        }
      ]
    },
    {
      "id": "nanjing-shanghai",
      "tier": "journey",
      "roll": "ROLL 03",
      "title": "南京 · 上海",
      "subtitle": "旧都梧桐与魔都夜色",
      "city": "南京 / 上海",
      "region": "跨省远行",
      "dateRange": "2024.07.13 — 07.16",
      "year": "2024",
      "days": "4 日",
      "totalArchiveCount": 120,
      "camera": "HUAWEI JNY-AL10",
      "note": "从秦淮烟雨一路走到外滩灯火，旧都的厚重与魔都的锋芒在同一卷里交汇。",
      "frames": [
        {
          "src": "photos/nanjing-shanghai-01.webp",
          "w": 1400,
          "h": 1050,
          "orientation": "landscape",
          "washRgb": "98, 94, 95",
          "date": "2024-07-14",
          "camera": "HUAWEI JNY-AL10",
          "meta": "26mm · f/1.8 · 1/33s · ISO 500"
        },
        {
          "src": "photos/nanjing-shanghai-02.webp",
          "w": 1400,
          "h": 1050,
          "orientation": "landscape",
          "washRgb": "96, 104, 98",
          "date": "2024-07-16",
          "camera": "HUAWEI JNY-AL10",
          "meta": "51mm · f/1.8 · 1/1912s · ISO 50"
        },
        {
          "src": "photos/nanjing-shanghai-03.webp",
          "w": 1050,
          "h": 1400,
          "orientation": "portrait",
          "washRgb": "136, 100, 82",
          "date": "2024-07-13",
          "camera": "HUAWEI JNY-AL10",
          "meta": "26mm · f/1.8 · 1/100s · ISO 320"
        },
        {
          "src": "photos/nanjing-shanghai-04.webp",
          "w": 1400,
          "h": 1050,
          "orientation": "landscape",
          "washRgb": "83, 93, 108",
          "date": "2024-07-13",
          "camera": "HUAWEI JNY-AL10",
          "meta": "26mm · f/1.8 · 1/289s · ISO 50"
        },
        {
          "src": "photos/nanjing-shanghai-05.webp",
          "w": 1050,
          "h": 1400,
          "orientation": "portrait",
          "washRgb": "157, 165, 131",
          "date": "2024-07-13",
          "camera": "HUAWEI JNY-AL10",
          "meta": "98mm · f/1.8 · 1/964s · ISO 50"
        },
        {
          "src": "photos/nanjing-shanghai-06.webp",
          "w": 1050,
          "h": 1400,
          "orientation": "portrait",
          "washRgb": "140, 105, 73",
          "date": "2024-07-13",
          "camera": "HUAWEI JNY-AL10",
          "meta": "26mm · f/1.8 · 1/33s · ISO 400"
        },
        {
          "src": "photos/nanjing-shanghai-07.webp",
          "w": 1050,
          "h": 1400,
          "orientation": "portrait",
          "washRgb": "53, 65, 109",
          "date": "2024-07-14",
          "camera": "HUAWEI JNY-AL10",
          "meta": "26mm · f/1.8 · 1/50s · ISO 500"
        },
        {
          "src": "photos/nanjing-shanghai-08.webp",
          "w": 1050,
          "h": 1400,
          "orientation": "portrait",
          "washRgb": "67, 120, 159",
          "date": "2024-07-16",
          "camera": "HUAWEI JNY-AL10",
          "meta": "26mm · f/1.8 · 5.0s · ISO 640"
        }
      ]
    },
    {
      "id": "shunde",
      "tier": "walk",
      "roll": "WALK 01",
      "title": "再游顺德",
      "subtitle": "顺峰山公园与岭南烟火",
      "city": "佛山",
      "region": "粤地近游",
      "dateRange": "2026.09.27",
      "year": "2026",
      "days": "一日",
      "totalArchiveCount": 9,
      "camera": "",
      "note": "再游顺德，走过顺峰山的湖风与牌坊，把周末留给清风和慢食。",
      "frames": [
        {
          "src": "photos/shunde-01.webp",
          "w": 1280,
          "h": 960,
          "orientation": "landscape",
          "washRgb": "102, 92, 83",
          "date": "",
          "camera": "",
          "meta": ""
        },
        {
          "src": "photos/shunde-02.webp",
          "w": 1280,
          "h": 960,
          "orientation": "landscape",
          "washRgb": "129, 103, 86",
          "date": "",
          "camera": "",
          "meta": ""
        },
        {
          "src": "photos/shunde-03.webp",
          "w": 1050,
          "h": 1400,
          "orientation": "portrait",
          "washRgb": "100, 93, 83",
          "date": "",
          "camera": "",
          "meta": ""
        },
        {
          "src": "photos/shunde-04.webp",
          "w": 1280,
          "h": 960,
          "orientation": "landscape",
          "washRgb": "144, 123, 93",
          "date": "",
          "camera": "",
          "meta": ""
        },
        {
          "src": "photos/shunde-05.webp",
          "w": 1050,
          "h": 1400,
          "orientation": "portrait",
          "washRgb": "129, 123, 106",
          "date": "",
          "camera": "",
          "meta": ""
        },
        {
          "src": "photos/shunde-06.webp",
          "w": 1050,
          "h": 1400,
          "orientation": "portrait",
          "washRgb": "109, 125, 140",
          "date": "",
          "camera": "",
          "meta": ""
        }
      ]
    },
    {
      "id": "zhongshan",
      "tier": "walk",
      "roll": "WALK 02",
      "title": "考前中山游",
      "subtitle": "孙文西路骑楼旧街",
      "city": "中山",
      "region": "粤地近游",
      "dateRange": "2026.06.20",
      "year": "2026",
      "days": "一日",
      "totalArchiveCount": 9,
      "camera": "",
      "note": "期末周前偷得半日闲，沿着孙文西路步行街看南洋骑楼和慢悠悠的午后。",
      "frames": [
        {
          "src": "https://img.steve0v0.me/optimized/2026-10-01/d1984ce18b8b1ed3ab53.webp",
          "orientation": "landscape",
          "washRgb": "134, 114, 92",
          "date": "2026-06-20",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://img.steve0v0.me/optimized/2026-10-01/b1b92e7a2ac69778a61e.webp",
          "orientation": "portrait",
          "washRgb": "134, 114, 92",
          "date": "2026-06-20",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-06-20-2207-03.jpg",
          "orientation": "portrait",
          "washRgb": "134, 114, 92",
          "date": "2026-06-20",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://img.steve0v0.me/optimized/2026-10-01/2991d6d095e60f836f7a.webp",
          "orientation": "portrait",
          "washRgb": "134, 114, 92",
          "date": "2026-06-20",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-06-20-2207-05.jpg",
          "orientation": "portrait",
          "washRgb": "134, 114, 92",
          "date": "2026-06-20",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-06-20-2207-06.jpg",
          "orientation": "portrait",
          "washRgb": "134, 114, 92",
          "date": "2026-06-20",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://img.steve0v0.me/optimized/2026-10-01/8914098eebb98566de93.webp",
          "orientation": "portrait",
          "washRgb": "134, 114, 92",
          "date": "2026-06-20",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://img.steve0v0.me/optimized/2026-10-01/1611225cbfa6f4db9b5b.webp",
          "orientation": "portrait",
          "washRgb": "134, 114, 92",
          "date": "2026-06-20",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://img.steve0v0.me/optimized/2026-10-01/e9518cc0e478c174641a.webp",
          "orientation": "portrait",
          "washRgb": "134, 114, 92",
          "date": "2026-06-20",
          "camera": "",
          "meta": ""
        }
      ]
    },
    {
      "id": "xiaozhou",
      "tier": "walk",
      "roll": "WALK 03",
      "title": "小洲村古巷",
      "subtitle": "寻觅广州宝藏古巷，邂逅小桥流水人家",
      "city": "广州",
      "region": "粤地近游",
      "dateRange": "2026.03.08",
      "year": "2026",
      "days": "半日",
      "totalArchiveCount": 9,
      "camera": "",
      "note": "离开喧嚣主干道，钻进小洲村的蚝壳墙与河涌石桥之间。",
      "frames": [
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-03-08-1933-01.jpg",
          "orientation": "landscape",
          "washRgb": "104, 116, 102",
          "date": "2026-03-08",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-03-08-1933-02.jpg",
          "orientation": "portrait",
          "washRgb": "104, 116, 102",
          "date": "2026-03-08",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-03-08-1933-03.jpg",
          "orientation": "portrait",
          "washRgb": "104, 116, 102",
          "date": "2026-03-08",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-03-08-1933-04.jpg",
          "orientation": "portrait",
          "washRgb": "104, 116, 102",
          "date": "2026-03-08",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-03-08-1933-05.jpg",
          "orientation": "portrait",
          "washRgb": "104, 116, 102",
          "date": "2026-03-08",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-03-08-1933-06.jpg",
          "orientation": "portrait",
          "washRgb": "104, 116, 102",
          "date": "2026-03-08",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-03-08-1933-07.jpg",
          "orientation": "portrait",
          "washRgb": "104, 116, 102",
          "date": "2026-03-08",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-03-08-1933-08.jpg",
          "orientation": "portrait",
          "washRgb": "104, 116, 102",
          "date": "2026-03-08",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-03-08-1933-09.jpg",
          "orientation": "portrait",
          "washRgb": "104, 116, 102",
          "date": "2026-03-08",
          "camera": "",
          "meta": ""
        }
      ]
    },
    {
      "id": "shengwudao",
      "tier": "walk",
      "roll": "WALK 04",
      "title": "广州国际生物岛",
      "subtitle": "期末复习间隙的中场休息",
      "city": "广州",
      "region": "粤地近游",
      "dateRange": "2026.06.27",
      "year": "2026",
      "days": "半日",
      "totalArchiveCount": 9,
      "camera": "",
      "note": "中场休息。沿着环岛绿道吹江风，把大脑从复习清单里短暂抽离出来。",
      "frames": [
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-06-27-1957-01.jpg",
          "orientation": "landscape",
          "washRgb": "96, 122, 116",
          "date": "2026-06-27",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://img.steve0v0.me/optimized/2026-10-01/67ffac0f1615a1225793.webp",
          "orientation": "portrait",
          "washRgb": "96, 122, 116",
          "date": "2026-06-27",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-06-27-1957-03.jpg",
          "orientation": "portrait",
          "washRgb": "96, 122, 116",
          "date": "2026-06-27",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://img.steve0v0.me/optimized/2026-10-01/9eb77f0439f5b28737e7.webp",
          "orientation": "portrait",
          "washRgb": "96, 122, 116",
          "date": "2026-06-27",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-06-27-1957-05.jpg",
          "orientation": "portrait",
          "washRgb": "96, 122, 116",
          "date": "2026-06-27",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-06-27-1957-06.jpg",
          "orientation": "portrait",
          "washRgb": "96, 122, 116",
          "date": "2026-06-27",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://img.steve0v0.me/optimized/2026-10-01/30b4fa65567243cf4c78.webp",
          "orientation": "portrait",
          "washRgb": "96, 122, 116",
          "date": "2026-06-27",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://img.steve0v0.me/optimized/2026-10-01/670b03ead2ac5e10a502.webp",
          "orientation": "portrait",
          "washRgb": "96, 122, 116",
          "date": "2026-06-27",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-06-27-1957-09.jpg",
          "orientation": "portrait",
          "washRgb": "96, 122, 116",
          "date": "2026-06-27",
          "camera": "",
          "meta": ""
        }
      ]
    },
    {
      "id": "shenzhen",
      "tier": "walk",
      "roll": "WALK 05",
      "title": "深圳行记",
      "subtitle": "深信深信，未来已来",
      "city": "深圳",
      "region": "粤地近游",
      "dateRange": "2026.04.04",
      "year": "2026",
      "days": "一日",
      "totalArchiveCount": 9,
      "camera": "",
      "note": "清明去深圳走了一圈，感受这座城市干净利落的现代线条与节奏。",
      "frames": [
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-04-04-1821-01.jpg",
          "orientation": "landscape",
          "washRgb": "92, 112, 134",
          "date": "2026-04-04",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-04-04-1821-02.jpg",
          "orientation": "portrait",
          "washRgb": "92, 112, 134",
          "date": "2026-04-04",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-04-04-1821-03.jpg",
          "orientation": "portrait",
          "washRgb": "92, 112, 134",
          "date": "2026-04-04",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-04-04-1821-04.jpg",
          "orientation": "portrait",
          "washRgb": "92, 112, 134",
          "date": "2026-04-04",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-04-04-1821-05.jpg",
          "orientation": "portrait",
          "washRgb": "92, 112, 134",
          "date": "2026-04-04",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-04-04-1821-06.jpg",
          "orientation": "portrait",
          "washRgb": "92, 112, 134",
          "date": "2026-04-04",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-04-04-1821-07.jpg",
          "orientation": "portrait",
          "washRgb": "92, 112, 134",
          "date": "2026-04-04",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-04-04-1821-08.jpg",
          "orientation": "portrait",
          "washRgb": "92, 112, 134",
          "date": "2026-04-04",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-04-04-1821-09.jpg",
          "orientation": "portrait",
          "washRgb": "92, 112, 134",
          "date": "2026-04-04",
          "camera": "",
          "meta": ""
        }
      ]
    },
    {
      "id": "whampoa",
      "tier": "walk",
      "roll": "WALK 06",
      "title": "黄埔军校一日游",
      "subtitle": "初入广州的第一场城市漫游",
      "city": "广州",
      "region": "粤地近游",
      "dateRange": "2025.09.10",
      "year": "2025",
      "days": "一日",
      "totalArchiveCount": 8,
      "camera": "",
      "note": "大一刚来广州那周，坐轮渡上长洲岛，在江岸边听了一下午历史回声。",
      "frames": [
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2025-09-10-01.jpg",
          "orientation": "landscape",
          "washRgb": "128, 110, 88",
          "date": "2025-09-10",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2025-09-10-02.jpg",
          "orientation": "portrait",
          "washRgb": "128, 110, 88",
          "date": "2025-09-10",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2025-09-10-03.jpg",
          "orientation": "portrait",
          "washRgb": "128, 110, 88",
          "date": "2025-09-10",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2025-09-10-04.jpg",
          "orientation": "portrait",
          "washRgb": "128, 110, 88",
          "date": "2025-09-10",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2025-09-10-05.jpg",
          "orientation": "portrait",
          "washRgb": "128, 110, 88",
          "date": "2025-09-10",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2025-09-10-06.jpg",
          "orientation": "portrait",
          "washRgb": "128, 110, 88",
          "date": "2025-09-10",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2025-09-10-07.jpg",
          "orientation": "portrait",
          "washRgb": "128, 110, 88",
          "date": "2025-09-10",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2025-09-10-08.jpg",
          "orientation": "portrait",
          "washRgb": "128, 110, 88",
          "date": "2025-09-10",
          "camera": "",
          "meta": ""
        }
      ]
    }
  ],
  "says": [
    {
      "id": 56,
      "date": "2026-10-18",
      "time": "14:29",
      "category": "tech",
      "location": "",
      "content": "又是一门恶心至极的课",
      "images": [
        "https://img.steve0v0.me/moments/2026/10/2ca8eeaddf30407ea5304cb4db3a2064.webp"
      ],
      "likes": 19
    },
    {
      "id": 55,
      "date": "2026-10-11",
      "time": "17:10",
      "category": "tech",
      "location": "",
      "content": "也是当上设计师了",
      "images": [
        "https://img.steve0v0.me/moments/2026/10/74c2d2e06d0f4b5da122e9039c5d286d.webp"
      ],
      "likes": 18
    },
    {
      "id": 54,
      "date": "2026-10-08",
      "time": "21:37",
      "category": "life",
      "location": "广外语心湖",
      "content": "迟来的人文关怀",
      "images": [
        "https://img.steve0v0.me/moments/2026/10/f63732da427043aaa2d09a3eb246dad6.webp",
        "https://img.steve0v0.me/moments/2026/10/2997b4bdaabc4168b7668ead7a18c0e5.webp"
      ],
      "likes": 17
    },
    {
      "id": 53,
      "date": "2026-10-04",
      "time": "20:47",
      "category": "tech",
      "location": "",
      "content": "重磅发布🎇\n个人博客小程序1.01版本\n欢迎访问！\n\n虽历经波折，也是第一次跑完了域名服务器到备案的完整流程。",
      "images": [
        "https://img.steve0v0.me/moments/2026/10/cbb1ed9ad652474c9d8ecf207e31c7ef.webp",
        "https://img.steve0v0.me/moments/2026/10/3caa9e48f932499690a2083e37cb04ef.webp",
        "https://img.steve0v0.me/moments/2026/10/e622ba4e79674bdb90b04157e258dac1.webp"
      ],
      "likes": 16
    },
    {
      "id": 52,
      "date": "2026-10-01",
      "time": "22:35",
      "category": "life",
      "location": "",
      "content": "喜欢这种只有代码和健身的生活",
      "images": [
        "https://img.steve0v0.me/moments/2026/10/56b7a23537ad4b0f883875f44898007a.webp",
        "https://img.steve0v0.me/moments/2026/10/47abe2411b13414880d619d1e0236ff1.webp"
      ],
      "likes": 15
    },
    {
      "id": 47,
      "date": "2026-09-25",
      "time": "20:36",
      "category": "life",
      "location": "",
      "content": "一个人的中秋节也可以快乐",
      "images": [
        "https://img.steve0v0.me/moments/2026/09/4b91ca46bcc14526aca06982bdae67f4.webp",
        "https://img.steve0v0.me/moments/2026/09/f44772f5065344f6a33c248193640232.webp"
      ],
      "likes": 10
    },
    {
      "id": 48,
      "date": "2026-09-22",
      "time": "21:43",
      "category": "tech",
      "location": "",
      "content": "一年过的真快。\n今年作为面试官看着来面试的学弟学妹们，\n彷佛也看到了去年初识编程，憧憬未来的那个自己。",
      "images": [
        "https://img.steve0v0.me/moments/2026/09/82b6f0e5ab6c435bb114a9300e1d08cd.webp"
      ],
      "likes": 11
    },
    {
      "id": 49,
      "date": "2026-09-19",
      "time": "20:45",
      "category": "life",
      "location": "",
      "content": "天天跑这些评测，我钱包真炸了",
      "images": [
        "https://img.steve0v0.me/moments/2026/09/4fc3cb3d2a9643d7b2a76cac37cf4c92.webp"
      ],
      "likes": 12
    },
    {
      "id": 45,
      "date": "2026-09-10",
      "time": "19:45",
      "category": "tech",
      "location": "",
      "content": "✅分享一个日常可替代豆包的手机ai工具——\nqwen studio。除了速度慢点，模型能力，回答质量都没话说。",
      "images": [
        "https://img.steve0v0.me/moments/2026/09/022db35dd50647c2a7aac59704c224e1.png?imageView2/2/w/1920/h/1920/q/82/format/webp",
        "https://img.steve0v0.me/moments/2026/09/eb13a1aeceae484ab56613a3e502e544.png?imageView2/2/w/1920/h/1920/q/82/format/webp",
        "https://img.steve0v0.me/moments/2026/09/faf6189c85de4494b1d8dbac7830bc0e.png"
      ],
      "likes": 8
    },
    {
      "id": 43,
      "date": "2026-09-09",
      "time": "15:14",
      "category": "tech",
      "location": "广东外语外贸大学",
      "content": "早买早享受",
      "images": [
        "https://img.steve0v0.me/moments/2026/09/314e7915648349ff83e2507f6abf4b2e.jpg",
        "https://img.steve0v0.me/moments/2026/09/5cf565e1df5743289d34a9d138a94a0d.jpg"
      ],
      "likes": 21
    },
    {
      "id": 36,
      "date": "2026-07-02",
      "time": "14:33",
      "category": "life",
      "location": "广州市·广州南站",
      "content": "Freshman year is over 📚\n大一匆匆落幕，期末考的两周却漫长得像一个世纪⌛\n一年修了三十余门课、七十多学分 📝.\n忙忙碌碌一整年，除却多了手机与电脑💻📱，生活轨迹似与高中别无两样。\n暂别大一的忙碌，依旧我们都有光明的未来✨",
      "images": [
        "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-07-02-1433-01.jpg",
        "https://img.steve0v0.me/optimized/2026-10-01/0a5f0406db0b73a7384d.webp",
        "https://img.steve0v0.me/optimized/2026-10-01/16874cf6c2bea5f9c708.webp"
      ],
      "likes": 14
    },
    {
      "id": 33,
      "date": "2026-06-17",
      "time": "19:55",
      "category": "life",
      "location": "",
      "content": "Quanta杯结算\n开弓没有回头箭，依旧相信我们都有光明的未来",
      "images": [
        "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-06-17-1955-01.jpg",
        "https://img.steve0v0.me/optimized/2026-10-01/3573c3e1487ffd6f54d2.webp",
        "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-06-17-1955-03.jpg"
      ],
      "likes": 11
    },
    {
      "id": 27,
      "date": "2026-03-04",
      "time": "20:32",
      "category": "life",
      "location": "",
      "content": "中午没饭吃没觉睡🙄\n开学三天已老实😇\n(34567节连堂堪比毛衣的两个六点四十)",
      "images": [
        "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-03-04-2032-01.jpg",
        "https://img.steve0v0.me/optimized/2026-10-01/cdb44e37980bd4a1ea0b.webp"
      ],
      "likes": 20
    },
    {
      "id": 26,
      "date": "2026-02-13",
      "time": "09:28",
      "category": "life",
      "location": "",
      "content": "老友聚",
      "images": [
        "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-02-13-0928-01.jpg",
        "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-02-13-0928-02.jpg",
        "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2026-02-13-0928-03.jpg"
      ],
      "likes": 19
    },
    {
      "id": 4,
      "date": "2025-09-13",
      "time": "22:35",
      "category": "life",
      "location": "",
      "content": "聚是一团火，散是满天星\n愿友谊的火种永不熄灭",
      "images": [
        "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2025-09-13-01.jpg",
        "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2025-09-13-02.jpg",
        "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2025-09-13-03.jpg"
      ],
      "likes": 12
    },
    {
      "id": 1,
      "date": "2025-09-09",
      "time": "20:27",
      "category": "life",
      "location": "",
      "content": "孤独是一种灵魂的享受",
      "images": [
        "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2025-09-09-01.jpg",
        "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2025-09-09-02.jpg",
        "https://cdn.jsdelivr.net/gh/stephen688/blog-images@main/images/steve-home-2025-09-09-03.jpg"
      ],
      "likes": 9
    }
  ],
  "secretSays": [
    {
      "id": 901,
      "date": "2026-10-15",
      "time": "23:42",
      "category": "life",
      "location": "广州 · 深夜书桌",
      "content": "技术文章可以全部开源，但偶尔还是想留一格安静的抽屉，放一些只给有默契的人看的小念头。愿今年写下的每一行代码和走过的每一座城，多年以后翻出来依然滚烫。",
      "images": [],
      "likes": 19,
      "secret": true
    },
    {
      "id": 902,
      "date": "2026-08-31",
      "time": "22:18",
      "category": "life",
      "location": "吉隆坡返程前夜",
      "content": "每次走远一点回来，对日常里那些琐碎的焦虑就会淡掉一半。世界比屏幕大得多，写完这个阶段的项目，下一站想去看雪。",
      "images": [],
      "likes": 24,
      "secret": true
    }
  ],
  "cadence": [
    {
      "ym": "2026-02",
      "count": 1
    },
    {
      "ym": "2026-03",
      "count": 3
    },
    {
      "ym": "2026-04",
      "count": 1
    },
    {
      "ym": "2026-05",
      "count": 2
    },
    {
      "ym": "2026-06",
      "count": 3
    },
    {
      "ym": "2026-07",
      "count": 2
    },
    {
      "ym": "2026-09",
      "count": 7
    },
    {
      "ym": "2026-10",
      "count": 5
    }
  ]
}