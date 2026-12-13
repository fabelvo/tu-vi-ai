/**
 * Thiên Can, Địa Chi, Ngũ Hành, Nạp Âm và các hàm an sao cốt lõi
 * Port 1:1 từ lasotuvi/AmDuong.py (doanguyen/lasotuvi)
 */

import { S2L, L2S, jdFromDate } from "./lichHND.ts";

export interface ThienCanInfo {
  id: number;
  chuCaiDau: string | null;
  tenCan: string;
  nguHanh: string | null;
  nguHanhID: number | null;
  vitriDiaBan: number;
  amDuong: number;
}

export interface DiaChiInfo {
  id: number;
  tenChi: string;
  tenHanh: string;
  menhChu?: string;
  thanChu?: string;
  amDuong: number;
}

export interface NguHanhInfo {
  id: number;
  tenHanh: string;
  cuc: number;
  tenCuc: string;
  css: string;
}

export const thienCan: ThienCanInfo[] = [
  { id: 0, chuCaiDau: null, tenCan: "", nguHanh: null, nguHanhID: null, vitriDiaBan: 0, amDuong: 0 },
  { id: 1, chuCaiDau: "G", tenCan: "Giáp", nguHanh: "M", nguHanhID: 2, vitriDiaBan: 3, amDuong: 1 },
  { id: 2, chuCaiDau: "A", tenCan: "Ất", nguHanh: "M", nguHanhID: 2, vitriDiaBan: 4, amDuong: -1 },
  { id: 3, chuCaiDau: "B", tenCan: "Bính", nguHanh: "H", nguHanhID: 4, vitriDiaBan: 6, amDuong: 1 },
  { id: 4, chuCaiDau: "D", tenCan: "Đinh", nguHanh: "H", nguHanhID: 4, vitriDiaBan: 7, amDuong: -1 },
  { id: 5, chuCaiDau: "M", tenCan: "Mậu", nguHanh: "O", nguHanhID: 5, vitriDiaBan: 6, amDuong: 1 },
  { id: 6, chuCaiDau: "K", tenCan: "Kỷ", nguHanh: "O", nguHanhID: 5, vitriDiaBan: 7, amDuong: -1 },
  { id: 7, chuCaiDau: "C", tenCan: "Canh", nguHanh: "K", nguHanhID: 1, vitriDiaBan: 9, amDuong: 1 },
  { id: 8, chuCaiDau: "T", tenCan: "Tân", nguHanh: "K", nguHanhID: 1, vitriDiaBan: 10, amDuong: -1 },
  { id: 9, chuCaiDau: "N", tenCan: "Nhâm", nguHanh: "T", nguHanhID: 3, vitriDiaBan: 12, amDuong: 1 },
  { id: 10, chuCaiDau: "Q", tenCan: "Quý", nguHanh: "T", nguHanhID: 3, vitriDiaBan: 1, amDuong: -1 },
];

export const diaChi: DiaChiInfo[] = [
  { id: 0, tenChi: "", tenHanh: "", amDuong: 0 },
  { id: 1, tenChi: "Tý", tenHanh: "T", menhChu: "Tham lang", thanChu: "Linh tinh", amDuong: 1 },
  { id: 2, tenChi: "Sửu", tenHanh: "O", menhChu: "Cự môn", thanChu: "Thiên tướng", amDuong: -1 },
  { id: 3, tenChi: "Dần", tenHanh: "M", menhChu: "Lộc tồn", thanChu: "Thiên lương", amDuong: 1 },
  { id: 4, tenChi: "Mão", tenHanh: "M", menhChu: "Văn khúc", thanChu: "Thiên đồng", amDuong: -1 },
  { id: 5, tenChi: "Thìn", tenHanh: "O", menhChu: "Liêm trinh", thanChu: "Văn xương", amDuong: 1 },
  { id: 6, tenChi: "Tỵ", tenHanh: "H", menhChu: "Vũ khúc", thanChu: "Thiên cơ", amDuong: -1 },
  { id: 7, tenChi: "Ngọ", tenHanh: "H", menhChu: "Phá quân", thanChu: "Hỏa tinh", amDuong: 1 },
  { id: 8, tenChi: "Mùi", tenHanh: "O", menhChu: "Vũ khúc", thanChu: "Thiên tướng", amDuong: -1 },
  { id: 9, tenChi: "Thân", tenHanh: "K", menhChu: "Liêm trinh", thanChu: "Thiên lương", amDuong: 1 },
  { id: 10, tenChi: "Dậu", tenHanh: "K", menhChu: "Văn khúc", thanChu: "Thiên đồng", amDuong: -1 },
  { id: 11, tenChi: "Tuất", tenHanh: "O", menhChu: "Lộc tồn", thanChu: "Văn xương", amDuong: 1 },
  { id: 12, tenChi: "Hợi", tenHanh: "T", menhChu: "Cự môn", thanChu: "Thiên cơ", amDuong: -1 },
];

