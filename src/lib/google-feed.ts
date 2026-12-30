/**
 * Thông tin riêng cho Google Mua sắm (nguồn /google-merchant.xml), không hiện trên website.
 *
 * Google xếp sản phẩm theo từ khóa khách gõ, nên tên gửi Google nên có: loại sản phẩm + đặc điểm khách hay tìm
 * (kích thước, công dụng, chất liệu) + thương hiệu. Tên trên website giữ nguyên, sửa ở /admin như cũ.
 *
 * Mỗi mục gắn với đường dẫn (slug) của sản phẩm. Đổi slug trong /admin thì mục đó thôi áp dụng,
 * sản phẩm vẫn lên Google với tên và mô tả từ /admin. Chỉ ghi thông tin có thật trong dữ liệu sản phẩm.
 *
 * Không import gì, để file này chạy thử được riêng bằng Node.
 */

export type GoogleDetail = { section: string; name: string; value: string };

export type GoogleListing = {
  /** Tên gửi Google, tối đa 150 ký tự; khoảng 70 ký tự đầu là phần Google hiện rõ nhất. */
  title: string;
  /** Câu mở đầu mô tả, có từ khóa chính và từ đồng nghĩa khách hay gõ. Phần mô tả trong /admin nối phía sau. */
  intro: string;
  /** product_highlight: các ý ngắn Google hiện dưới sản phẩm (mỗi ý tối đa 150 ký tự). */
  highlights: string[];
  /** product_detail: bảng thông số. */
  details: GoogleDetail[];
  /** google_product_category, mã trong danh mục sản phẩm của Google. */
  googleCategory: number;
  /** product_type: phân loại của cửa hàng, cấp lớn đến nhỏ, ngăn bằng " > ". */
  productType: string;
};

type Variant = { size: string | null };

const BRAND = "DoTiHome";

/** "Dài 83 cm" -> "83 cm" */
const sizeOnly = (size: string | null) => (size ?? "").replace(/^dài\s*/i, "").trim();

/** Mã trong danh mục sản phẩm của Google (Google product taxonomy). */
export const GOOGLE_CATEGORY = {
  diningTable: 4355, // Furniture > Tables > Kitchen & Dining Room Tables
  desk: 4191, // Furniture > Office Furniture > Desks
  tvStand: 457, // Furniture > Entertainment Centers & TV Stands
  foldingChair: 3358, // Furniture > Chairs > Folding Chairs & Stools
} as const;

