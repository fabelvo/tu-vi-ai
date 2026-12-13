/**
 * Hàm an toàn bộ sao lên Địa Bàn và xuất dữ liệu lá số Tử Vi đầy đủ
 * Port 1:1 từ lasotuvi/App.py (doanguyen/lasotuvi)
 */

import {
  diaChi,
  dichCung,
  ngayThangNam,
  ngayThangNamCanChi,
  nguHanh,
  thienCan,
  timCoThan,
  timCuc,
  timHoaLinh,
  timLuuTru,
  timPhaToai,
  timThienKhoi,
  timThienMa,
  timThienQuanThienPhuc,
  timTrangSinh,
  timTriet,
  timTuVi,
} from "./amDuong.ts";
import { DiaBan } from "./diaBan.ts";
import type { CungDiaBan } from "./diaBan.ts";
import { SAO } from "./sao.ts";
import { lapThienBan } from "./thienBan.ts";
import type { ThienBanInfo } from "./thienBan.ts";

export interface LaSoInput {
  ten: string;
  ngay: number;
  thang: number;
  nam: number;
  gioSinh: number; // 1 (Tý) .. 12 (Hợi)
  gioiTinh: number; // 1 (Nam) | -1 (Nữ)
  duongLich?: boolean;
  timeZone?: number;
  namXem?: number;
}

export interface DaiVanMoc {
  tuoiBatDau: number;
  tuoiKetThuc: number;
  namBatDau: number;
  namKetThuc: number;
  cungSo: number;
  cungTen: string;
  cungChu: string;
  chinhTinh: string[];
  dangHienTai: boolean;
}

export interface LaSoResult {
  thienBan: ThienBanInfo;
  cungMenh: number;
  cungThan: number;
  thapNhiCung: CungDiaBan[]; // index 1..12
  daiVan: DaiVanMoc[];
}