/** Python-compatible positive modulo */
function pyMod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

export function ngayThangNam(
  nn: number,
  tt: number,
  nnnn: number,
  duongLich = true,
  timeZone = 7
): [number, number, number, number] {
  const thangNhuan = 0;
  if (nn > 0 && nn < 32 && tt < 13 && tt > 0) {
    if (duongLich) {
      return S2L(nn, tt, nnnn, timeZone);
    }
    return [nn, tt, nnnn, thangNhuan];
  }
  throw new Error("Ngày, tháng, năm không chính xác.");
}

export function canChiNgay(
  nn: number,
  tt: number,
  nnnn: number,
  duongLich = true,
  timeZone = 7,
  thangNhuan = 0
): [number, number] {
  let d = nn;
  let m = tt;
  let y = nnnn;
  if (!duongLich) {
    [d, m, y] = L2S(nn, tt, nnnn, thangNhuan, timeZone);
  }
  const jd = jdFromDate(d, m, y);
  const canNgay = pyMod(jd + 9, 10) + 1;
  const chiNgay = pyMod(jd + 1, 12) + 1;
  return [canNgay, chiNgay];
}

export function ngayThangNamCanChi(
  nn: number,
  tt: number,
  nnnn: number,
  duongLich = true,
  timeZone = 7
): [number, number, number] {
  let m = tt;
  let y = nnnn;
  if (duongLich) {
    const converted = ngayThangNam(nn, tt, nnnn, true, timeZone);
    m = converted[1];
    y = converted[2];
  }
  const canThang = pyMod(y * 12 + m + 3, 10) + 1;
  const canNamSinh = pyMod(y + 6, 10) + 1;
  const chiNam = pyMod(y + 8, 12) + 1;
  return [canThang, canNamSinh, chiNam];
}

export function nguHanh(tenHanh: string): NguHanhInfo {
  if (tenHanh === "Kim" || tenHanh === "K") {
    return { id: 1, tenHanh: "Kim", cuc: 4, tenCuc: "Kim tứ Cục", css: "hanhKim" };
  }
  if (tenHanh === "Moc" || tenHanh === "M") {
    return { id: 2, tenHanh: "Mộc", cuc: 3, tenCuc: "Mộc tam Cục", css: "hanhMoc" };
  }
  if (tenHanh === "Thuy" || tenHanh === "T") {
    return { id: 3, tenHanh: "Thủy", cuc: 2, tenCuc: "Thủy nhị Cục", css: "hanhThuy" };
  }
  if (tenHanh === "Hoa" || tenHanh === "H") {
    return { id: 4, tenHanh: "Hỏa", cuc: 6, tenCuc: "Hỏa lục Cục", css: "hanhHoa" };
  }
  if (tenHanh === "Tho" || tenHanh === "O") {
    return { id: 5, tenHanh: "Thổ", cuc: 5, tenCuc: "Thổ ngũ Cục", css: "hanhTho" };
  }
  throw new Error("Tên Hành phải thuộc Kim (K), Mộc (M), Thủy (T), Hỏa (H) hoặc Thổ (O)");
}

/**
 * Trả về quan hệ sinh khắc giữa hanh1 và hanh2:
 * 'hoa' (0), 'sinh' (1), 'khac' (-1), 'duoc_sinh' (1j), 'bi_khac' (-1j)
 */
export type QuanHeSinhKhac = "hoa" | "sinh" | "khac" | "duoc_sinh" | "bi_khac";

export function sinhKhac(hanh1: number, hanh2: number): QuanHeSinhKhac {
  const matran: (QuanHeSinhKhac | null)[][] = [
    [null, null, null, null, null, null],
    [null, "hoa", "khac", "sinh", "bi_khac", "duoc_sinh"],
    [null, "bi_khac", "hoa", "duoc_sinh", "sinh", "khac"],
    [null, "duoc_sinh", "sinh", "hoa", "sinh", "bi_khac"],
    [null, "khac", "duoc_sinh", "bi_khac", "hoa", "sinh"],
    [null, "sinh", "bi_khac", "khac", "duoc_sinh", "hoa"],
  ];
  return matran[hanh1][hanh2] ?? "hoa";
}

