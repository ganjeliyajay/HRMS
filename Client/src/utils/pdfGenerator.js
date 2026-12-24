import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const downloadPayslipPDF = (payslip) => {
    if (!payslip) return;

    const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
    });

    // 1. Header Banner
    doc.setFillColor(30, 64, 175); // Blue 800
    doc.rect(0, 0, 210, 32, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text(payslip.company?.name || "HEMS CORPORATE HRMS", 14, 15);

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(payslip.company?.address || "Cyber City, Bengaluru, Karnataka, India", 14, 22);
    doc.text(`Email: ${payslip.company?.email || "hr@company.com"}`, 14, 27);

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("SALARY PAYSLIP", 196, 17, { align: "right" });
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(`Period: ${payslip.period || "Monthly"}`, 196, 25, { align: "right" });

    // 2. Employee Info Grid
    doc.setTextColor(17, 24, 39);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("Employee Information", 14, 42);

    const empInfo = [
        ["Employee Name:", payslip.employee?.name || "N/A", "Payslip ID:", payslip.payslipId || "N/A"],
        ["Employee ID:", payslip.employee?.employeeId || "N/A", "Pay Date:", payslip.paymentDate ? new Date(payslip.paymentDate).toLocaleDateString() : "Pending"],
        ["Department:", payslip.employee?.department || "N/A", "Designation:", payslip.employee?.designation || "N/A"],
        ["Email:", payslip.employee?.email || "N/A", "Payment Status:", payslip.paymentStatus || "Pending"]
    ];

    autoTable(doc, {
        startY: 45,
        theme: "plain",
        styles: { fontSize: 8.5, cellPadding: 2 },
        columnStyles: {
            0: { fontStyle: "bold", textColor: [75, 85, 99], cellWidth: 32 },
            1: { cellWidth: 68 },
            2: { fontStyle: "bold", textColor: [75, 85, 99], cellWidth: 30 },
            3: { cellWidth: 60 }
        },
        body: empInfo
    });

    // 3. Earnings & Deductions Tables
    const startTableY = doc.lastAutoTable.finalY + 8;

    const earningsRows = (payslip.earnings || []).map(e => [e.title, `INR ${Number(e.amount || 0).toLocaleString("en-IN")}`]);
    earningsRows.push([{ content: "Total Gross Pay", styles: { fontStyle: "bold", textColor: [30, 64, 175] } }, { content: `INR ${Number(payslip.grossSalary || 0).toLocaleString("en-IN")}`, styles: { fontStyle: "bold" } }]);

    const deductionsRows = (payslip.deductions || []).map(d => [d.title, `INR ${Number(d.amount || 0).toLocaleString("en-IN")}`]);
    deductionsRows.push([{ content: "Total Deductions", styles: { fontStyle: "bold", textColor: [220, 38, 38] } }, { content: `INR ${Number(payslip.totalDeductions || 0).toLocaleString("en-IN")}`, styles: { fontStyle: "bold" } }]);

    autoTable(doc, {
        startY: startTableY,
        head: [["Earnings", "Amount"]],
        body: earningsRows,
        margin: { left: 14, right: 110 },
        theme: "striped",
        headStyles: { fillColor: [37, 99, 235], fontSize: 9 },
        styles: { fontSize: 8.5, cellPadding: 2.5 }
    });

    autoTable(doc, {
        startY: startTableY,
        head: [["Deductions", "Amount"]],
        body: deductionsRows,
        margin: { left: 110, right: 14 },
        theme: "striped",
        headStyles: { fillColor: [225, 29, 72], fontSize: 9 },
        styles: { fontSize: 8.5, cellPadding: 2.5 }
    });

    // 4. Late Penalty Breakdown Note (if applicable)
    let currentY = Math.max(doc.lastAutoTable.finalY, startTableY + 45) + 4;
    if (payslip.latePenaltyBreakdown && payslip.latePenaltyBreakdown.length > 0) {
        doc.setTextColor(180, 83, 9);
        doc.setFontSize(8);
        doc.setFont("helvetica", "bold");
        doc.text("Late Attendance Penalty Audit:", 14, currentY);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(100, 116, 139);
        const breakdownText = payslip.latePenaltyBreakdown.map(
            item => `• Incident #${item.lateArrivalNumber} (${new Date(item.date).toLocaleDateString("en-IN")}): INR ${item.penaltyAmount}`
        ).slice(0, 3).join("   |   ");
        doc.text(breakdownText, 14, currentY + 4);
        currentY += 8;
    }

    // 4.1. Excess / Unpaid Leave Audit Note (if applicable)
    if (payslip.excessLeaveBreakdown && payslip.excessLeaveBreakdown.length > 0) {
        doc.setTextColor(190, 24, 93);
        doc.setFontSize(8);
        doc.setFont("helvetica", "bold");
        doc.text("Excess / Unpaid Leave Salary Deductions:", 14, currentY);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(100, 116, 139);
        const leaveBreakdownText = payslip.excessLeaveBreakdown.map(
            item => `• ${new Date(item.leaveStartDate).toLocaleDateString("en-IN")}: ${item.excessDays} unpaid day(s) @ INR ${item.dailyRate}/day = -INR ${item.deductionAmount}`
        ).slice(0, 3).join("   |   ");
        doc.text(leaveBreakdownText, 14, currentY + 4);
        currentY += 8;
    }

    // 5. Net Salary Highlight Box
    const finalY = currentY + 2;
    doc.setFillColor(243, 244, 246);
    doc.roundedRect(14, finalY, 182, 22, 3, 3, "F");

    doc.setTextColor(31, 41, 55);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("NET TAKE-HOME SALARY:", 20, finalY + 13);

    doc.setTextColor(16, 185, 129); // Emerald
    doc.setFontSize(16);
    doc.text(`INR ${Number(payslip.netSalary || 0).toLocaleString("en-IN")}`, 188, finalY + 14, { align: "right" });

    // 5. Signatures & Footer
    doc.setTextColor(156, 163, 175);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text("This is a computer-generated salary slip and requires no physical signature.", 105, 275, { align: "center" });
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 105, 280, { align: "center" });

    doc.save(`${payslip.payslipId || "Payslip"}.pdf`);
};

export const exportTableToCSV = (data, filename = "report.csv") => {
    if (!data || !data.length) return;
    const headers = Object.keys(data[0]);
    const csvRows = [];
    csvRows.push(headers.join(","));

    for (const row of data) {
        const values = headers.map(header => {
            const val = row[header];
            const escaped = ("" + (val ?? "")).replace(/"/g, '""');
            return `"${escaped}"`;
        });
        csvRows.push(values.join(","));
    }

    const csvBlob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const objectUrl = URL.createObjectURL(csvBlob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 100);
};
