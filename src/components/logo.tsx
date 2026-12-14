import Image from "next/image";

/** Biểu tượng DOTI HOME: vòng tròn cam và hình khối chữ D, T (file gốc: public/brand). */
export function LogoMark({ className = "size-8 sm:size-9" }: { className?: string }) {
  return (
    <Image src="/brand/dotihome-mark.svg" alt="" width={36} height={36} unoptimized priority className={`shrink-0 ${className}`} />
  );
}

/** Chữ DOTI HOME vẽ lại từ logo gốc; lấy màu theo chữ xung quanh (currentColor). */
export function Wordmark({ className = "h-[12px] w-auto shrink-0 min-[360px]:h-[13px] sm:h-[15px]" }: { className?: string }) {
  return (
    <svg viewBox="250 1370 1433 136" className={className} fill="currentColor" aria-hidden>
      <path fillRule="evenodd" d="M250 1370H385Q424 1370 424 1405V1471Q424 1506 385 1506H250Z M289 1404V1473H380Q388 1473 388 1465V1412Q388 1404 380 1404Z M475 1370H577Q613 1370 613 1406V1470Q613 1506 577 1506H475Q439 1506 439 1470V1406Q439 1370 475 1370Z M485 1404H569Q577 1404 577 1412V1465Q577 1473 569 1473H485Q477 1473 477 1465V1412Q477 1404 485 1404Z M627 1370H783V1402H727V1506H686V1402H627Z M798 1370H838V1506H798Z M940 1370H981V1419H1071V1370H1112V1506H1071V1456H981V1506H940Z M1163 1370H1265Q1301 1370 1301 1406V1470Q1301 1506 1265 1506H1163Q1127 1506 1127 1470V1406Q1127 1370 1163 1370Z M1173 1404H1257Q1265 1404 1265 1412V1465Q1265 1473 1257 1473H1173Q1165 1473 1165 1465V1412Q1165 1404 1173 1404Z M1317 1370H1382L1419 1450L1456 1370H1521V1506H1482V1410L1433 1506H1405L1355 1410V1506H1317Z M1536 1370H1683V1402H1576V1424H1675V1452H1576V1475H1683V1506H1536Z" />
    </svg>
  );
}

/** Logo trên website. Có ảnh logo tải lên trong /admin/thuong-hieu thì hiện ảnh đó, không thì hiện logo mặc định. */
export function Logo({ onDark = false, src }: { onDark?: boolean; src?: string | null }) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- logo tải lên có tỉ lệ bất kỳ, cần chiều rộng tự động
      <img src={src} alt="DOTI HOME" className="block h-9 w-auto max-w-[160px] object-contain sm:h-10 sm:max-w-[200px]" />
    );
  }
  return (
    <span className={`inline-flex items-center gap-2 sm:gap-2.5 ${onDark ? "text-paper" : "text-[#373536]"}`}>
      <LogoMark />
      <Wordmark />
      <span className="sr-only">DOTI HOME</span>
    </span>
  );
}
