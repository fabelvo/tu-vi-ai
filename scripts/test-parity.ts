/**
 * Kiểm chứng đối chiếu 100% giữa Python lasotuvi gốc và TypeScript engine
 */
import { execFileSync } from "node:child_process";
import { lapLaSo } from "../src/tuvi/lapLaSo.ts";

const testCases = [
  { ngay: 1, thang: 1, nam: 2000, gioSinh: 1, gioiTinh: 1, duongLich: true },
  { ngay: 15, thang: 8, nam: 1995, gioSinh: 7, gioiTinh: -1, duongLich: true },
  { ngay: 20, thang: 11, nam: 2006, gioSinh: 4, gioiTinh: 1, duongLich: true },
  { ngay: 3, thang: 5, nam: 1988, gioSinh: 11, gioiTinh: -1, duongLich: true },
  { ngay: 29, thang: 2, nam: 2004, gioSinh: 9, gioiTinh: 1, duongLich: true },
];

for (const tc of testCases) {
  const pyCode = `
import json, sys, copy
sys.path.insert(0, 'lasotuvi')
import lasotuvi.DiaBan as DB
import lasotuvi.Sao as S
from lasotuvi.App import lapDiaBan
from lasotuvi.ThienBan import lapThienBan

# Patch themSao to avoid shared mutable Sao instances in original repo
orig = DB.cungDiaBan.themSao
def safe_themSao(self, sao):
    s = copy.deepcopy(sao)
    DB.dacTinhSao(self.cungSo, s)
    self.cungSao.append(s.__dict__)
    return self
DB.cungDiaBan.themSao = safe_themSao

db = lapDiaBan(DB.diaBan, ${tc.ngay}, ${tc.thang}, ${tc.nam}, ${tc.gioSinh}, ${tc.gioiTinh}, ${tc.duongLich ? "True" : "False"}, 7)
tb = lapThienBan(${tc.ngay}, ${tc.thang}, ${tc.nam}, ${tc.gioSinh}, ${tc.gioiTinh}, "Test", db, ${tc.duongLich ? "True" : "False"}, 7)
out = {
    "cungMenh": db.cungMenh,
    "cungThan": db.cungThan,
    "tenCuc": tb.tenCuc,
    "ngayAm": tb.ngayAm,
    "thangAm": tb.thangAm,
    "namAm": tb.namAm,
    "cungs": [
        {
            "cungSo": c.cungSo,
            "cungChu": c.cungChu,
            "cungDaiHan": c.cungDaiHan,
            "cungTieuHan": c.cungTieuHan,
            "tuan": getattr(c, "tuanTrung", False),
            "triet": getattr(c, "trietLo", False),
            "saos": sorted([(s["saoID"], s["saoDacTinh"]) for s in c.cungSao])
        }
        for c in db.thapNhiCung[1:13]
    ]
}
print(json.dumps(out, ensure_ascii=False))
`;

  const pyRaw = execFileSync("python", ["-c", pyCode], {
    encoding: "utf8",
  }).trim();
  const pyRes = JSON.parse(pyRaw);

  const tsRes = lapLaSo({ ...tc, ten: "Test", namXem: 2026 });
  const tsMapped = {
    cungMenh: tsRes.cungMenh,
    cungThan: tsRes.cungThan,
    tenCuc: tsRes.thienBan.tenCuc,
    ngayAm: tsRes.thienBan.ngayAm,
    thangAm: tsRes.thienBan.thangAm,
    namAm: tsRes.thienBan.namAm,
    cungs: tsRes.thapNhiCung.map((c) => ({
      cungSo: c.cungSo,
      cungChu: c.cungChu,
      cungDaiHan: c.cungDaiHan,
      cungTieuHan: c.cungTieuHan,
      tuan: c.tuanTrung,
      triet: c.trietLo,
      saos: c.cungSao
        .map((s) => [s.saoID, s.saoDacTinh])
        .sort((a, b) => (a[0] as number) - (b[0] as number)),
    })),
  };

  const pyStr = JSON.stringify(pyRes);
  const tsStr = JSON.stringify(tsMapped);
  if (pyStr !== tsStr) {
    console.error("MISMATCH for", tc);
    console.error("PY:", pyStr.slice(0, 400));
    console.error("TS:", tsStr.slice(0, 400));
    process.exit(1);
  }
  console.log(
    `PASS: ${tc.ngay}/${tc.thang}/${tc.nam} (giờ ${tc.gioSinh}, gt=${tc.gioiTinh}) — ${tsRes.thienBan.banMenh}, ${tsRes.thienBan.tenCuc}`
  );
}
console.log("ALL 5 PARITY TESTS PASSED 100%!");
