/**
 * Địa Bàn 12 cung & bảng Đặc tính Miếu/Vượng/Đắc/Bình/Hãm
 * Port 1:1 từ lasotuvi/DiaBan.py (doanguyen/lasotuvi)
 */

import { diaChi, dichCung, khoangCachCung } from "./amDuong.ts";
import { taoSao } from "./sao.ts";
import type { SaoDefType, SaoItem } from "./sao.ts";

export interface CungDiaBan {
  cungSo: number;
  hanhCung: string;
  cungSao: SaoItem[];
  cungAmDuong: number;
  cungTen: string;
  cungChu: string;
  cungThan: boolean;
  cungDaiHan: number;
  cungTieuHan: string;
  tuanTrung: boolean;
  trietLo: boolean;
}

const HANH_CUNG = [
  "",
  "Thủy",
  "Thổ",
  "Mộc",
  "Mộc",
  "Thổ",
  "Hỏa",
  "Hỏa",
  "Thổ",
  "Kim",
  "Kim",
  "Thổ",
  "Thủy",
];

const MA_TRAN_DAC_TINH: Record<number, (string | null)[]> = {
  1: ["Tử vi", "B", "Đ", "M", "B", "V", "M", "M", "Đ", "M", "B", "V", "B"],
  2: ["Liêm trinh", "V", "Đ", "V", "H", "M", "H", "V", "Đ", "V", "H", "M", "H"],
  3: ["Thiên đồng", "V", "H", "M", "Đ", "H", "Đ", "H", "H", "M", "H", "H", "Đ"],
  4: ["Vũ khúc", "V", "M", "V", "Đ", "M", "H", "V", "M", "V", "Đ", "M", "H"],
  5: ["Thái dương", "H", "Đ", "V", "V", "V", "M", "M", "Đ", "H", "H", "H", "H"],
  6: ["Thiên cơ", "Đ", "Đ", "H", "M", "M", "V", "Đ", "Đ", "V", "M", "M", "H"],
  8: ["Thái âm", "V", "Đ", "H", "H", "H", "H", "H", "Đ", "V", "M", "M", "M"],
  9: ["Tham lang", "H", "M", "Đ", "H", "V", "H", "H", "M", "Đ", "H", "V", "H"],
  10: ["Cự môn", "V", "H", "V", "M", "H", "H", "V", "H", "Đ", "M", "H", "Đ"],
  11: ["Thiên tướng", "V", "Đ", "M", "H", "V", "Đ", "V", "Đ", "M", "H", "V", "Đ"],
  12: ["Thiên lương", "V", "Đ", "V", "V", "M", "H", "M", "Đ", "V", "H", "M", "H"],
  13: ["Thất sát", "M", "Đ", "M", "H", "H", "V", "M", "Đ", "M", "H", "H", "V"],
  14: ["Phá quân", "M", "V", "H", "H", "Đ", "H", "M", "V", "H", "H", "Đ", "H"],
  51: ["Đà la", "H", "Đ", "H", "H", "Đ", "H", "H", "Đ", "H", "H", "Đ", "H"],
  52: ["Kình dương", "H", "Đ", "H", "H", "Đ", "H", "H", "Đ", "H", "H", "Đ", "H"],
  55: ["Linh tinh", "H", "H", "Đ", "Đ", "Đ", "Đ", "Đ", "H", "H", "H", "H", "H"],
  56: ["Hỏa tinh", "H", "H", "Đ", "Đ", "Đ", "Đ", "Đ", "H", "H", "H", "H", "H"],
  57: ["Văn xương", "H", "Đ", "H", "Đ", "H", "Đ", "H", "Đ", "H", "H", "Đ", "Đ"],
  58: ["Văn khúc", "H", "Đ", "H", "Đ", "H", "Đ", "H", "Đ", "H", "H", "Đ", "Đ"],
  53: ["Địa không", "H", "H", "Đ", "H", "H", "Đ", "H", "H", "Đ", "H", "H", "Đ"],
  54: ["Địa kiếp", "H", "H", "Đ", "H", "H", "Đ", "H", "H", "Đ", "H", "H", "Đ"],
  95: ["Hóa kỵ", null, "Đ", null, null, "Đ", null, null, "Đ", null, null, "Đ", null],
  36: ["Đại hao", null, null, "Đ", "Đ", null, null, null, null, "Đ", "Đ", null, null],
  30: ["Tiểu Hao", null, null, "Đ", "Đ", null, null, null, null, "Đ", "Đ", null, null],
  69: ["Thiên khốc", "Đ", "Đ", null, "Đ", null, null, "Đ", "Đ", null, "Đ", null, null],
  70: ["Thiên hư", "Đ", "Đ", null, "Đ", null, null, "Đ", "Đ", null, "Đ", null, null],
  98: ["Thiên mã", null, null, "Đ", null, null, "Đ", null, null, null, null, null, null],
  73: ["Thiên Hình", null, null, "Đ", "Đ", null, null, null, null, "Đ", "Đ", null, null],
  74: ["Thiên riêu", null, null, "Đ", "Đ", null, null, null, null, null, "Đ", "Đ", null],
};

