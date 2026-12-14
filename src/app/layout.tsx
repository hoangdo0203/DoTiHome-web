import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Fraunces } from "next/font/google";
import { CartProvider } from "@/components/cart-provider";
import { site } from "@/lib/site";
import { getSettings } from "@/lib/settings";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin", "vietnamese"],
  axes: ["SOFT", "WONK", "opsz"],
  display: "swap",
});

const vietnam = Be_Vietnam_Pro({
  variable: "--font-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// Nội dung đọc từ database ở mỗi request (sản phẩm, tồn kho, đơn hàng).
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    metadataBase: new URL(site.url),
    title: {
      default: `${site.name}: ${site.tagline}`,
      template: `%s | ${site.name}`,
    },
    description: settings.description,
    // Favicon tải lên trong /admin/thuong-hieu; chưa có thì dùng biểu tượng DOTI HOME mặc định.
    icons: {
      icon: settings.favicon ?? "/brand/dotihome-mark.svg",
      apple: settings.favicon ?? "/brand/apple-icon.png",
    },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      siteName: site.name,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#f7f6f2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${fraunces.variable} ${vietnam.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
