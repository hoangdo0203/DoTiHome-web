import { img } from "./images";

export type ServiceTier = {
  id: string;
  name: string;
  /** đơn giá tham khảo theo m² sàn, VND */
  rateLow: number;
  rateHigh: number;
  includes: string[];
};

export type Service = {
  slug: "thiet-ke-noi-that" | "thi-cong-tron-goi" | "dong-do-theo-yeu-cau";
  name: string;
  short: string;
  intro: string;
  image: string;
  unit: string;
  tiers: ServiceTier[];
  deliverables: string[];
  timeline: string;
};

export const services: Service[] = [
  {
    slug: "thiet-ke-noi-that",
    name: "Thiết kế nội thất",
    short: "Bản vẽ 2D, phối cảnh 3D và bảng vật liệu cho từng phòng.",
    intro:
      "Kiến trúc sư của DoTiHome khảo sát hiện trạng, lắng nghe cách gia đình bạn sinh hoạt, rồi đưa ra mặt bằng bố trí và phối cảnh 3D. Bạn nhận đủ hồ sơ để tự thi công hoặc giao cho DoTiHome làm tiếp.",
    image: img.livingWarm,
    unit: "m² sàn",
    tiers: [
      {
        id: "co-ban",
        name: "Cơ bản",
        rateLow: 120_000,
        rateHigh: 150_000,
        includes: ["Mặt bằng bố trí nội thất", "Phối cảnh 3D các phòng chính", "Bảng vật liệu và màu sắc"],
      },
      {
        id: "tieu-chuan",
        name: "Tiêu chuẩn",
        rateLow: 180_000,
        rateHigh: 220_000,
        includes: [
          "Toàn bộ gói Cơ bản",
          "Phối cảnh 3D mọi phòng",
          "Bản vẽ chi tiết đồ gỗ để sản xuất",
          "Bản vẽ điện chiếu sáng",
        ],
      },
      {
        id: "cao-cap",
        name: "Cao cấp",
        rateLow: 250_000,
        rateHigh: 320_000,
        includes: [
          "Toàn bộ gói Tiêu chuẩn",
          "Dự toán chi tiết từng hạng mục",
          "Giám sát tác giả trong quá trình thi công",
          "Chọn đồ rời và đồ trang trí cùng khách",
        ],
      },
    ],
    deliverables: ["Mặt bằng 2D", "Phối cảnh 3D", "Bản vẽ kỹ thuật", "Bảng vật liệu"],
    timeline: "Căn hộ 70 m²: khoảng 2–3 tuần",
  },
  {
    slug: "thi-cong-tron-goi",
    name: "Thi công trọn gói",
    short: "Từ bản vẽ đến ngày dọn vào ở, một đầu mối chịu trách nhiệm.",
    intro:
      "Đội thi công của DoTiHome làm trần, sàn, sơn, điện chiếu sáng và lắp đặt toàn bộ đồ gỗ sản xuất tại xưởng. Tiến độ được báo theo tuần, có nghiệm thu từng hạng mục.",
    image: img.kitchenOak,
    unit: "m² sàn",
    tiers: [
      {
        id: "co-ban",
        name: "Cơ bản",
        rateLow: 3_500_000,
        rateHigh: 4_500_000,
        includes: ["Gỗ công nghiệp MDF chống ẩm", "Sơn bả, trần thạch cao", "Bảo hành 24 tháng"],
      },
      {
        id: "tieu-chuan",
        name: "Tiêu chuẩn",
        rateLow: 5_000_000,
        rateHigh: 6_500_000,
        includes: [
          "Gỗ An Cường chống ẩm phủ Melamine/Acrylic",
          "Phụ kiện bản lề giảm chấn",
          "Đèn LED hắt và đèn thả",
          "Bảo hành 36 tháng",
        ],
      },
      {
        id: "cao-cap",
        name: "Cao cấp",
        rateLow: 7_500_000,
        rateHigh: 10_000_000,
        includes: [
          "Gỗ tự nhiên óc chó, sồi trắng",
          "Phụ kiện nhập khẩu châu Âu",
          "Đá ốp bếp nhân tạo gốc thạch anh",
          "Bảo hành 60 tháng",
        ],
      },
    ],
    deliverables: ["Thi công hoàn thiện", "Sản xuất đồ gỗ tại xưởng", "Lắp đặt", "Vệ sinh bàn giao"],
    timeline: "Căn hộ 70 m²: khoảng 6–8 tuần",
  },
  {
    slug: "dong-do-theo-yeu-cau",
    name: "Đóng đồ theo yêu cầu",
    short: "Tủ bếp, tủ áo, kệ tivi làm đúng kích thước nhà bạn.",
    intro:
      "Phù hợp khi bạn chỉ cần một vài món đồ gỗ đóng sẵn. Kỹ thuật viên đến đo, gửi bản vẽ kèm báo giá trong 3 ngày làm việc, sản xuất tại xưởng và lắp đặt trong một ngày.",
    image: img.wardrobeShelf,
    unit: "m dài",
    tiers: [
      {
        id: "co-ban",
        name: "MDF chống ẩm",
        rateLow: 2_800_000,
        rateHigh: 3_500_000,
        includes: ["Phủ Melamine", "Bản lề thường", "Bảo hành 24 tháng"],
      },
      {
        id: "tieu-chuan",
        name: "An Cường Acrylic",
        rateLow: 4_200_000,
        rateHigh: 5_200_000,
        includes: ["Bề mặt Acrylic bóng gương hoặc mờ", "Bản lề giảm chấn", "Bảo hành 36 tháng"],
      },
      {
        id: "cao-cap",
        name: "Gỗ tự nhiên",
        rateLow: 7_000_000,
        rateHigh: 9_500_000,
        includes: ["Óc chó hoặc sồi trắng", "Phụ kiện Blum/Hafele", "Bảo hành 60 tháng"],
      },
    ],
    deliverables: ["Đo đạc tại nhà", "Bản vẽ và báo giá", "Sản xuất tại xưởng", "Lắp đặt"],
    timeline: "2–3 tuần từ khi chốt bản vẽ",
  },
];

export function getService(slug: string) {
  return services.find((s) => s.slug === slug);
}

export function estimate(serviceSlug: string, tierId: string, area: number) {
  const service = getService(serviceSlug);
  const tier = service?.tiers.find((t) => t.id === tierId);
  if (!service || !tier || !Number.isFinite(area) || area <= 0) return null;
  return { low: Math.round(area * tier.rateLow), high: Math.round(area * tier.rateHigh), service, tier };
}

export const processSteps = [
  {
    title: "Khảo sát",
    body: "Kiến trúc sư đến tận nơi đo đạc, chụp hiện trạng và hỏi về thói quen sinh hoạt của gia đình. Miễn phí trong nội thành.",
  },
  {
    title: "Thiết kế",
    body: "Bạn nhận mặt bằng bố trí và phối cảnh 3D, được chỉnh sửa đến khi ưng ý, kèm dự toán chi tiết.",
  },
  {
    title: "Sản xuất & thi công",
    body: "Đồ gỗ được làm tại xưởng của DoTiHome trong khi đội thi công hoàn thiện trần, sàn, điện tại công trình.",
  },
  {
    title: "Bàn giao",
    body: "Nghiệm thu từng hạng mục, vệ sinh công nghiệp, bàn giao kèm sổ bảo hành và hướng dẫn bảo quản gỗ.",
  },
];