const BAN_MENH: Record<string, string> = {
  K1: "Hải Trung Kim",
  T1: "Giáng Hạ Thủy",
  H1: "Tích Lịch Hỏa",
  O1: "Bích Thượng Thổ",
  M1: "Tang Đố Mộc",
  T2: "Đại Khê Thủy",
  H2: "Lư Trung Hỏa",
  O2: "Thành Đầu Thổ",
  M2: "Tòng Bá Mộc",
  K2: "Kim Bạch Kim",
  H3: "Phú Đăng Hỏa",
  O3: "Sa Trung Thổ",
  M3: "Đại Lâm Mộc",
  K3: "Bạch Lạp Kim",
  T3: "Trường Lưu Thủy",
  K4: "Sa Trung Kim",
  T4: "Thiên Hà Thủy",
  H4: "Thiên Thượng Hỏa",
  O4: "Lộ Bàn Thổ",
  M4: "Dương Liễu Mộc",
  T5: "Tuyền Trung Thủy",
  H5: "Sơn Hạ Hỏa",
  O5: "Đại Trạch Thổ",
  M5: "Thạch Lựu Mộc",
  K5: "Kiếm Phong Kim",
  H6: "Sơn Đầu Hỏa",
  O6: "Ốc Thượng Thổ",
  M6: "Bình Địa Mộc",
  K6: "Xoa Xuyến Kim",
  T6: "Đại Hải Thủy",
};

const MATRAN_NAP_AM: (string | false)[][] = [
  ["0", "G", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "N", "Q"],
  ["1", "K1", false, "T1", false, "H1", false, "O1", false, "M1", false],
  ["2", false, "K1", false, "T1", false, "H1", false, "O1", false, "M1"],
  ["3", "T2", false, "H2", false, "O2", false, "M2", false, "K2", false],
  ["4", false, "T2", false, "H2", false, "O2", false, "M2", false, "K2"],
  ["5", "H3", false, "O3", false, "M3", false, "K3", false, "T3", false],
  ["6", false, "H3", false, "O3", false, "M3", false, "K3", false, "T3"],
  ["7", "K4", false, "T4", false, "H4", false, "O4", false, "M4", false],
  ["8", false, "K4", false, "T4", false, "H4", false, "O4", false, "M4"],
  ["9", "T5", false, "H5", false, "O5", false, "M5", false, "K5", false],
  ["10", false, "T5", false, "H5", false, "O5", false, "M5", false, "K5"],
  ["11", "H6", false, "O6", false, "M6", false, "K6", false, "T6", false],
  ["12", false, "H6", false, "O6", false, "M6", false, "K6", false, "T6"],
];

export function nguHanhNapAm(
  chi: number,
  can: number,
  xuatBanMenh = false
): string {
  const nh = MATRAN_NAP_AM[chi]?.[can];
  if (typeof nh === "string" && ["K", "M", "T", "H", "O"].includes(nh[0])) {
    return xuatBanMenh ? BAN_MENH[nh] : nh[0];
  }
  throw new Error(`Không tra được Ngũ Hành Nạp Âm cho chi=${chi}, can=${can}`);
}

export function dichCung(cungBanDau: number, ...args: number[]): number {
  let cungSauKhiDich = Math.trunc(cungBanDau);
  for (const soCungDich of args) {
    cungSauKhiDich += Math.trunc(soCungDich);
  }
  const mod = pyMod(cungSauKhiDich, 12);
  return mod === 0 ? 12 : mod;
}

export function khoangCachCung(cung1: number, cung2: number, chieu = 1): number {
  if (chieu === 1) {
    return pyMod(cung1 - cung2 + 12, 12);
  }
  return pyMod(cung2 - cung1 + 12, 12);
}

export function timCuc(viTriCungMenhTrenDiaBan: number, canNamSinh: number): string {
  const canThangGieng = pyMod(canNamSinh * 2 + 1, 10);
  let canThangMenh = pyMod(
    pyMod(viTriCungMenhTrenDiaBan - 3, 12) + canThangGieng,
    10
  );
  if (canThangMenh === 0) {
    canThangMenh = 10;
  }
  return nguHanhNapAm(viTriCungMenhTrenDiaBan, canThangMenh);
}

export function timTuVi(cuc: number, ngaySinhAmLich: number): number {
  let cungDan = 3;
  const cucBanDau = cuc;
  if (![2, 3, 4, 5, 6].includes(cuc)) {
    throw new Error("Số cục phải là 2, 3, 4, 5, 6");
  }
  let cur = cuc;
  while (cur < ngaySinhAmLich) {
    cur += cucBanDau;
    cungDan += 1;
  }
  let saiLech = cur - ngaySinhAmLich;
  if (pyMod(saiLech, 2) === 1) {
    saiLech = -saiLech;
  }
  return dichCung(cungDan, saiLech);
}

