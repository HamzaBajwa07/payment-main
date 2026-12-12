import jsPDF from "jspdf";
import meezanBankLogo from "@/assets/Meezan-Bank-Logo.png";

function numberToWords(num: number): string {
  const ones = ["", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE",
    "TEN", "ELEVEN", "TWELVE", "THIRTEEN", "FOURTEEN", "FIFTEEN", "SIXTEEN", "SEVENTEEN", "EIGHTEEN", "NINETEEN"];
  const tens = ["", "", "TWENTY", "THIRTY", "FORTY", "FIFTY", "SIXTY", "SEVENTY", "EIGHTY", "NINETY"];

  if (num === 0) return "ZERO";

  const convert = (n: number): string => {
    if (n < 20) return ones[n];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
    if (n < 1000) return ones[Math.floor(n / 100)] + " HUNDRED" + (n % 100 ? " " + convert(n % 100) : "");
    if (n < 100000) return convert(Math.floor(n / 1000)) + " THOUSAND" + (n % 1000 ? " " + convert(n % 1000) : "");
    if (n < 10000000) return convert(Math.floor(n / 100000)) + " LAC" + (n % 100000 ? " " + convert(n % 100000) : "");
    return convert(Math.floor(n / 10000000)) + " CRORE" + (n % 10000000 ? " " + convert(n % 10000000) : "");
  };

  return convert(Math.floor(num)) + " RUPEES ONLY";
}

interface ReceiptData {
  senderName: string;
  senderAccount: string;
  recipientName: string;
  recipientAccount: string;
  amount: number;
  purpose: string;
  type: "Donation" | "Zakat";
  referenceNumber?: string;
  transactionDate?: string;
}

function formatReceiptDate(date: Date) {
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function formatReceiptDateTime(date: Date) {
  return `${formatReceiptDate(date)} ${date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  })}`;
}

function maskAccount(account: string) {
  const normalized = account.replace(/\D/g, "");
  if (normalized.length <= 8) return account;
  return `${normalized.slice(0, 4)}***${normalized.slice(-4)}`;
}

async function loadImageData(url: string) {
  const response = await fetch(url);
  const blob = await response.blob();

  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function generateReceipt(data: ReceiptData) {
  const doc = new jsPDF("p", "mm", "a4");
  const pageWidth = 210;
  const pageHeight = 297;
  const centerX = pageWidth / 2;

  const now = data.transactionDate ? new Date(data.transactionDate) : new Date();
  const dateTime = formatReceiptDateTime(now);
  const referenceNumber = data.referenceNumber || Math.floor(100000 + Math.random() * 900000).toString();
  const amountFormatted = `Rs. ${data.amount.toLocaleString()}.00`;
  const amountInWords = numberToWords(data.amount);
  const logoData = await loadImageData(meezanBankLogo);
  const recipientTitle = `${data.recipientName.toUpperCase()} (${data.type.toUpperCase()})`;

  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageWidth, pageHeight, "F");

  doc.addImage(logoData, "PNG", 12, 10, 78, 22);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(20, 20, 20);
  doc.text("E-Receipt", 186, 17, { align: "right" });

  doc.setFontSize(9);
  doc.text("Date", 146, 27);
  doc.setTextColor(138, 61, 154);
  doc.text(dateTime, 188, 27, { align: "right" });
  doc.setTextColor(20, 20, 20);
  doc.text("Reference #", 152, 35);
  doc.setTextColor(138, 61, 154);
  doc.text(referenceNumber, 188, 35, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(20);
  doc.setTextColor(121, 41, 132);
  doc.text(data.senderName.toUpperCase(), centerX, 60, { align: "center" });

  doc.setFontSize(12);
  doc.setTextColor(179, 179, 179);
  doc.text("You have successfully transferred", centerX, 76, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(18);
  doc.setTextColor(22, 22, 22);
  doc.text(amountFormatted, centerX, 92, { align: "center" });

  doc.setFontSize(10);
  doc.setTextColor(121, 41, 132);
  doc.text(`(${amountInWords})`, centerX, 106, { align: "center", maxWidth: 170 });

  doc.setFontSize(16);
  doc.setTextColor(23, 154, 65);
  doc.text("From", centerX, 125, { align: "center" });

  doc.setFontSize(13);
  doc.setTextColor(121, 41, 132);
  doc.text("Account Number", centerX, 135, { align: "center" });

  doc.setFontSize(16);
  doc.setTextColor(20, 20, 20);
  doc.text(data.senderAccount, centerX, 146, { align: "center" });

  doc.setDrawColor(255, 203, 0);
  doc.setFillColor(255, 203, 0);
  for (let dotY = 154; dotY <= 171; dotY += 4) {
    doc.circle(centerX, dotY, 0.6, "F");
  }
  doc.setLineWidth(1.2);
  doc.line(centerX, 173, centerX, 186);
  doc.line(centerX, 186, centerX - 3, 182);
  doc.line(centerX, 186, centerX + 3, 182);

  doc.setFontSize(16);
  doc.setTextColor(23, 154, 65);
  doc.text("To", centerX, 203, { align: "center" });

  doc.setFontSize(16);
  doc.setTextColor(121, 41, 132);
  doc.text(recipientTitle, centerX, 214, { align: "center", maxWidth: 180 });

  doc.setFontSize(13);
  doc.text("Account Number", centerX, 224, { align: "center" });

  doc.setFontSize(16);
  doc.setTextColor(20, 20, 20);
  doc.text(data.recipientAccount, centerX, 235, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(`Purpose for Payment : ${data.purpose || "Donations"}`, centerX, 250, { align: "center" });

  doc.setFontSize(11);
  doc.text("Thank you for using Meezan Internet Banking", centerX, 268, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(191, 191, 191);
  doc.text("This is auto generated receipt therefore no signature is required.", centerX, 280, { align: "center" });

  doc.setFontSize(8);
  doc.setTextColor(121, 41, 132);
  doc.text("www.meezanbank.com", 56, 290, { align: "center" });
  doc.setTextColor(196, 196, 196);
  doc.text("|", 83, 290, { align: "center" });
  doc.setTextColor(130, 130, 130);
  doc.text("24/7 call center 111-331-331 & 331-332", 125, 290, { align: "center" });

  const filename = `${data.recipientName} - Rs.${data.amount.toLocaleString()} - ${formatReceiptDate(now).replace(/\//g, "-")}.pdf`;
  doc.save(filename);
}
