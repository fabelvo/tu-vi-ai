/**
 * Lập Thiên Bàn lá số Tử Vi
 * Port 1:1 từ lasotuvi/ThienBan.py (doanguyen/lasotuvi)
 */

import {
  canChiNgay,
  diaChi,
  ngayThangNam,
  ngayThangNamCanChi,
  nguHanh,
  nguHanhNapAm,
  sinhKhac,
  thienCan,
  timCuc,
} from "./amDuong.ts";
import type { DiaBan } from "./diaBan.ts";
import { jdFromDate } from "./lichHND.ts";

export interface ThienBanInfo {
  ten: string;
  gioiTinh: number;
  namNu: string;
  ngayDuong: number;
  thangDuong: number;
  namDuong: number;
  ngayAm: number;
  thangAm: number;
  namAm: number;
  thangNhuan: number;
  gioSinhIndex: number;
  gioSinh: string;
  canNam: number;
  chiNam: number;
  canNamTen: string;
  chiNamTen: string;
  canThangTen: string;
  chiThangTen: string;
  canNgayTen: string;
  chiNgayTen: string;
  amDuongNamSinh: string;
  amDuongMenh: string;
  cucSo: number;
  tenCuc: string;
  hanhCuc: number;
  banMenh: string;
  menhNguHanh: string;
  sinhKhac: string;
  menhChu: string;
  thanChu: string;
  namXem: number;
  tuoiAm: number;
  canChiNamXem: string;
}

export function lapThienBan(
  nn: number,
  tt: number,
  nnnn: number,
  gioSinh: number,
  gioiTinhInput: number,
  ten: string,
  diaBan: DiaBan,
  duongLich = true,
  timeZone = 7,
  namXem = new Date().getFullYear()
): ThienBanInfo {
  const gioiTinh = gioiTinhInput === 1 ? 1 : -1;
  const namNu = gioiTinh === 1 ? "Nam" : "Nữ";

  const chiGioSinh = diaChi[gioSinh];
  let canGioSinh = ((((jdFromDate(nn, tt, nnnn) - 1) * 2) % 10) + gioSinh) % 10;
  if (canGioSinh <= 0) {
    canGioSinh = ((canGioSinh % 10) + 10) % 10;
    if (canGioSinh === 0) canGioSinh = 10;
  }
  const gioSinhTen = `${thienCan[canGioSinh].tenCan} ${chiGioSinh.tenChi}`;

  let ngayAm = nn;
  let thangAm = tt;
  let namAm = nnnn;
  let thangNhuan = 0;

  if (duongLich) {
    [ngayAm, thangAm, namAm, thangNhuan] = ngayThangNam(nn, tt, nnnn, true, timeZone);
  }

  const [canThang, canNam, chiNam] = ngayThangNamCanChi(
    ngayAm,
    thangAm,
    namAm,
    false,
    timeZone
  );

  const [canNgay, chiNgay] = canChiNgay(nn, tt, nnnn, duongLich, timeZone);

  const cungAmDuong = diaBan.cungMenh % 2 === 1 ? 1 : -1;
  const amDuongNamSinh = chiNam % 2 === 1 ? "Dương" : "Âm";
  const amDuongMenh =
    cungAmDuong * gioiTinh === 1 ? "Âm dương thuận lý" : "Âm dương nghịch lý";

  const cucCode = timCuc(diaBan.cungMenh, canNam);
  const cucInfo = nguHanh(cucCode);

  const menhChu = diaChi[canNam].menhChu ?? "";
  const thanChu = diaChi[canNam].thanChu ?? "";

  const menhCode = nguHanhNapAm(chiNam, canNam);
  const menhInfo = nguHanh(menhCode);
  const menhCuc = sinhKhac(menhInfo.id, cucInfo.id);

  let sinhKhacText = "Cục hòa Bản Mệnh";
  if (menhCuc === "sinh") sinhKhacText = "Bản Mệnh sinh Cục";
  else if (menhCuc === "khac") sinhKhacText = "Bản Mệnh khắc Cục";
  else if (menhCuc === "bi_khac") sinhKhacText = "Cục khắc Bản Mệnh";
  else if (menhCuc === "duoc_sinh") sinhKhacText = "Cục sinh Bản Mệnh";

  const banMenh = nguHanhNapAm(chiNam, canNam, true);

  const canNamXem = (((namXem + 6) % 10) + 10) % 10 + 1;
  const chiNamXem = (((namXem + 8) % 12) + 12) % 12 + 1;
  const tuoiAm = namXem - namAm + 1;

  return {
    ten: ten.trim() || "Đương số",
    gioiTinh,
    namNu,
    ngayDuong: nn,
    thangDuong: tt,
    namDuong: nnnn,
    ngayAm,
    thangAm,
    namAm,
    thangNhuan,
    gioSinhIndex: gioSinh,
    gioSinh: gioSinhTen,
    canNam,
    chiNam,
    canNamTen: thienCan[canNam].tenCan,
    chiNamTen: diaChi[chiNam].tenChi,
    canThangTen: thienCan[canThang].tenCan,
    chiThangTen: diaChi[thangAm].tenChi,
    canNgayTen: thienCan[canNgay].tenCan,
    chiNgayTen: diaChi[chiNgay].tenChi,
    amDuongNamSinh,
    amDuongMenh,
    cucSo: cucInfo.cuc,
    tenCuc: cucInfo.tenCuc,
    hanhCuc: cucInfo.id,
    banMenh,
    menhNguHanh: menhInfo.tenHanh,
    sinhKhac: sinhKhacText,
    menhChu,
    thanChu,
    namXem,
    tuoiAm,
    canChiNamXem: `${thienCan[canNamXem].tenCan} ${diaChi[chiNamXem].tenChi}`,
  };
}
