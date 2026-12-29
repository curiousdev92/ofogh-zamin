import "../globals.css";
import "./rtl.css";
import KalamehFont from "../../../public/fonts";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={KalamehFont.variable}>
      <body>{children}</body>
    </html>
  );
}