export function lapDiaBan(
  nnInput: number,
  ttInput: number,
  nnnnInput: number,
  gioSinh: number,
  gioiTinhInput: number,
  duongLich = true,
  timeZone = 7
): DiaBan {
  const gioiTinh = gioiTinhInput === 1 ? 1 : -1;
  let nn = nnInput;
  let tt = ttInput;
  let nnnn = nnnnInput;

  if (duongLich) {
    [nn, tt, nnnn] = ngayThangNam(nn, tt, nnnn, true, timeZone);
  }
  const [, canNam, chiNam] = ngayThangNamCanChi(nn, tt, nnnn, false, timeZone);

  const diaBan = new DiaBan(tt, gioSinh);
  const amDuongNamSinh = thienCan[canNam].amDuong;
  const amDuongChiNamSinh = diaChi[chiNam].amDuong;

  const hanhCuc = timCuc(diaBan.cungMenh, canNam);
  const cucSo = nguHanh(hanhCuc).cuc;

  diaBan.nhapDaiHan(cucSo, gioiTinh * amDuongChiNamSinh);

  const khoiHan = dichCung(11, -3 * (chiNam - 1));
  diaBan.nhapTieuHan(khoiHan, gioiTinh, chiNam);

  // Tử vi tinh hệ
  const viTriTuVi = timTuVi(cucSo, nn);
  diaBan.nhapSao(viTriTuVi, SAO.saoTuVi);

  const viTriLiemTrinh = dichCung(viTriTuVi, 4);
  diaBan.nhapSao(viTriLiemTrinh, SAO.saoLiemTrinh);

  const viTriThienDong = dichCung(viTriTuVi, 7);
  diaBan.nhapSao(viTriThienDong, SAO.saoThienDong);

  const viTriVuKhuc = dichCung(viTriTuVi, 8);
  diaBan.nhapSao(viTriVuKhuc, SAO.saoVuKhuc);

  const vitriThaiDuong = dichCung(viTriTuVi, 9);
  diaBan.nhapSao(vitriThaiDuong, SAO.saoThaiDuong);

  const viTriThienCo = dichCung(viTriTuVi, 11);
  diaBan.nhapSao(viTriThienCo, SAO.saoThienCo);

  // Thiên phủ tinh hệ
  const viTriThienPhu = dichCung(3, 3 - viTriTuVi);
  diaBan.nhapSao(viTriThienPhu, SAO.saoThienPhu);

  const viTriThaiAm = dichCung(viTriThienPhu, 1);
  diaBan.nhapSao(viTriThaiAm, SAO.saoThaiAm);

  const viTriThamLang = dichCung(viTriThienPhu, 2);
  diaBan.nhapSao(viTriThamLang, SAO.saoThamLang);

  const viTriCuMon = dichCung(viTriThienPhu, 3);
  diaBan.nhapSao(viTriCuMon, SAO.saoCuMon);

  const viTriThienTuong = dichCung(viTriThienPhu, 4);
  diaBan.nhapSao(viTriThienTuong, SAO.saoThienTuong);

  const viTriThienLuong = dichCung(viTriThienPhu, 5);
  diaBan.nhapSao(viTriThienLuong, SAO.saoThienLuong);

  const viTriThatSat = dichCung(viTriThienPhu, 6);
  diaBan.nhapSao(viTriThatSat, SAO.saoThatSat);

  const viTriPhaQuan = dichCung(viTriThienPhu, 10);
  diaBan.nhapSao(viTriPhaQuan, SAO.saoPhaQuan);

  // Vòng Lộc tồn
  const viTriLocTon = thienCan[canNam].vitriDiaBan;
  diaBan.nhapSao(viTriLocTon, SAO.saoLocTon, SAO.saoBacSy);

  const amDuongNamNu = gioiTinh * amDuongNamSinh;
  diaBan.nhapSao(dichCung(viTriLocTon, 1 * amDuongNamNu), SAO.saoLucSi);
  diaBan.nhapSao(dichCung(viTriLocTon, 2 * amDuongNamNu), SAO.saoThanhLong);
  diaBan.nhapSao(dichCung(viTriLocTon, 3 * amDuongNamNu), SAO.saoTieuHao);
  diaBan.nhapSao(dichCung(viTriLocTon, 4 * amDuongNamNu), SAO.saoTuongQuan);
  diaBan.nhapSao(dichCung(viTriLocTon, 5 * amDuongNamNu), SAO.saoTauThu);
  diaBan.nhapSao(dichCung(viTriLocTon, 6 * amDuongNamNu), SAO.saoPhiLiem);
  diaBan.nhapSao(dichCung(viTriLocTon, 7 * amDuongNamNu), SAO.saoHyThan);
  diaBan.nhapSao(dichCung(viTriLocTon, 8 * amDuongNamNu), SAO.saoBenhPhu);
  diaBan.nhapSao(dichCung(viTriLocTon, 9 * amDuongNamNu), SAO.saoDaiHao);
  diaBan.nhapSao(dichCung(viTriLocTon, 10 * amDuongNamNu), SAO.saoPhucBinh);
  diaBan.nhapSao(dichCung(viTriLocTon, 11 * amDuongNamNu), SAO.saoQuanPhu2);

  // Vòng Thái tuế
  const viTriThaiTue = chiNam;
  diaBan.nhapSao(viTriThaiTue, SAO.saoThaiTue);
  diaBan.nhapSao(dichCung(viTriThaiTue, 1), SAO.saoThieuDuong, SAO.saoThienKhong);
  diaBan.nhapSao(dichCung(viTriThaiTue, 2), SAO.saoTangMon);
  diaBan.nhapSao(dichCung(viTriThaiTue, 3), SAO.saoThieuAm);
  diaBan.nhapSao(dichCung(viTriThaiTue, 4), SAO.saoQuanPhu3);
  diaBan.nhapSao(dichCung(viTriThaiTue, 5), SAO.saoTuPhu, SAO.saoNguyetDuc);
  diaBan.nhapSao(dichCung(viTriThaiTue, 6), SAO.saoTuePha);
  diaBan.nhapSao(dichCung(viTriThaiTue, 7), SAO.saoLongDuc);
  diaBan.nhapSao(dichCung(viTriThaiTue, 8), SAO.saoBachHo);
  diaBan.nhapSao(dichCung(viTriThaiTue, 9), SAO.saoPhucDuc, SAO.saoThienDuc);
  diaBan.nhapSao(dichCung(viTriThaiTue, 10), SAO.saoDieuKhach);
  diaBan.nhapSao(dichCung(viTriThaiTue, 11), SAO.saoTrucPhu);

  // Vòng Tràng sinh
  const viTriTrangSinh = timTrangSinh(cucSo);
  diaBan.nhapSao(viTriTrangSinh, SAO.saoTrangSinh);
  diaBan.nhapSao(dichCung(viTriTrangSinh, amDuongNamNu * 1), SAO.saoMocDuc);
  diaBan.nhapSao(dichCung(viTriTrangSinh, amDuongNamNu * 2), SAO.saoQuanDoi);
  diaBan.nhapSao(dichCung(viTriTrangSinh, amDuongNamNu * 3), SAO.saoLamQuan);
  diaBan.nhapSao(dichCung(viTriTrangSinh, amDuongNamNu * 4), SAO.saoDeVuong);
  diaBan.nhapSao(dichCung(viTriTrangSinh, amDuongNamNu * 5), SAO.saoSuy);
  diaBan.nhapSao(dichCung(viTriTrangSinh, amDuongNamNu * 6), SAO.saoBenh);
  diaBan.nhapSao(dichCung(viTriTrangSinh, amDuongNamNu * 7), SAO.saoTu);
  diaBan.nhapSao(dichCung(viTriTrangSinh, amDuongNamNu * 8), SAO.saoMo);
  diaBan.nhapSao(dichCung(viTriTrangSinh, amDuongNamNu * 9), SAO.saoTuyet);
  diaBan.nhapSao(dichCung(viTriTrangSinh, amDuongNamNu * -1), SAO.saoThai);
  diaBan.nhapSao(dichCung(viTriTrangSinh, amDuongNamNu * -2), SAO.saoDuong);

  // Kình dương - Đà la
  const viTriDaLa = dichCung(viTriLocTon, -1);
  diaBan.nhapSao(viTriDaLa, SAO.saoDaLa);

  const viTriKinhDuong = dichCung(viTriLocTon, 1);
  diaBan.nhapSao(viTriKinhDuong, SAO.saoKinhDuong);

  // Không - Kiếp
  const viTriDiaKiep = dichCung(11, gioSinh);
  diaBan.nhapSao(viTriDiaKiep, SAO.saoDiaKiep);

  const viTriDiaKhong = dichCung(12, 12 - viTriDiaKiep);
  diaBan.nhapSao(viTriDiaKhong, SAO.saoDiaKhong);

  // Hỏa tinh - Linh tinh
  const [viTriHoaTinh, viTriLinhTinh] = timHoaLinh(
    chiNam,
    gioSinh,
    gioiTinh,
    amDuongNamSinh
  );
  diaBan.nhapSao(viTriHoaTinh, SAO.saoHoaTinh);
  diaBan.nhapSao(viTriLinhTinh, SAO.saoLinhTinh);

  // Long trì - Phượng các - Giải thần
  const viTriLongTri = dichCung(5, chiNam - 1);
  diaBan.nhapSao(viTriLongTri, SAO.saoLongTri);

  const viTriPhuongCac = dichCung(2, 2 - viTriLongTri);
  diaBan.nhapSao(viTriPhuongCac, SAO.saoPhuongCac, SAO.saoGiaiThan);

  // Tả phù - Hữu bật
  const viTriTaPhu = dichCung(5, tt - 1);
  diaBan.nhapSao(viTriTaPhu, SAO.saoTaPhu);

  const viTriHuuBat = dichCung(2, 2 - viTriTaPhu);
  diaBan.nhapSao(viTriHuuBat, SAO.saoHuuBat);

  // Văn khúc - Văn xương
  const viTriVanKhuc = dichCung(5, gioSinh - 1);
  diaBan.nhapSao(viTriVanKhuc, SAO.saoVanKhuc);

  const viTriVanXuong = dichCung(2, 2 - viTriVanKhuc);
  diaBan.nhapSao(viTriVanXuong, SAO.saoVanXuong);

  // Tam thai - Bát tọa
  const viTriTamThai = dichCung(5, tt + nn - 2);
  diaBan.nhapSao(viTriTamThai, SAO.saoTamThai);

  const viTriBatToa = dichCung(2, 2 - viTriTamThai);
  diaBan.nhapSao(viTriBatToa, SAO.saoBatToa);

  // Ân quang - Thiên quý
  const viTriAnQuang = dichCung(viTriVanXuong, nn - 2);
  diaBan.nhapSao(viTriAnQuang, SAO.saoAnQuang);

  const viTriThienQuy = dichCung(2, 2 - viTriAnQuang);
  diaBan.nhapSao(viTriThienQuy, SAO.saoThienQuy);

  // Thiên khôi - Thiên việt
  const viTriThienKhoi = timThienKhoi(canNam);
  diaBan.nhapSao(viTriThienKhoi, SAO.saoThienKhoi);

  const viTriThienViet = dichCung(5, 5 - viTriThienKhoi);
  diaBan.nhapSao(viTriThienViet, SAO.saoThienViet);

  // Thiên hư - Thiên khốc
  diaBan.nhapSao(dichCung(7, chiNam - 1), SAO.saoThienHu);
  diaBan.nhapSao(dichCung(7, -chiNam + 1), SAO.saoThienKhoc);

  // Thiên tài - Thiên thọ
  diaBan.nhapSao(dichCung(diaBan.cungMenh, chiNam - 1), SAO.saoThienTai);
  diaBan.nhapSao(dichCung(diaBan.cungThan, chiNam - 1), SAO.saoThienTho);

  // Hồng loan - Thiên hỷ
  const viTriHongLoan = dichCung(4, -chiNam + 1);
  diaBan.nhapSao(viTriHongLoan, SAO.saoHongLoan);
  diaBan.nhapSao(dichCung(viTriHongLoan, 6), SAO.saoThienHy);

  // Thiên quan - Thiên phúc
  const [viTriThienQuan, viTriThienPhuc] = timThienQuanThienPhuc(canNam);
  diaBan.nhapSao(viTriThienQuan, SAO.saoThienQuan);
  diaBan.nhapSao(viTriThienPhuc, SAO.saoThienPhuc);

  // Thiên hình - Thiên riêu - Thiên y
  const viTriThienHinh = dichCung(10, tt - 1);
  diaBan.nhapSao(viTriThienHinh, SAO.saoThienHinh);
  diaBan.nhapSao(dichCung(viTriThienHinh, 4), SAO.saoThienRieu, SAO.saoThienY);

  // Cô thần - Quả tú
  const viTriCoThan = timCoThan(chiNam);
  diaBan.nhapSao(viTriCoThan, SAO.saoCoThan);
  diaBan.nhapSao(dichCung(viTriCoThan, -4), SAO.saoQuaTu);

  // Văn tinh - Đường phù - Quốc ấn
  const viTriVanTinh = dichCung(viTriKinhDuong, 2);
  diaBan.nhapSao(viTriVanTinh, SAO.saoVanTinh);
  const viTriDuongPhu = dichCung(viTriVanTinh, 2);
  diaBan.nhapSao(viTriDuongPhu, SAO.saoDuongPhu);
  diaBan.nhapSao(dichCung(viTriDuongPhu, 3), SAO.saoQuocAn);

  // Thai phụ - Phong cáo
  diaBan.nhapSao(dichCung(viTriVanKhuc, 2), SAO.saoThaiPhu);
  diaBan.nhapSao(dichCung(viTriVanKhuc, -2), SAO.saoPhongCao);

  // Thiên giải - Địa giải
  diaBan.nhapSao(dichCung(9, 2 * tt - 2), SAO.saoThienGiai);
  diaBan.nhapSao(dichCung(viTriTaPhu, 3), SAO.saoDiaGiai);

  // Thiên la - Địa võng - Thiên thương - Thiên sứ
  diaBan.nhapSao(5, SAO.saoThienLa);
  diaBan.nhapSao(11, SAO.saoDiaVong);
  diaBan.nhapSao(diaBan.cungNoboc, SAO.saoThienThuong);
  diaBan.nhapSao(diaBan.cungTatAch, SAO.saoThienSu);

  // Vòng Thiên mã
  const viTriThienMa = timThienMa(chiNam);
  diaBan.nhapSao(viTriThienMa, SAO.saoThienMa);
  diaBan.nhapSao(dichCung(viTriThienMa, 2), SAO.saoHoaCai);
  const viTriKiepSat = dichCung(viTriThienMa, 3);
  diaBan.nhapSao(viTriKiepSat, SAO.saoKiepSat);
  diaBan.nhapSao(dichCung(viTriKiepSat, 4), SAO.saoDaoHoa);

  // Phá toái & Đẩu quân
  diaBan.nhapSao(timPhaToai(chiNam), SAO.saoPhaToai);
  diaBan.nhapSao(dichCung(chiNam, -tt + gioSinh), SAO.saoDauQuan);

  // Tứ Hóa (theo cụ Thiên Lương)
  let viTriHoaLoc = viTriLiemTrinh;
  let viTriHoaQuyen = viTriPhaQuan;
  let viTriHoaKhoa = viTriVuKhuc;
  let viTriHoaKy = vitriThaiDuong;

  switch (canNam) {
    case 1:
      viTriHoaLoc = viTriLiemTrinh;
      viTriHoaQuyen = viTriPhaQuan;
      viTriHoaKhoa = viTriVuKhuc;
      viTriHoaKy = vitriThaiDuong;
      break;
    case 2:
      viTriHoaLoc = viTriThienCo;
      viTriHoaQuyen = viTriThienLuong;
      viTriHoaKhoa = viTriTuVi;
      viTriHoaKy = viTriThaiAm;
      break;
    case 3:
      viTriHoaLoc = viTriThienDong;
      viTriHoaQuyen = viTriThienCo;
      viTriHoaKhoa = viTriVanXuong;
      viTriHoaKy = viTriLiemTrinh;
      break;
    case 4:
      viTriHoaLoc = viTriThaiAm;
      viTriHoaQuyen = viTriThienDong;
      viTriHoaKhoa = viTriThienCo;
      viTriHoaKy = viTriCuMon;
      break;
    case 5:
      viTriHoaLoc = viTriThamLang;
      viTriHoaQuyen = viTriThaiAm;
      viTriHoaKhoa = viTriHuuBat;
      viTriHoaKy = viTriThienCo;
      break;
    case 6:
      viTriHoaLoc = viTriVuKhuc;
      viTriHoaQuyen = viTriThamLang;
      viTriHoaKhoa = viTriThienLuong;
      viTriHoaKy = viTriVanKhuc;
      break;
    case 7:
      viTriHoaLoc = vitriThaiDuong;
      viTriHoaQuyen = viTriVuKhuc;
      viTriHoaKhoa = viTriThienDong;
      viTriHoaKy = viTriThaiAm;
      break;
    case 8:
      viTriHoaLoc = viTriCuMon;
      viTriHoaQuyen = vitriThaiDuong;
      viTriHoaKhoa = viTriVanKhuc;
      viTriHoaKy = viTriVanXuong;
      break;
    case 9:
      viTriHoaLoc = viTriThienLuong;
      viTriHoaQuyen = viTriTuVi;
      viTriHoaKhoa = viTriThienPhu;
      viTriHoaKy = viTriVuKhuc;
      break;
    case 10:
      viTriHoaLoc = viTriPhaQuan;
      viTriHoaQuyen = viTriCuMon;
      viTriHoaKhoa = viTriThaiAm;
      viTriHoaKy = viTriThamLang;
      break;
  }

  diaBan.nhapSao(viTriHoaLoc, SAO.saoHoaLoc);
  diaBan.nhapSao(viTriHoaQuyen, SAO.saoHoaQuyen);
  diaBan.nhapSao(viTriHoaKhoa, SAO.saoHoaKhoa);
  diaBan.nhapSao(viTriHoaKy, SAO.saoHoaKy);

  // Lưu Hà - Thiên Trù
  const [viTriLuuHa, viTriThienTru] = timLuuTru(canNam);
  diaBan.nhapSao(viTriLuuHa, SAO.saoLuuHa);
  diaBan.nhapSao(viTriThienTru, SAO.saoThienTru);

  // Tuần & Triệt
  const ketThucTuan = dichCung(chiNam, 10 - canNam);
  const viTriTuan1 = dichCung(ketThucTuan, 1);
  const viTriTuan2 = dichCung(viTriTuan1, 1);
  diaBan.nhapTuan(viTriTuan1, viTriTuan2);

  const [viTriTriet1, viTriTriet2] = timTriet(canNam);
  diaBan.nhapTriet(viTriTriet1, viTriTriet2);

  return diaBan;
}

