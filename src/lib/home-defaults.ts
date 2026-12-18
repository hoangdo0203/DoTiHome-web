import { formatVnd } from "@/lib/format";
import { img } from "@/lib/images";
import { site } from "@/lib/site";

/**
 * Kiểu dữ liệu và nội dung mặc định của trang chủ (dùng được ở cả client).
 * Admin sửa trong /admin/trang-chu.
 * Ô nào admin để trống thì dùng nội dung mặc định bên dưới.
 */

export const HOME_KEY = "home";

/** Mẫu ô màu chất liệu: vân gỗ, vải… hoặc một mã màu #rrggbb. */
export const swatchPresets: Record<string, { label: string; css: string }> = {
  "go-toi": {
    label: "Vân gỗ tối",
    css: "repeating-linear-gradient(100deg,#4a2e1d 0 6px,#5b3b26 6px 11px,#6a4630 11px 14px,#553522 14px 20px)",
  },
  "go-sang": {
    label: "Vân gỗ sáng",
    css: "repeating-linear-gradient(95deg,#d8bb92 0 5px,#c9a57b 5px 9px,#e2c9a6 9px 15px,#cfae86 15px 19px)",
  },
  "vai-det": {
    label: "Vải dệt",
    css: "radial-gradient(circle at 30% 30%,#efe7da 0 2px,transparent 3px) 0 0/7px 7px,radial-gradient(circle at 70% 70%,#d9cdb9 0 2px,transparent 3px) 0 0/7px 7px,#e6dccb",
  },
  nhung: { label: "Nhung xanh", css: "linear-gradient(135deg,#55633f,#3d4a2e 55%,#2c3621)" },
};

export const swatchCss = (swatch: string) =>
  swatchPresets[swatch]?.css ?? (/^#[0-9a-f]{6}$/i.test(swatch) ? swatch : swatchPresets["go-sang"].css);

export type Material = {
  name: string;
  note: string;
  image: string;
  alt: string;
  /** Từ khóa tìm sản phẩm khi bấm "Sản phẩm dùng …" */
  query: string;
  swatch: string;
};

export type Commitment = { title: string; body: string };

export type HomeContent = {
  heroTitle: string;
  heroIntro: string;
  heroMaterialsLabel: string;
  heroPrimaryLabel: string;
  heroSecondaryLabel: string;
  materials: Material[];

  showCategories: boolean;
  categoriesTitle: string;

  showFeatured: boolean;
  featuredTitle: string;
  featuredDescription: string;

  showCommitments: boolean;
  commitments: Commitment[];

  showServices: boolean;
  servicesTitle: string;
  servicesButton: string;
  processTitle: string;

  showProjects: boolean;
  projectsTitle: string;

  showPosts: boolean;
  postsTitle: string;
};

export const defaultHome: HomeContent = {
  heroTitle: "Nội thất gỗ thật, làm cho nhà ở mỗi ngày",
  heroIntro:
    "DoTiHome bán đồ gỗ làm tại xưởng riêng và nhận thiết kế, thi công trọn gói cho căn hộ, nhà phố. Chọn một chất liệu để xem nó trông thế nào trong một căn phòng thật.",
  heroMaterialsLabel: "Chất liệu",
  heroPrimaryLabel: "Xem chi tiết",
  heroSecondaryLabel: "Đặt lịch tư vấn miễn phí",
  materials: [
    {
      name: "Gỗ óc chó",
      note: "Nâu sô-cô-la, vân uốn lượn. Dùng cho giường, kệ tivi và bàn ăn cao cấp.",
      image: img.bedroomWarm,
      alt: "Phòng ngủ với giường và tủ đầu giường gỗ óc chó tông nâu ấm",
      query: "óc chó",
      swatch: "go-toi",
    },
    {
      name: "Gỗ sồi trắng",
      note: "Sáng màu, vân thẳng, rất cứng. Hợp bàn ăn và tủ bếp cho căn hộ.",
      image: img.diningWood,
      alt: "Phòng ăn với bàn gỗ sồi sáng màu cạnh cửa sổ lớn",
      query: "sồi",
      swatch: "go-sang",
    },
    {
      name: "Vải lanh & bouclé",
      note: "Mềm, thoáng, ấm tay. Dùng cho sofa, ghế bành và đầu giường bọc nệm.",
      image: img.livingWarm,
      alt: "Phòng khách với sofa bọc vải màu be và ghế bành",
      query: "vải",
      swatch: "vai-det",
    },
    {
      name: "Nhung xanh rêu",
      note: "Mặt vải mịn, đổi sắc theo ánh sáng. Điểm nhấn cho phòng khách tông gỗ.",
      image: img.livingGreenWall,
      alt: "Phòng khách tường xanh rêu với sofa và đồ gỗ tông sáng",
      query: "nhung",
      swatch: "nhung",
    },
  ],

  showCategories: true,
  categoriesTitle: "Mua theo phòng và món đồ",

  showFeatured: true,
  featuredTitle: "Được chọn nhiều tháng này",
  featuredDescription: `Làm tại xưởng DoTiHome, giao và lắp đặt miễn phí trong nội thành cho đơn từ ${formatVnd(site.shipping.freeFrom)}.`,

  showCommitments: true,
  commitments: [
    { title: "Xưởng sản xuất riêng", body: "Đồ gỗ làm tại xưởng, kiểm soát từng mối ghép." },
    { title: "Bảo hành đến 5 năm", body: "Khung gỗ tự nhiên bảo hành 60 tháng." },
    { title: "Giao và lắp miễn phí", body: `Nội thành cho đơn từ ${formatVnd(site.shipping.freeFrom)}.` },
    { title: "Đo đạc tận nơi", body: "Khảo sát miễn phí khi đặt thiết kế hoặc đóng đồ." },
  ],

  showServices: true,
  servicesTitle: "Cần làm cả căn nhà? DoTiHome nhận từ bản vẽ đến ngày dọn vào.",
  servicesButton: "Ước tính chi phí cho nhà bạn",
  processTitle: "Quy trình làm việc",

  showProjects: true,
  projectsTitle: "Những ngôi nhà đã hoàn thiện",

  showPosts: true,
  postsTitle: "Cẩm nang trước khi làm nội thất",
};

