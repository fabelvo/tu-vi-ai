/**
 * Danh sách 110 sao trong Tử Vi Đẩu Số
 * Port 1:1 từ lasotuvi/Sao.py (doanguyen/lasotuvi)
 * Mỗi lần gọi taoSao() trả về object mới để hoàn toàn stateless.
 */

import { nguHanh } from "./amDuong.ts";

export interface SaoItem {
  saoID: number;
  saoTen: string;
  saoNguHanh: string;
  saoLoai: number;
  saoPhuongVi: string;
  saoAmDuong: number | string;
  vongTrangSinh: number;
  cssSao: string;
  saoDacTinh: string | null;
}

interface SaoDef {
  id: number;
  ten: string;
  nguHanh: string;
  loai: number;
  phuongVi: string;
  amDuong: number | string;
  vongTrangSinh: number;
}

function def(
  id: number,
  ten: string,
  hanh: string,
  loai = 2,
  phuongVi = "",
  amDuong: number | string = "",
  vongTrangSinh = 0
): SaoDef {
  return { id, ten, nguHanh: hanh, loai, phuongVi, amDuong, vongTrangSinh };
}

export function taoSao(d: SaoDef): SaoItem {
  return {
    saoID: d.id,
    saoTen: d.ten,
    saoNguHanh: d.nguHanh,
    saoLoai: d.loai,
    saoPhuongVi: d.phuongVi,
    saoAmDuong: d.amDuong,
    vongTrangSinh: d.vongTrangSinh,
    cssSao: nguHanh(d.nguHanh).css,
    saoDacTinh: null,
  };
}

