import jsPDF from "jspdf";
import meezanBankLogo from "@/assets/Meezan-Bank-Logo.png";
import { getBalance, getAccountProfile, getTransactions } from "./adminStore";

async function loadImageData(url: string): Promise<string> {
  const response = await fetch(url);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function fmtDate(d: Date) {
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function fmtAmt(n: number) {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function drawTableHeader(
  doc: jsPDF,
  y: number,
  ML: number,
  CW: number,
  colDateX: number,
  colDescX: number,
  colCreditX: number,
  colBalX: number,
  colEnd: number,
) {
  doc.setFillColor(235, 220, 240);
  doc.rect(ML, y, CW, 8, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(105, 35, 110);
  doc.text("Date", colDateX + 2, y + 5.5);
  doc.text("Description", colDescX + 2, y + 5.5);
  doc.text("Debit (Dr.)", colCreditX - 2, y + 5.5, { align: "right" });
  doc.text("Credit (Cr.)", colBalX - 2, y + 5.5, { align: "right" });
  doc.text("Balance (Rs.)", colEnd - 1, y + 5.5, { align: "right" });
}

function drawPageFooter(doc: jsPDF, pageNum: number, W: number) {
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(160, 158, 168);
  doc.text(
    `Meezan Internet Banking  |  Generated: ${new Date().toLocaleString("en-GB")}  |  Page ${pageNum}`,
    W / 2,
    290,
    { align: "center" },
  );
}

export async function generateBankStatement(startDate: Date, endDate: Date) {
  const profile = getAccountProfile();
  const currentBalance = getBalance();
  const allTx = getTransactions().sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );

  const startMs = new Date(startDate).setHours(0, 0, 0, 0);
  const endMs = new Date(endDate).setHours(23, 59, 59, 999);

  const txInPeriod = allTx.filter((tx) => {
    const d = new Date(tx.date).getTime();
    return d >= startMs && d <= endMs;
  });

  const txAfterPeriod = allTx.filter((tx) => new Date(tx.date).getTime() > endMs);
  const sumAfter = txAfterPeriod.reduce((s, t) => s + t.amount, 0);
  const sumInPeriod = txInPeriod.reduce((s, t) => s + t.amount, 0);
  const openingBalance = currentBalance + sumAfter + sumInPeriod;
  const closingBalance = openingBalance - sumInPeriod;

  const doc = new jsPDF("p", "mm", "a4");
  const logoData = await loadImageData(meezanBankLogo);

  const W = 210;
  const ML = 15;
  const CW = 180;

  // Column X positions (left edges)
  const colDateX = ML;        // 15
  const colDescX = ML + 27;   // 42
  const colCreditX = ML + 117; // 132  — right edge of Debit col
  const colBalX = ML + 144;   // 159  — right edge of Credit col
  const colEnd = ML + CW;     // 195  — right edge of Balance col

  // ── PAGE 1 HEADER ─────────────────────────────────────────────
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, W, 297, "F");

  doc.addImage(logoData, "PNG", ML, 10, 64, 19);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(105, 35, 110);
  doc.text("ACCOUNT STATEMENT", W - ML, 18, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(120, 118, 128);
  doc.text(
    "Meezan Bank Limited  |  Meezan House, C-25, Estate Avenue, SITE, Karachi  |  www.meezanbank.com  |  021-111-331-331",
    W / 2,
    28,
    { align: "center" },
  );

  doc.setFillColor(105, 35, 110);
  doc.rect(ML, 32, CW, 1.2, "F");

  // ── ACCOUNT INFORMATION SECTION ───────────────────────────────
  let y = 38;

  doc.setFillColor(105, 35, 110);
  doc.rect(ML, y, CW, 7.5, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text("ACCOUNT INFORMATION", ML + 3, y + 5.2);
  y += 9;

  const halfCW = CW / 2;
  const infoRows: [string, string, string, string][] = [
    ["Account Holder", profile.name.toUpperCase(), "Statement From", fmtDate(startDate)],
    ["Account Number", profile.accountNumber, "Statement To", fmtDate(endDate)],
    ["Account Type", "CURRENT ACCOUNT", "Generated On", fmtDate(new Date())],
    ["Currency", "PKR - Pakistani Rupee", "Branch", "Main Branch"],
  ];

  for (let i = 0; i < infoRows.length; i++) {
    const ry = y + i * 7.5;
    if (i % 2 === 0) {
      doc.setFillColor(248, 245, 252);
    } else {
      doc.setFillColor(255, 255, 255);
    }
    doc.rect(ML, ry, CW, 7.5, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(110, 105, 120);
    doc.text(infoRows[i][0] + ":", ML + 3, ry + 5);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(30, 25, 35);
    doc.text(infoRows[i][1], ML + 36, ry + 5);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(110, 105, 120);
    doc.text(infoRows[i][2] + ":", ML + halfCW + 3, ry + 5);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(30, 25, 35);
    doc.text(infoRows[i][3], ML + halfCW + 32, ry + 5);
  }

  y += infoRows.length * 7.5 + 5;

  // ── TRANSACTION TABLE ─────────────────────────────────────────
  doc.setFillColor(105, 35, 110);
  doc.rect(ML, y, CW, 1, "F");
  y += 5;

  doc.setFillColor(105, 35, 110);
  doc.rect(ML, y, CW, 7.5, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text("TRANSACTION HISTORY", ML + 3, y + 5.2);
  y += 9;

  drawTableHeader(doc, y, ML, CW, colDateX, colDescX, colCreditX, colBalX, colEnd);
  y += 10;

  const ROW_H = 7.5;
  const PAGE_BOTTOM = 270;
  let runningBalance = openingBalance;
  let pageNum = 1;

  // Opening balance row
  doc.setFillColor(240, 250, 244);
  doc.rect(ML, y, CW, ROW_H, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(110, 105, 120);
  doc.text("Opening Balance", colDescX + 2, y + 5);
  doc.setTextColor(18, 130, 68);
  doc.text(fmtAmt(openingBalance), colEnd - 1, y + 5, { align: "right" });
  y += ROW_H;

  if (txInPeriod.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(150, 148, 158);
    doc.text("No transactions found for the selected period.", W / 2, y + 9, { align: "center" });
    y += 18;
  }

  for (let i = 0; i < txInPeriod.length; i++) {
    const tx = txInPeriod[i];

    if (y + ROW_H > PAGE_BOTTOM) {
      drawPageFooter(doc, pageNum, W);
      doc.addPage();
      pageNum++;

      doc.setFillColor(255, 255, 255);
      doc.rect(0, 0, W, 297, "F");

      doc.addImage(logoData, "PNG", ML, 6, 52, 15);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(105, 35, 110);
      doc.text("ACCOUNT STATEMENT (continued)", W - ML, 13, { align: "right" });

      doc.setFillColor(105, 35, 110);
      doc.rect(ML, 20, CW, 0.8, "F");
      y = 24;

      drawTableHeader(doc, y, ML, CW, colDateX, colDescX, colCreditX, colBalX, colEnd);
      y += 10;
    }

    runningBalance -= tx.amount;

    if (i % 2 === 0) {
      doc.setFillColor(249, 248, 252);
    } else {
      doc.setFillColor(255, 255, 255);
    }
    doc.rect(ML, y, CW, ROW_H, "F");

    const txDate = new Date(tx.date);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(30, 25, 35);
    doc.text(fmtDate(txDate), colDateX + 2, y + 5);

    const desc = `${tx.recipient} - ${tx.purpose}`;
    doc.text(desc.length > 43 ? desc.slice(0, 42) + "..." : desc, colDescX + 2, y + 5);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(210, 40, 40);
    doc.text(fmtAmt(tx.amount), colCreditX - 2, y + 5, { align: "right" });

    doc.setTextColor(140, 138, 148);
    doc.text("-", colBalX - 2, y + 5, { align: "right" });

    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 25, 35);
    doc.text(fmtAmt(runningBalance), colEnd - 1, y + 5, { align: "right" });

    y += ROW_H;
  }

  // Table bottom border
  doc.setFillColor(105, 35, 110);
  doc.rect(ML, y, CW, 0.8, "F");
  y += 7;

  // ── SUMMARY ───────────────────────────────────────────────────
  if (y + 50 > PAGE_BOTTOM) {
    drawPageFooter(doc, pageNum, W);
    doc.addPage();
    pageNum++;
    y = 20;
  }

  doc.setFillColor(105, 35, 110);
  doc.rect(ML, y, CW, 7.5, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text("STATEMENT SUMMARY", ML + 3, y + 5.2);
  y += 9;

  const totalDebits = sumInPeriod;
  const summaryRows: [string, string, boolean][] = [
    ["Opening Balance", "Rs. " + fmtAmt(openingBalance), false],
    [
      "Total Debit Transactions",
      `${txInPeriod.length} transaction(s)    Rs. ${fmtAmt(totalDebits)}`,
      false,
    ],
    ["Total Credit Transactions", "Rs. 0.00", false],
    ["Closing Balance", "Rs. " + fmtAmt(closingBalance), true],
  ];

  for (let i = 0; i < summaryRows.length; i++) {
    const [label, val, highlight] = summaryRows[i];
    const ry = y + i * 8.5;

    if (highlight) {
      doc.setFillColor(105, 35, 110);
      doc.rect(ML, ry, CW, 8.5, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(255, 255, 255);
      doc.text(label, ML + 4, ry + 5.8);
      doc.text(val, W - ML - 2, ry + 5.8, { align: "right" });
    } else {
      if (i % 2 === 0) {
        doc.setFillColor(248, 245, 252);
      } else {
        doc.setFillColor(255, 255, 255);
      }
      doc.rect(ML, ry, CW, 8.5, "F");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(90, 85, 100);
      doc.text(label, ML + 4, ry + 5.8);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(30, 25, 35);
      doc.text(val, W - ML - 2, ry + 5.8, { align: "right" });
    }
  }

  y += summaryRows.length * 8.5 + 8;

  // ── DISCLAIMER ────────────────────────────────────────────────
  doc.setFillColor(248, 248, 252);
  doc.rect(ML, y, CW, 16, "F");
  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.5);
  doc.setTextColor(120, 118, 130);
  doc.text(
    "IMPORTANT: This is a computer-generated statement and does not require a signature.",
    W / 2,
    y + 5.5,
    { align: "center" },
  );
  doc.text(
    "For any discrepancies, contact Meezan Bank within 30 days at 021-111-331-331 or customerservice@meezanbank.com",
    W / 2,
    y + 11,
    { align: "center" },
  );

  drawPageFooter(doc, pageNum, W);

  const startStr = fmtDate(startDate).replace(/\//g, "-");
  const endStr = fmtDate(endDate).replace(/\//g, "-");
  doc.save(`Meezan Bank Statement - ${startStr} to ${endStr}.pdf`);
}
