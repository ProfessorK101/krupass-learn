import { Sarabun } from "next/font/google";
import "./globals.css";

const sarabun = Sarabun({
  variable: "--font-sarabun",
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata = {
  title: {
    default: "Krupass Learn - แอปเรียนภาษาไทย",
    template: "%s | Krupass Learn",
  },
  description:
    "แอปเรียนภาษาไทยผ่านบล็อคเนื้อหา - ก.ไก่ ปฏิวัติวงการเรียนภาษาไทย พร้อมแบบทดสอบ ตะลุยโจทย์ และแนวข้อสอบ",
  keywords: ["เรียนภาษาไทย", "ก.ไก่", "ค.ควาย", "แบบทดสอบ", "ภาษาไทย", "krupass"],
  authors: [{ name: "Krupass" }],
  openGraph: {
    title: "Krupass Learn - แอปเรียนภาษาไทย",
    description: "แอปเรียนภาษาไทยผ่านบล็อคเนื้อหา",
    type: "website",
    locale: "th_TH",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1a1a2e",
};

export default function RootLayout({ children }) {
  return (
    <html lang="th" className={sarabun.variable}>
      <body className={sarabun.className}>{children}</body>
    </html>
  );
}