export const SAO = {
  // Tử vi tinh hệ
  saoTuVi: def(1, "Tử vi", "O", 1, "Đế tinh", 1, 0),
  saoLiemTrinh: def(2, "Liêm trinh", "H", 1, "Bắc đẩu tinh", 1, 0),
  saoThienDong: def(3, "Thiên đồng", "T", 1, "Bắc đẩu tinh", 1, 0),
  saoVuKhuc: def(4, "Vũ khúc", "K", 1, "Bắc đẩu tinh", -1, 0),
  saoThaiDuong: def(5, "Thái Dương", "H", 1, "Nam đẩu tinh", 1, 0),
  saoThienCo: def(6, "Thiên cơ", "M", 1, "Nam đẩu tinh", -1, 0),

  // Thiên phủ tinh hệ
  saoThienPhu: def(7, "Thiên phủ", "O", 1, "Nam đẩu tinh", 1, 0),
  saoThaiAm: def(8, "Thái âm", "T", 1, "Bắc đẩu tinh", -1, 0),
  saoThamLang: def(9, "Tham lang", "T", 1, "Bắc đẩu tinh", -1, 0),
  saoCuMon: def(10, "Cự môn", "T", 1, "Bắc đẩu tinh", -1, 0),
  saoThienTuong: def(11, "Thiên tướng", "T", 1, "Nam đẩu tinh", 1, 0),
  saoThienLuong: def(12, "Thiên lương", "M", 1, "Nam đẩu tinh", -1, 0),
  saoThatSat: def(13, "Thất sát", "K", 1, "Nam đẩu tinh", 1, 0),
  saoPhaQuan: def(14, "Phá quân", "T", 1, "Bắc đẩu tinh", -1, 0),

  // Vòng Địa chi - Thái tuế
  saoThaiTue: def(15, "Thái tuế", "H", 15, "", 0),
  saoThieuDuong: def(16, "Thiếu dương", "H", 5),
  saoTangMon: def(17, "Tang môn", "M", 12),
  saoThieuAm: def(18, "Thiếu âm", "T", 5),
  saoQuanPhu3: def(19, "Quan phù", "H", 12),
  saoTuPhu: def(20, "Tử phù", "K", 12),
  saoTuePha: def(21, "Tuế phá", "H", 12),
  saoLongDuc: def(22, "Long đức", "T", 5),
  saoBachHo: def(23, "Bạch hổ", "K", 12),
  saoPhucDuc: def(24, "Phúc đức", "O", 5),
  saoDieuKhach: def(25, "Điếu khách", "H", 12),
  saoTrucPhu: def(26, "Trực phù", "K", 16),

  // Vòng Thiên can - Lộc tồn
  saoLocTon: def(27, "Lộc tồn", "O", 3, "Bắc đẩu tinh"),
  saoBacSy: def(109, "Bác sỹ", "T", 5),
  saoLucSi: def(28, "Lực sĩ", "H", 2),
  saoThanhLong: def(29, "Thanh long", "T", 5),
  saoTieuHao: def(30, "Tiểu hao", "H", 12),
  saoTuongQuan: def(31, "Tướng quân", "M", 4),
  saoTauThu: def(32, "Tấu thư", "K", 3),
  saoPhiLiem: def(33, "Phi liêm", "H", 2),
  saoHyThan: def(34, "Hỷ thần", "H", 5),
  saoBenhPhu: def(35, "Bệnh phù", "O", 12),
  saoDaiHao: def(36, "Đại hao", "H", 12),
  saoPhucBinh: def(37, "Phục binh", "H", 13),
  saoQuanPhu2: def(38, "Quan phù", "H", 12),

  // Vòng Tràng sinh
  saoTrangSinh: def(39, "Tràng sinh", "T", 5, "", "", 1),
  saoMocDuc: def(40, "Mộc dục", "T", 14, "", "", 1),
  saoQuanDoi: def(41, "Quan đới", "K", 4, "", "", 1),
  saoLamQuan: def(42, "Lâm quan", "K", 7, "", "", 1),
  saoDeVuong: def(43, "Đế vượng", "K", 5, "", "", 1),
  saoSuy: def(44, "Suy", "T", 12, "", "", 1),
  saoBenh: def(45, "Bệnh", "H", 12, "", "", 1),
  saoTu: def(46, "Tử", "H", 12, "", "", 1),
  saoMo: def(47, "Mộ", "O", 2, "", "", 1),
  saoTuyet: def(48, "Tuyệt", "O", 12, "", "", 1),
  saoThai: def(49, "Thai", "O", 14, "", "", 1),
  saoDuong: def(50, "Dưỡng", "M", 2, "", "", 1),

  // Lục sát
  saoDaLa: def(51, "Đà la", "K", 11),
  saoKinhDuong: def(52, "Kình dương", "K", 11),
  saoDiaKhong: def(53, "Địa không", "H", 11),
  saoDiaKiep: def(54, "Địa kiếp", "H", 11),
  saoLinhTinh: def(55, "Linh tinh", "H", 11),
  saoHoaTinh: def(56, "Hỏa tinh", "H", 11),

  // Sao Âm Dương / Cát tinh
  saoVanXuong: def(57, "Văn xương", "K", 6),
  saoVanKhuc: def(58, "Văn Khúc", "T", 6),
  saoThienKhoi: def(59, "Thiên khôi", "H", 6),
  saoThienViet: def(60, "Thiên việt", "H", 6),
  saoTaPhu: def(61, "Tả phù", "O", 2),
  saoHuuBat: def(62, "Hữu bật", "O", 2),
  saoLongTri: def(63, "Long trì", "T", 3),
  saoPhuongCac: def(64, "Phượng các", "O", 3),
  saoTamThai: def(65, "Tam thai", "M", 7),
  saoBatToa: def(66, "Bát tọa", "T", 7),
  saoAnQuang: def(67, "Ân quang", "M", 3),
  saoThienQuy: def(68, "Thiên quý", "O", 3),

  // Sao đôi khác
  saoThienKhoc: def(69, "Thiên khốc", "T", 12),
  saoThienHu: def(70, "Thiên hư", "T", 12),
  saoThienDuc: def(71, "Thiên đức", "H", 5),
  saoNguyetDuc: def(72, "Nguyệt đức", "H", 5),
  saoThienHinh: def(73, "Thiên hình", "H", 15),
  saoThienRieu: def(74, "Thiên riêu", "T", 13),
  saoThienY: def(75, "Thiên y", "T", 5),
  saoQuocAn: def(76, "Quốc ấn", "O", 6),
  saoDuongPhu: def(77, "Đường phù", "M", 4),
  saoDaoHoa: def(78, "Đào hoa", "M", 8),
  saoHongLoan: def(79, "Hồng loan", "T", 8),
  saoThienHy: def(80, "Thiên hỷ", "T", 5),
  saoThienGiai: def(81, "Thiên giải", "H", 5),
  saoDiaGiai: def(82, "Địa giải", "O", 5),
  saoGiaiThan: def(83, "Giải thần", "M", 5),
  saoThaiPhu: def(84, "Thai phụ", "K", 6),
  saoPhongCao: def(85, "Phong cáo", "O", 4),
  saoThienTai: def(86, "Thiên tài", "O", 2),
  saoThienTho: def(87, "Thiên thọ", "O", 5),
  saoThienThuong: def(88, "Thiên thương", "O", 12),
  saoThienSu: def(89, "Thiên sứ", "T", 12),
  saoThienLa: def(90, "Thiên la", "O", 12),
  saoDiaVong: def(91, "Địa võng", "O", 12),
  saoHoaKhoa: def(92, "Hóa khoa", "T", 5),
  saoHoaQuyen: def(93, "Hóa quyền", "T", 4),
  saoHoaLoc: def(94, "Hóa lộc", "M", 3),
  saoHoaKy: def(95, "Hóa kỵ", "T", 13),
  saoCoThan: def(96, "Cô thần", "O", 13),
  saoQuaTu: def(97, "Quả tú", "O", 13),
  saoThienMa: def(98, "Thiên mã", "H", 3),
  saoPhaToai: def(99, "Phá toái", "H", 12),
  saoThienQuan: def(100, "Thiên quan", "H", 5),
  saoThienPhuc: def(101, "Thiên phúc", "H", 5),
  saoLuuHa: def(102, "Lưu hà", "T", 12),
  saoThienTru: def(103, "Thiên trù", "O", 5),
  saoKiepSat: def(104, "Kiếp sát", "H", 11),
  saoHoaCai: def(105, "Hoa cái", "K", 14),
  saoVanTinh: def(106, "Văn tinh", "H", 6),
  saoDauQuan: def(107, "Đẩu quân", "H", 5),
  saoThienKhong: def(108, "Thiên không", "T", 11),
} as const;

export type SaoDefType = (typeof SAO)[keyof typeof SAO];