export function lapLaSo(input: LaSoInput): LaSoResult {
  const duongLich = input.duongLich ?? true;
  const timeZone = input.timeZone ?? 7;
  const namXem = input.namXem ?? new Date().getFullYear();

  const db = lapDiaBan(
    input.ngay,
    input.thang,
    input.nam,
    input.gioSinh,
    input.gioiTinh,
    duongLich,
    timeZone
  );

  const thienBan = lapThienBan(
    input.ngay,
    input.thang,
    input.nam,
    input.gioSinh,
    input.gioiTinh,
    input.ten,
    db,
    duongLich,
    timeZone,
    namXem
  );

  const cungs = db.thapNhiCung.slice(1, 13);

  const daiVan: DaiVanMoc[] = [...cungs]
    .sort((a, b) => a.cungDaiHan - b.cungDaiHan)
    .map((c) => {
      const tuoiBatDau = c.cungDaiHan;
      const tuoiKetThuc = c.cungDaiHan + 9;
      const namBatDau = thienBan.namAm + tuoiBatDau - 1;
      const namKetThuc = thienBan.namAm + tuoiKetThuc - 1;
      const chinhTinh = c.cungSao
        .filter((s) => s.saoLoai === 1)
        .map((s) => (s.saoDacTinh ? `${s.saoTen} (${s.saoDacTinh})` : s.saoTen));
      return {
        tuoiBatDau,
        tuoiKetThuc,
        namBatDau,
        namKetThuc,
        cungSo: c.cungSo,
        cungTen: c.cungTen,
        cungChu: c.cungChu,
        chinhTinh: chinhTinh.length ? chinhTinh : ["Vô chính diệu"],
        dangHienTai:
          thienBan.tuoiAm >= tuoiBatDau && thienBan.tuoiAm <= tuoiKetThuc,
      };
    });

  return {
    thienBan,
    cungMenh: db.cungMenh,
    cungThan: db.cungThan,
    thapNhiCung: cungs,
    daiVan,
  };
}

