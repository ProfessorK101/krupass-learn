# Krupass Learn - Next.js

แอปเรียนภาษาไทยผ่านบล็อคเนื้อหา - ก.ไก่ ปฏิวัติวงการเรียนภาษาไทย

## การติดตั้ง

1. ติดตั้ง dependencies:
   npm install

2. สร้าง .env.local:
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

3. รัน dev server:
   npm run dev

4. เปิด http://localhost:3000

## Demo Mode

ถ้าไม่มี Supabase credentials สามารถใช้ demo mode ได้:
- Email: admin@krupass.learn
- Password: krupass123

## โครงสร้างโปรเจกต์

- app/ - Next.js App Router (13 routes)
- components/ - React components (76 files)
- features/ - Feature components (quiz, mock-exam, dashboard, admin)
- lib/ - Services, auth, supabase, data
- supabase/ - Database migrations

## Tech Stack

- Next.js 16 (App Router, Turbopack)
- React 19
- Supabase (Auth, Database)
- Fuse.js (Search)
- Sarabun font (Thai)

## Deploy

Deploy ไป Vercel:
1. Push ไป GitHub
2. Import repo ใน Vercel
3. เพิ่ม environment variables
4. Deploy