import type { Metadata } from "next";
import "./cms.css";
import "../public/header.css";
import "../public/museum.css";

export const metadata: Metadata = {
  title: "Sáng mãi tên Người · Trường Tiểu học Gia Lâm",
  description: "Bảo tàng số về Bác Hồ của Trường Tiểu học Gia Lâm.",
  icons: {
    icon: "/assets/gia-lam-logo.png",
    shortcut: "/assets/gia-lam-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