function dacTinhSao(viTriDiaBan: number, sao: SaoItem): void {
  const row = MA_TRAN_DAC_TINH[sao.saoID];
  if (row) {
    const dt = row[viTriDiaBan];
    if (dt && ["M", "V", "Đ", "B", "H"].includes(dt)) {
      sao.saoDacTinh = dt;
    }
  }
}

export class DiaBan {
  thangSinhAmLich: number;
  gioSinhAmLich: number;
  thapNhiCung: CungDiaBan[];
  cungThan: number;
  cungMenh: number;
  cungNoboc: number;
  cungTatAch: number;

  constructor(thangSinhAmLich: number, gioSinhAmLich: number) {
    this.thangSinhAmLich = thangSinhAmLich;
    this.gioSinhAmLich = gioSinhAmLich;
    this.thapNhiCung = Array.from({ length: 13 }, (_, i) => ({
      cungSo: i,
      hanhCung: HANH_CUNG[i] ?? "",
      cungSao: [],
      cungAmDuong: i % 2 === 0 ? -1 : 1,
      cungTen: diaChi[i]?.tenChi ?? "",
      cungChu: "",
      cungThan: false,
      cungDaiHan: 0,
      cungTieuHan: "",
      tuanTrung: false,
      trietLo: false,
    }));

    this.cungThan = dichCung(3, thangSinhAmLich - 1, gioSinhAmLich - 1);
    this.cungMenh = dichCung(3, thangSinhAmLich - 1, -gioSinhAmLich + 1);
    this.cungNoboc = dichCung(this.cungMenh, 5);
    this.cungTatAch = dichCung(this.cungMenh, 7);

    const cungChucList: [string, number][] = [
      ["Mệnh", this.cungMenh],
      ["Phụ mẫu", dichCung(this.cungMenh, 1)],
      ["Phúc đức", dichCung(this.cungMenh, 2)],
      ["Điền trạch", dichCung(this.cungMenh, 3)],
      ["Quan lộc", dichCung(this.cungMenh, 4)],
      ["Nô bộc", this.cungNoboc],
      ["Thiên di", dichCung(this.cungMenh, 6)],
      ["Tật Ách", this.cungTatAch],
      ["Tài Bạch", dichCung(this.cungMenh, 8)],
      ["Tử tức", dichCung(this.cungMenh, 9)],
      ["Phu thê", dichCung(this.cungMenh, 10)],
      ["Huynh đệ", dichCung(this.cungMenh, 11)],
    ];

    for (const [tenCung, cungSo] of cungChucList) {
      this.thapNhiCung[cungSo].cungChu = tenCung;
    }
    this.thapNhiCung[this.cungThan].cungThan = true;
  }

  nhapDaiHan(cucSo: number, chieu: number): this {
    for (let i = 1; i <= 12; i++) {
      const cung = this.thapNhiCung[i];
      const khoangCach = khoangCachCung(cung.cungSo, this.cungMenh, chieu);
      cung.cungDaiHan = cucSo + khoangCach * 10;
    }
    return this;
  }

  nhapTieuHan(khoiTieuHan: number, gioiTinh: number, chiNam: number): this {
    const viTriCungTy1 = dichCung(khoiTieuHan, -gioiTinh * (chiNam - 1));
    for (let i = 1; i <= 12; i++) {
      const cung = this.thapNhiCung[i];
      const khoangCach = khoangCachCung(cung.cungSo, viTriCungTy1, gioiTinh);
      cung.cungTieuHan = diaChi[khoangCach + 1].tenChi;
    }
    return this;
  }

  nhapSao(cungSo: number, ...saoDefs: SaoDefType[]): this {
    const cung = this.thapNhiCung[cungSo];
    for (const saoDef of saoDefs) {
      const sao = taoSao(saoDef);
      dacTinhSao(cungSo, sao);
      cung.cungSao.push(sao);
    }
    return this;
  }

  nhapTuan(...cungs: number[]): this {
    for (const c of cungs) {
      this.thapNhiCung[c].tuanTrung = true;
    }
    return this;
  }

  nhapTriet(...cungs: number[]): this {
    for (const c of cungs) {
      this.thapNhiCung[c].trietLo = true;
    }
    return this;
  }
}
