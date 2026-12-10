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
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-01.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "63, 60, 51"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-02.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "127, 139, 158",
          "date": "2026-08-28"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-03.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "111, 105, 93",
          "date": "2026-08-28"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-04.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "112, 110, 106",
          "date": "2026-08-28"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-05.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "113, 102, 91",
          "date": "2026-08-28"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-06.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "117, 103, 88",
          "date": "2026-08-28"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-07.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "61, 48, 63",
          "date": "2026-08-28"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-08.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "89, 88, 96",
          "date": "2026-08-28"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-09.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "144, 136, 130",
          "date": "2026-08-29"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-10.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "154, 150, 147",
          "date": "2026-08-29"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-11.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "114, 101, 90",
          "date": "2026-08-29"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-12.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "69, 63, 49",
          "date": "2026-08-29"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-13.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "109, 106, 100",
          "date": "2026-08-29"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-14.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "112, 103, 95",
          "date": "2026-08-29"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-15.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "137, 134, 119",
          "date": "2026-08-30"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-16.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "139, 140, 135",
          "date": "2026-08-30"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-17.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "113, 110, 78",
          "date": "2026-08-30"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-18.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "131, 133, 130",
          "date": "2026-08-30"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-19.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "129, 131, 130",
          "date": "2026-08-30"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-20.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "120, 134, 132",
          "date": "2026-08-30"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-21.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "104, 89, 80",
          "date": "2026-08-30"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-22.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "107, 95, 82",
          "date": "2026-08-30"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-23.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "84, 116, 114",
          "date": "2026-08-30"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-24.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "154, 138, 125",
          "date": "2026-08-30"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-25.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "130, 133, 132",
          "date": "2026-08-30"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-26.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "124, 135, 144",
          "date": "2026-08-30"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-27.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "139, 148, 154",
          "date": "2026-08-30"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-28.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "143, 142, 136",
          "date": "2026-08-30"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-29.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "139, 154, 157",
          "date": "2026-08-30"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-30.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "159, 167, 167",
          "date": "2026-08-30"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-31.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "153, 151, 146",
          "date": "2026-08-30"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-32.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "161, 143, 126",
          "date": "2026-08-30"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-33.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "171, 121, 105",
          "date": "2026-08-30"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-34.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "57, 32, 15",
          "date": "2026-08-30"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-35.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "157, 95, 90",
          "date": "2026-08-31"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-36.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "124, 129, 111",
          "date": "2026-08-31"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-37.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "145, 155, 164",
          "date": "2026-08-31"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-38.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "133, 141, 148",
          "date": "2026-08-31"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-39.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "118, 121, 110",
          "date": "2026-08-31"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-40.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "155, 149, 137",
          "date": "2026-08-31"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-41.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "108, 109, 91",
          "date": "2026-08-27"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-42.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "173, 174, 170",
          "date": "2026-08-27"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-43.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "140, 140, 140",
          "date": "2026-08-27"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-44.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "100, 97, 84",
          "date": "2026-08-28"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-malaysia-45.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "75, 78, 80",
          "date": "2026-08-28"
        }
      ]
    },
    {
      "id": "sichuan",
      "tier": "journey",
      "roll": "ROLL 02",
      "title": "毕业四川游",
      "subtitle": "山城、烟火与毕业后的第一场远行",
      "city": "四川",
      "region": "跨省远行",
      "dateRange": "2025.06.16 — 06.21",
      "year": "2025",
      "days": "6 日",
      "totalArchiveCount": 97,
      "camera": "Apple iPhone 16 Plus",
      "note": "从重庆的江岸夜景到成都的街巷，沿途还有山里的湖水与晚霞。",
      "frames": [
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-01.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "71, 66, 56"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-02.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "130, 142, 145",
          "date": "2025-06-17"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-03.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "132, 144, 156",
          "date": "2025-06-17"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-04.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "139, 137, 140",
          "date": "2025-06-17"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-05.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "116, 103, 100",
          "date": "2025-06-17"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-06.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "118, 118, 110",
          "date": "2025-06-17"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-07.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "125, 128, 131",
          "date": "2025-06-17"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-08.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "126, 122, 114",
          "date": "2025-06-17"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-09.webp",
          "w": 1440,
          "h": 810,
          "orientation": "landscape",
          "washRgb": "84, 66, 52",
          "date": "2025-06-17"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-10.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "58, 44, 37",
          "date": "2025-06-17"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-11.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "138, 140, 139",
          "date": "2025-06-18"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-12.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "147, 151, 153",
          "date": "2025-06-18"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-13.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "119, 107, 101",
          "date": "2025-06-18"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-14.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "134, 98, 68",
          "date": "2025-06-18"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-15.webp",
          "w": 1440,
          "h": 810,
          "orientation": "landscape",
          "washRgb": "105, 92, 78",
          "date": "2025-06-18"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-16.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "116, 107, 104",
          "date": "2025-06-18"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-17.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "111, 93, 100",
          "date": "2025-06-18"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-18.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "119, 106, 94",
          "date": "2025-06-18"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-19.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "135, 132, 126",
          "date": "2025-06-19"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-20.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "76, 76, 65",
          "date": "2025-06-19"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-21.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "115, 115, 114",
          "date": "2025-06-19"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-22.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "133, 118, 101",
          "date": "2025-06-19"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-23.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "130, 138, 145",
          "date": "2025-06-19"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-24.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "77, 71, 63",
          "date": "2025-06-19"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-25.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "79, 73, 65",
          "date": "2025-06-19"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-26.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "74, 69, 60",
          "date": "2025-06-20"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-27.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "125, 136, 130",
          "date": "2025-06-21"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-28.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "140, 127, 100",
          "date": "2025-06-21"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-29.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "120, 122, 119",
          "date": "2025-06-21"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-30.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "103, 89, 85",
          "date": "2025-06-21"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-31.webp",
          "w": 1440,
          "h": 810,
          "orientation": "landscape",
          "washRgb": "98, 102, 74",
          "date": "2025-06-21"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-32.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "88, 76, 70",
          "date": "2025-06-18"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-33.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "109, 105, 100",
          "date": "2025-06-22"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-34.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "123, 118, 119",
          "date": "2025-06-22"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-35.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "79, 80, 64",
          "date": "2025-06-22"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-36.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "131, 138, 125",
          "date": "2025-06-22"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-37.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "151, 157, 151",
          "date": "2025-06-22"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-38.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "57, 101, 137",
          "date": "2025-06-22"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-39.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "125, 119, 102",
          "date": "2025-06-23"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-40.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "128, 135, 116",
          "date": "2025-06-23"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-41.webp",
          "w": 1440,
          "h": 810,
          "orientation": "landscape",
          "washRgb": "108, 128, 106",
          "date": "2025-06-23"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-42.webp",
          "w": 1440,
          "h": 810,
          "orientation": "landscape",
          "washRgb": "92, 99, 96",
          "date": "2025-06-23"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-43.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "141, 149, 126",
          "date": "2025-06-23"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-44.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "124, 149, 130",
          "date": "2025-06-23"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-sichuan-45.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "70, 62, 53",
          "date": "2025-06-24"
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
      "totalArchiveCount": 58,
      "camera": "HUAWEI JNY-AL10",
      "note": "城门、老街与秦淮夜色，隔着一段旅程，接上外滩灯火。",
      "frames": [
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-01.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "53, 53, 54",
          "date": "2024-07-16"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-02.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "94, 94, 89",
          "date": "2024-07-13"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-03.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "123, 128, 120",
          "date": "2024-07-13"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-04.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "128, 133, 140",
          "date": "2024-07-13"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-05.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "121, 133, 120",
          "date": "2024-07-13"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-06.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "135, 121, 118",
          "date": "2024-07-13"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-07.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "126, 128, 113",
          "date": "2024-07-13"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-08.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "103, 58, 45",
          "date": "2024-07-13"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-09.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "172, 176, 166",
          "date": "2024-07-13"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-10.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "93, 81, 72",
          "date": "2024-07-13"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-11.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "115, 98, 80",
          "date": "2024-07-13"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-12.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "118, 110, 108",
          "date": "2024-07-13"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-13.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "126, 111, 96",
          "date": "2024-07-13"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-14.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "112, 116, 98",
          "date": "2024-07-13"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-15.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "125, 125, 126",
          "date": "2024-07-13"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-16.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "148, 124, 98",
          "date": "2024-07-13"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-17.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "33, 70, 120",
          "date": "2024-07-13"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-18.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "57, 49, 52",
          "date": "2024-07-13"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-19.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "142, 141, 138",
          "date": "2024-07-14"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-20.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "130, 132, 129",
          "date": "2024-07-14"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-21.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "128, 118, 116",
          "date": "2024-07-14"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-22.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "129, 120, 111",
          "date": "2024-07-14"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-23.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "115, 100, 90",
          "date": "2024-07-14"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-24.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "108, 103, 105",
          "date": "2024-07-14"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-25.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "96, 92, 88",
          "date": "2024-07-14"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-26.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "127, 130, 125",
          "date": "2024-07-14"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-27.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "157, 163, 149",
          "date": "2024-07-14"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-28.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "107, 111, 106",
          "date": "2024-07-14"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-29.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "112, 111, 112",
          "date": "2024-07-14"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-30.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "140, 135, 130",
          "date": "2024-07-14"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-31.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "68, 63, 78",
          "date": "2024-07-14"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-32.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "84, 111, 58",
          "date": "2024-07-15"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-33.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "82, 80, 73",
          "date": "2024-07-15"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-34.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "135, 144, 133",
          "date": "2024-07-15"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-35.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "96, 119, 148",
          "date": "2024-07-16"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-36.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "177, 166, 155",
          "date": "2024-07-16"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-37.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "135, 143, 157",
          "date": "2024-07-16"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-38.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "108, 111, 109",
          "date": "2024-07-16"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-39.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "111, 116, 113",
          "date": "2024-07-16"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-40.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "154, 160, 168",
          "date": "2024-07-16"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-41.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "149, 164, 179",
          "date": "2024-07-16"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-42.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "138, 138, 130",
          "date": "2024-07-16"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-43.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "108, 124, 140",
          "date": "2024-07-16"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-44.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "56, 58, 63",
          "date": "2024-07-16"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-nanjing-shanghai-45.webp",
          "w": 1080,
          "h": 1440,
          "orientation": "portrait",
          "washRgb": "104, 116, 131",
          "date": "2024-07-16"
        }
      ]
    },
    {
      "id": "maoyi",
      "tier": "journey",
      "roll": "ROLL 04",
      "title": "茂一回忆录",
      "subtitle": "致青春",
      "city": "茂名",
      "region": "校园回忆",
      "dateRange": "高中时期",
      "year": "",
      "days": "",
      "totalArchiveCount": 255,
      "camera": "",
      "note": "操场、教学楼和校园里的晚霞。",
      "frames": [
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-01.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "141, 137, 131"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-02.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "102, 115, 125"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-03.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "104, 113, 94"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-04.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "135, 134, 132"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-05.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "126, 101, 101"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-06.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "107, 120, 122"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-07.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "121, 133, 118"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-08.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "134, 115, 83"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-09.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "100, 118, 95"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-10.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "128, 129, 125"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-11.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "111, 119, 128"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-12.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "131, 108, 113"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-13.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "106, 60, 37"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-14.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "139, 68, 40"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-15.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "121, 108, 126"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-16.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "117, 83, 72"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-17.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "122, 141, 151"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-18.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "115, 102, 115"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-19.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "115, 123, 87"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-20.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "137, 144, 143"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-21.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "57, 64, 71"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-22.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "116, 117, 114"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-23.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "92, 91, 81"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-24.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "133, 132, 122"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-25.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "55, 81, 123"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-26.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "68, 66, 47"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-27.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "17, 12, 6"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-28.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "59, 76, 90"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-29.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "122, 122, 113"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-30.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "116, 105, 94"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-31.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "124, 112, 95"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-32.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "104, 76, 67"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-33.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "132, 100, 94"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-34.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "116, 109, 115"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-35.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "78, 101, 84"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-36.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "40, 21, 10"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-37.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "117, 124, 105"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-38.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "77, 38, 28"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-39.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "84, 93, 100"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-40.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "84, 56, 65"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-41.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "54, 150, 79"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-42.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "113, 99, 74"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-43.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "116, 107, 95"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-44.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "112, 156, 61"
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-maoyi-45.webp",
          "w": 1440,
          "h": 1080,
          "orientation": "landscape",
          "washRgb": "64, 77, 100"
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
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-shunde-01.webp",
          "w": 1280,
          "h": 960,
          "orientation": "landscape",
          "washRgb": "140, 138, 138",
          "date": "",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-shunde-02.webp",
          "w": 1280,
          "h": 960,
          "orientation": "landscape",
          "washRgb": "134, 113, 99",
          "date": "",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-shunde-03.webp",
          "w": 1050,
          "h": 1400,
          "orientation": "portrait",
          "washRgb": "144, 141, 135",
          "date": "",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-shunde-04.webp",
          "w": 1280,
          "h": 960,
          "orientation": "landscape",
          "washRgb": "118, 101, 75",
          "date": "",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-shunde-05.webp",
          "w": 1050,
          "h": 1400,
          "orientation": "portrait",
          "washRgb": "123, 124, 116",
          "date": "",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-shunde-06.webp",
          "w": 1050,
          "h": 1400,
          "orientation": "portrait",
          "washRgb": "120, 128, 132",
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
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-zhongshan-01.webp",
          "orientation": "landscape",
          "washRgb": "116, 109, 95",
          "date": "2026-06-20",
          "camera": "",
          "meta": "",
          "w": 1440,
          "h": 1080
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-zhongshan-02.webp",
          "orientation": "landscape",
          "washRgb": "102, 119, 139",
          "date": "2026-06-20",
          "camera": "",
          "meta": "",
          "w": 1440,
          "h": 1080
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-06-20-2207-03.jpg",
          "orientation": "portrait",
          "washRgb": "134, 114, 92",
          "date": "2026-06-20",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-zhongshan-04.webp",
          "orientation": "landscape",
          "washRgb": "134, 122, 105",
          "date": "2026-06-20",
          "camera": "",
          "meta": "",
          "w": 1440,
          "h": 1080
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-06-20-2207-05.jpg",
          "orientation": "portrait",
          "washRgb": "134, 114, 92",
          "date": "2026-06-20",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-06-20-2207-06.jpg",
          "orientation": "portrait",
          "washRgb": "134, 114, 92",
          "date": "2026-06-20",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-zhongshan-07.webp",
          "orientation": "portrait",
          "washRgb": "116, 119, 121",
          "date": "2026-06-20",
          "camera": "",
          "meta": "",
          "w": 1080,
          "h": 1440
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-zhongshan-08.webp",
          "orientation": "landscape",
          "washRgb": "144, 149, 148",
          "date": "2026-06-20",
          "camera": "",
          "meta": "",
          "w": 1440,
          "h": 1080
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-zhongshan-09.webp",
          "orientation": "portrait",
          "washRgb": "138, 148, 158",
          "date": "2026-06-20",
          "camera": "",
          "meta": "",
          "w": 1080,
          "h": 1440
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
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-03-08-1933-01.jpg",
          "orientation": "landscape",
          "washRgb": "104, 116, 102",
          "date": "2026-03-08",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-03-08-1933-02.jpg",
          "orientation": "portrait",
          "washRgb": "104, 116, 102",
          "date": "2026-03-08",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-03-08-1933-03.jpg",
          "orientation": "portrait",
          "washRgb": "104, 116, 102",
          "date": "2026-03-08",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-03-08-1933-04.jpg",
          "orientation": "portrait",
          "washRgb": "104, 116, 102",
          "date": "2026-03-08",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-03-08-1933-05.jpg",
          "orientation": "portrait",
          "washRgb": "104, 116, 102",
          "date": "2026-03-08",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-03-08-1933-06.jpg",
          "orientation": "portrait",
          "washRgb": "104, 116, 102",
          "date": "2026-03-08",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-03-08-1933-07.jpg",
          "orientation": "portrait",
          "washRgb": "104, 116, 102",
          "date": "2026-03-08",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-03-08-1933-08.jpg",
          "orientation": "portrait",
          "washRgb": "104, 116, 102",
          "date": "2026-03-08",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-03-08-1933-09.jpg",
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
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-06-27-1957-01.jpg",
          "orientation": "landscape",
          "washRgb": "96, 122, 116",
          "date": "2026-06-27",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-shengwudao-02.webp",
          "orientation": "portrait",
          "washRgb": "110, 124, 113",
          "date": "2026-06-27",
          "camera": "",
          "meta": "",
          "w": 1080,
          "h": 1440
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-06-27-1957-03.jpg",
          "orientation": "portrait",
          "washRgb": "96, 122, 116",
          "date": "2026-06-27",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-shengwudao-04.webp",
          "orientation": "landscape",
          "washRgb": "124, 156, 180",
          "date": "2026-06-27",
          "camera": "",
          "meta": "",
          "w": 1440,
          "h": 1080
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-06-27-1957-05.jpg",
          "orientation": "portrait",
          "washRgb": "96, 122, 116",
          "date": "2026-06-27",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-06-27-1957-06.jpg",
          "orientation": "portrait",
          "washRgb": "96, 122, 116",
          "date": "2026-06-27",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-shengwudao-07.webp",
          "orientation": "landscape",
          "washRgb": "146, 125, 98",
          "date": "2026-06-27",
          "camera": "",
          "meta": "",
          "w": 1440,
          "h": 810
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve0v0-folio-shengwudao-08.webp",
          "orientation": "landscape",
          "washRgb": "48, 77, 126",
          "date": "2026-06-27",
          "camera": "",
          "meta": "",
          "w": 1440,
          "h": 1080
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-06-27-1957-09.jpg",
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
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-04-04-1821-01.jpg",
          "orientation": "landscape",
          "washRgb": "92, 112, 134",
          "date": "2026-04-04",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-04-04-1821-02.jpg",
          "orientation": "portrait",
          "washRgb": "92, 112, 134",
          "date": "2026-04-04",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-04-04-1821-03.jpg",
          "orientation": "portrait",
          "washRgb": "92, 112, 134",
          "date": "2026-04-04",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-04-04-1821-04.jpg",
          "orientation": "portrait",
          "washRgb": "92, 112, 134",
          "date": "2026-04-04",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-04-04-1821-05.jpg",
          "orientation": "portrait",
          "washRgb": "92, 112, 134",
          "date": "2026-04-04",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-04-04-1821-06.jpg",
          "orientation": "portrait",
          "washRgb": "92, 112, 134",
          "date": "2026-04-04",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-04-04-1821-07.jpg",
          "orientation": "portrait",
          "washRgb": "92, 112, 134",
          "date": "2026-04-04",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-04-04-1821-08.jpg",
          "orientation": "portrait",
          "washRgb": "92, 112, 134",
          "date": "2026-04-04",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-04-04-1821-09.jpg",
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
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2025-09-10-01.jpg",
          "orientation": "landscape",
          "washRgb": "128, 110, 88",
          "date": "2025-09-10",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2025-09-10-02.jpg",
          "orientation": "portrait",
          "washRgb": "128, 110, 88",
          "date": "2025-09-10",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2025-09-10-03.jpg",
          "orientation": "portrait",
          "washRgb": "128, 110, 88",
          "date": "2025-09-10",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2025-09-10-04.jpg",
          "orientation": "portrait",
          "washRgb": "128, 110, 88",
          "date": "2025-09-10",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2025-09-10-05.jpg",
          "orientation": "portrait",
          "washRgb": "128, 110, 88",
          "date": "2025-09-10",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2025-09-10-06.jpg",
          "orientation": "portrait",
          "washRgb": "128, 110, 88",
          "date": "2025-09-10",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2025-09-10-07.jpg",
          "orientation": "portrait",
          "washRgb": "128, 110, 88",
          "date": "2025-09-10",
          "camera": "",
          "meta": ""
        },
        {
          "src": "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2025-09-10-08.jpg",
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
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-2ca8eeaddf30407ea5304cb4db3a2064.webp"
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
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-74c2d2e06d0f4b5da122e9039c5d286d.webp"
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
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-f63732da427043aaa2d09a3eb246dad6.webp",
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-2997b4bdaabc4168b7668ead7a18c0e5.webp"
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
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-cbb1ed9ad652474c9d8ecf207e31c7ef.webp",
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-3caa9e48f932499690a2083e37cb04ef.webp",
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-e622ba4e79674bdb90b04157e258dac1.webp"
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
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-56b7a23537ad4b0f883875f44898007a.webp",
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-47abe2411b13414880d619d1e0236ff1.webp"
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
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-4b91ca46bcc14526aca06982bdae67f4.webp",
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-f44772f5065344f6a33c248193640232.webp"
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
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-82b6f0e5ab6c435bb114a9300e1d08cd.webp"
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
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-4fc3cb3d2a9643d7b2a76cac37cf4c92.webp"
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
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-022db35dd50647c2a7aac59704c224e1.png",
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-eb13a1aeceae484ab56613a3e502e544.png",
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-faf6189c85de4494b1d8dbac7830bc0e.png"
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
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-314e7915648349ff83e2507f6abf4b2e.jpg",
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-5cf565e1df5743289d34a9d138a94a0d.jpg"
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
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-07-02-1433-01.jpg",
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-0a5f0406db0b73a7384d.webp",
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-16874cf6c2bea5f9c708.webp"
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
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-06-17-1955-01.jpg",
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-3573c3e1487ffd6f54d2.webp",
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-06-17-1955-03.jpg"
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
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-03-04-2032-01.jpg",
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-content-cdb44e37980bd4a1ea0b.webp"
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
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-02-13-0928-01.jpg",
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-02-13-0928-02.jpg",
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2026-02-13-0928-03.jpg"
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
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2025-09-13-01.jpg",
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2025-09-13-02.jpg",
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2025-09-13-03.jpg"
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
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2025-09-09-01.jpg",
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2025-09-09-02.jpg",
        "https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/steve-home-2025-09-09-03.jpg"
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