/**
 * Chuyển đổi toàn bộ lá số sang dạng văn bản có cấu trúc sạch, đầy đủ cho AI phân tích
 */
export function formatLaSoForAI(laSo: LaSoResult): string {
  const tb = laSo.thienBan;
  const lines: string[] = [];

  lines.push("=== THÔNG TIN THIÊN BÀN ===");
  lines.push(`- Đương số: ${tb.ten} (${tb.amDuongNamSinh} ${tb.namNu})`);
  lines.push(
    `- Ngày sinh Dương lịch: ${tb.ngayDuong}/${tb.thangDuong}/${tb.namDuong}`
  );
  lines.push(
    `- Ngày sinh Âm lịch: ${tb.ngayAm}/${tb.thangAm}/${tb.namAm}${tb.thangNhuan ? " (tháng nhuận)" : ""} — Năm ${tb.canNamTen} ${tb.chiNamTen}, Tháng ${tb.canThangTen} ${tb.chiThangTen}, Ngày ${tb.canNgayTen} ${tb.chiNgayTen}, Giờ ${tb.gioSinh}`
  );
  lines.push(`- Bản Mệnh: ${tb.banMenh} (Hành ${tb.menhNguHanh})`);
  lines.push(`- Cục: ${tb.tenCuc} — ${tb.sinhKhac}`);
  lines.push(`- Âm Dương: ${tb.amDuongMenh}`);
  lines.push(`- Mệnh chủ: ${tb.menhChu} | Thân chủ: ${tb.thanChu}`);
  lines.push(
    `- Năm xem hạn: ${tb.namXem} (${tb.canChiNamXem}) — ${tb.tuoiAm} tuổi âm lịch`
  );

  lines.push("\n=== 12 CUNG ĐỊA BÀN ===");
  for (const c of laSo.thapNhiCung) {
    const chinhTinh = c.cungSao
      .filter((s) => s.saoLoai === 1)
      .map((s) => (s.saoDacTinh ? `${s.saoTen} (${s.saoDacTinh})` : s.saoTen));
    const catTinh = c.cungSao
      .filter((s) => s.saoLoai > 1 && s.saoLoai < 10 && s.vongTrangSinh === 0)
      .map((s) => (s.saoDacTinh ? `${s.saoTen} (${s.saoDacTinh})` : s.saoTen));
    const satBaiTinh = c.cungSao
      .filter((s) => s.saoLoai >= 10 && s.vongTrangSinh === 0)
      .map((s) => (s.saoDacTinh ? `${s.saoTen} (${s.saoDacTinh})` : s.saoTen));
    const trangSinh = c.cungSao
      .filter((s) => s.vongTrangSinh === 1)
      .map((s) => s.saoTen);

    const flags: string[] = [];
    if (c.cungThan) flags.push("AN THÂN");
    if (c.tuanTrung) flags.push("TUẦN");
    if (c.trietLo) flags.push("TRIỆT");

    lines.push(
      `• Cung ${c.cungChu.toUpperCase()} [${c.cungTen} - ${c.hanhCung}]${flags.length ? ` (${flags.join(", ")})` : ""} | Đại hạn: ${c.cungDaiHan}–${c.cungDaiHan + 9} tuổi | Tiểu hạn: ${c.cungTieuHan}`
    );
    lines.push(
      `  - Chính tinh: ${chinhTinh.length ? chinhTinh.join(", ") : "Vô chính diệu"}`
    );
    lines.push(`  - Cát/Phụ tinh: ${catTinh.join(", ") || "Không"}`);
    lines.push(`  - Sát/Bại tinh: ${satBaiTinh.join(", ") || "Không"}`);
    if (trangSinh.length) {
      lines.push(`  - Vòng Tràng sinh: ${trangSinh.join(", ")}`);
    }
  }

  lines.push("\n=== CÁC MỐC ĐẠI VẬN (10 NĂM) ===");
  for (const dv of laSo.daiVan) {
    lines.push(
      `- ${dv.tuoiBatDau}–${dv.tuoiKetThuc} tuổi (${dv.namBatDau}–${dv.namKetThuc}): tại cung ${dv.cungChu} (${dv.cungTen}) — ${dv.chinhTinh.join(", ")}${dv.dangHienTai ? " [ĐANG Ở ĐẠI VẬN NÀY]" : ""}`
    );
  }

  return lines.join("\n");
}