const listings: Record<string, (v: Variant) => GoogleListing> = {
  "ban-an-gap-gon": () => ({
    title: `Bàn ăn gấp gọn thông minh cho chung cư, mở rộng 70x140 cm, gấp thành tủ sâu 22 cm - ${BRAND}`,
    intro:
      "Bàn ăn gấp gọn thông minh cho chung cư, căn hộ nhỏ: mặt bàn 70 x 70 cm mở rộng thành bàn ăn 70 x 140 cm, gấp lại thành chiếc tủ nhỏ chỉ sâu 22 cm.",
    highlights: [
      "Mở rộng từ 70 x 70 cm thành bàn ăn 70 x 140 cm",
      "Gấp lại thành tủ nhỏ chỉ sâu 22 cm, tiết kiệm diện tích",
      "Mặt bàn MDF phủ melamine chống thấm nước, dễ lau chùi",
      "Ngăn chứa phía trên để đồ dùng, gia vị",
      "Ba màu: trắng, gỗ sồi, gỗ óc chó",
      `Cất vừa ghế gỗ gấp gọn ${BRAND} bên trong (ghế bán riêng)`,
      "Bảo hành 12 tháng",
    ],
    details: [
      { section: "Kích thước", name: "Mặt bàn khi gấp", value: "70 x 70 cm" },
      { section: "Kích thước", name: "Mặt bàn khi mở", value: "70 x 140 cm" },
      { section: "Kích thước", name: "Chiều cao", value: "75 cm" },
      { section: "Kích thước", name: "Độ sâu khi gấp", value: "22 cm" },
      { section: "Chất liệu", name: "Mặt bàn", value: "MDF phủ melamine chống thấm nước" },
      { section: "Bảo hành", name: "Thời gian", value: "12 tháng" },
    ],
    googleCategory: GOOGLE_CATEGORY.diningTable,
    productType: "Nội thất > Bàn > Bàn ăn gấp gọn",
  }),

  "ban-hoc-ban-lam-viec-gap-gon": ({ size }) => {
    const length = sizeOnly(size);
    const dims = length === "83 cm" ? "83 x 54 x 76 cm" : length === "103 cm" ? "103 x 54 x 76 cm" : null;
    return {
      title: `Bàn học, bàn làm việc gấp gọn thông minh${length ? ` dài ${length}` : ""}, có ngăn để sách, MDF kháng ẩm - ${BRAND}`,
      intro:
        "Bàn học, bàn làm việc gấp gọn thông minh cho phòng nhỏ: mở ra là góc học tập, làm việc rộng rãi, gấp phẳng lại chỉ chiếm khoảng 0,2 m² sàn nhà.",
      highlights: [
        "Gấp phẳng gọn, chỉ chiếm khoảng 0,2 m² sàn nhà",
        "Hai cỡ: dài 83 cm và dài 103 cm, cao 76 cm",
        "Có ngăn để sách",
        "MDF kháng ẩm phủ melamine, cạnh bàn bo cong an toàn cho trẻ em",
        "Màu trắng hoặc gỗ sồi",
      ],
      details: [
        ...(dims ? [{ section: "Kích thước", name: "Dài x rộng x cao", value: dims }] : []),
        { section: "Kích thước", name: "Bề rộng khi gấp", value: "25 cm" },
        { section: "Chất liệu", name: "Mặt và khung bàn", value: "MDF kháng ẩm phủ melamine" },
        { section: "Lắp đặt", name: "Lắp ráp", value: "Bàn dạng lắp ráp, có hướng dẫn kèm theo" },
      ],
      googleCategory: GOOGLE_CATEGORY.desk,
      productType: "Nội thất > Bàn > Bàn học, bàn làm việc gấp gọn",
    };
  },

  "ke-tivi-ket-hop-ban-lam-viec-xoay-360": () => ({
    title: `Kệ tivi kết hợp bàn làm việc xoay 360 độ, có bánh xe, 2 ngăn kệ, 2 tủ kín, gỗ sồi phối trắng - ${BRAND}`,
    intro:
      "Kệ tivi đa năng kết hợp bàn làm việc: xoay mặt bàn 360 độ là có ngay chỗ làm việc, gọn cho phòng khách và căn hộ nhỏ.",
    highlights: [
      "Mặt bàn xoay 360 độ, xoay ra là thành bàn làm việc",
      "Phần bàn mở rộng có bánh xe, xoay và di chuyển êm",
      "Hai ngăn kệ mở và hai khoang tủ kín",
      "Màu gỗ sồi phối trắng",
    ],
    details: [{ section: "Thiết kế", name: "Ngăn chứa", value: "2 ngăn kệ mở, 2 khoang tủ kín" }],
    googleCategory: GOOGLE_CATEGORY.tvStand,
    productType: "Nội thất > Tủ & kệ > Kệ tivi kết hợp bàn làm việc",
  }),

  "ghe-go-gap-gon-thong-minh": () => ({
    title: `Ghế gỗ gấp gọn thông minh có tựa lưng, gấp mỏng 2 cm, chịu tải 70 kg, màu trắng, gỗ sồi - ${BRAND}`,
    intro:
      "Ghế gỗ gấp gọn (ghế xếp gỗ) có tựa lưng, gấp lại chỉ trong vài giây và mỏng khoảng 2 cm, dùng trong nhà, góc học tập, quán cà phê, homestay, văn phòng hay mang đi dã ngoại.",
    highlights: [
      "Gấp lại chỉ mỏng khoảng 2 cm, cất gọn khi không dùng",
      "Chịu tải 70 kg",
      "Gỗ plywood phủ melamine",
      `Cất vừa bên trong bàn ăn gấp gọn ${BRAND}`,
      "Màu trắng hoặc gỗ sồi",
    ],
    details: [
      { section: "Kích thước", name: "Chiều cao tựa lưng", value: "61 cm" },
      { section: "Kích thước", name: "Mặt ghế cách sàn", value: "42 cm" },
      { section: "Kích thước", name: "Bề rộng", value: "30 cm" },
      { section: "Kích thước", name: "Khi gấp", value: "71 x 50 x 2 cm" },
      { section: "Chất liệu", name: "Thân ghế", value: "Gỗ plywood phủ melamine" },
      { section: "Tải trọng", name: "Tối đa", value: "70 kg" },
    ],
    googleCategory: GOOGLE_CATEGORY.foldingChair,
    productType: "Nội thất > Ghế > Ghế gấp gọn",
  }),

  "ghe-gap-gon-da-nang-day-dai": () => ({
    title: `Ghế gấp gọn đa năng dây đai da, chân chữ A, cao 76 cm, gấp dày 10 cm, màu trắng, gỗ sồi - ${BRAND}`,
    intro:
      "Ghế gấp gọn đa năng (ghế xếp) với dây đai da vừa làm tựa lưng vừa làm quai xách, gập lại chỉ dày 10 cm.",
    highlights: [
      "Dây đai da vừa làm tựa lưng vừa làm quai xách",
      "Gập lại chỉ dày 10 cm",
      "Chân chữ A",
      "Gỗ plywood phủ melamine",
      "Màu trắng hoặc gỗ sồi",
    ],
    details: [
      { section: "Kích thước", name: "Chiều cao", value: "76 cm" },
      { section: "Kích thước", name: "Mặt ghế cách sàn", value: "45 cm" },
      { section: "Kích thước", name: "Khoảng cách hai chân", value: "59 cm" },
      { section: "Kích thước", name: "Khi gấp", value: "dày 10 cm" },
      { section: "Chất liệu", name: "Thân ghế", value: "Gỗ plywood phủ melamine, dây đai da" },
    ],
    googleCategory: GOOGLE_CATEGORY.foldingChair,
    productType: "Nội thất > Ghế > Ghế gấp gọn",
  }),
};

export function googleListing(slug: string, variant: Variant): GoogleListing | null {
  const make = listings[slug];
  return make ? make(variant) : null;
}

export const googleListingSlugs = Object.keys(listings);