export function timTrangSinh(cucSo: number): number {
  if (cucSo === 6) return 3;
  if (cucSo === 4) return 6;
  if (cucSo === 2 || cucSo === 5) return 9;
  if (cucSo === 3) return 12;
  throw new Error("Không tìm được cung an sao Trường sinh");
}

export function timHoaLinh(
  chiNamSinh: number,
  gioSinh: number,
  gioiTinh: number,
  amDuongNamSinh: number
): [number, number] {
  let khoiCungHoaTinh: number;
  let khoiCungLinhTinh: number;
  if ([3, 7, 11].includes(chiNamSinh)) {
    khoiCungHoaTinh = 2;
    khoiCungLinhTinh = 4;
  } else if ([1, 5, 9].includes(chiNamSinh)) {
    khoiCungHoaTinh = 3;
    khoiCungLinhTinh = 11;
  } else if ([6, 10, 2].includes(chiNamSinh)) {
    khoiCungHoaTinh = 11;
    khoiCungLinhTinh = 4;
  } else if ([12, 4, 8].includes(chiNamSinh)) {
    khoiCungHoaTinh = 10;
    khoiCungLinhTinh = 11;
  } else {
    throw new Error("Không thể khởi cung tìm Hỏa-Linh");
  }

  let viTriHoaTinh: number;
  let viTriLinhTinh: number;
  if (gioiTinh * amDuongNamSinh === -1) {
    viTriHoaTinh = dichCung(khoiCungHoaTinh + 1, -gioSinh);
    viTriLinhTinh = dichCung(khoiCungLinhTinh - 1, gioSinh);
  } else {
    viTriHoaTinh = dichCung(khoiCungHoaTinh - 1, gioSinh);
    viTriLinhTinh = dichCung(khoiCungLinhTinh + 1, -gioSinh);
  }
  return [viTriHoaTinh, viTriLinhTinh];
}

export function timThienKhoi(canNam: number): number {
  const khoiViet = [0, 2, 1, 12, 10, 8, 1, 8, 7, 6, 4];
  const res = khoiViet[canNam];
  if (!res) throw new Error("Không tìm được vị trí Khôi-Việt");
  return res;
}

export function timThienQuanThienPhuc(canNam: number): [number, number] {
  const thienQuan = [0, 8, 5, 6, 3, 4, 10, 12, 10, 11, 7];
  const thienPhuc = [0, 10, 9, 1, 12, 4, 3, 7, 6, 7, 6];
  if (!thienQuan[canNam] || !thienPhuc[canNam]) {
    throw new Error("Không tìm được Quan-Phúc");
  }
  return [thienQuan[canNam], thienPhuc[canNam]];
}

export function timCoThan(chiNam: number): number {
  if ([12, 1, 2].includes(chiNam)) return 3;
  if ([3, 4, 5].includes(chiNam)) return 6;
  if ([6, 7, 8].includes(chiNam)) return 9;
  return 12;
}

export function timThienMa(chiNam: number): number {
  const demNghich = pyMod(chiNam, 4);
  if (demNghich === 1) return 3;
  if (demNghich === 2) return 12;
  if (demNghich === 3) return 9;
  return 6;
}

export function timPhaToai(chiNam: number): number {
  const demNghich = pyMod(chiNam, 3);
  if (demNghich === 0) return 6;
  if (demNghich === 1) return 10;
  return 2;
}

export function timTriet(canNam: number): [number, number] {
  if ([1, 6].includes(canNam)) return [9, 10];
  if ([2, 7].includes(canNam)) return [7, 8];
  if ([3, 8].includes(canNam)) return [5, 6];
  if ([4, 9].includes(canNam)) return [3, 4];
  if ([5, 10].includes(canNam)) return [1, 2];
  throw new Error("Không tìm được Triệt");
}

export function timLuuTru(canNam: number): [number, number] {
  const maTranLuuHa = [0, 10, 11, 8, 5, 6, 7, 9, 4, 12, 3];
  const maTranThienTru = [0, 6, 7, 1, 6, 7, 9, 3, 7, 10, 11];
  if (!maTranLuuHa[canNam] || !maTranThienTru[canNam]) {
    throw new Error("Không tìm được Lưu - Trù");
  }
  return [maTranLuuHa[canNam], maTranThienTru[canNam]];
}
