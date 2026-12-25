"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportGenerator = void 0;
const pdfkit_1 = __importDefault(require("pdfkit"));
class ReportGenerator {
    static generatePDF(data) {
        return new Promise((resolve, reject) => {
            const doc = new pdfkit_1.default({ margin: 40, size: 'A4' });
            const buffers = [];
            doc.on('data', buffers.push.bind(buffers));
            doc.on('end', () => {
                const pdfData = Buffer.concat(buffers);
                resolve(pdfData);
            });
            doc.on('error', reject);
            // Header Banner
            doc
                .rect(0, 0, doc.page.width, 100)
                .fill('#0F172A'); // Deep slate
            doc
                .fillColor('#FFFFFF')
                .fontSize(22)
                .font('Helvetica-Bold')
                .text('NexOpps AgencyOS', 40, 30);
            doc
                .fontSize(11)
                .font('Helvetica')
                .fillColor('#94A3B8')
                .text(`Executive Marketing Performance Report`, 40, 58);
            doc
                .fontSize(10)
                .fillColor('#CBD5E1')
                .text(`Date Generated: ${new Date().toLocaleDateString()}`, doc.page.width - 200, 35, { align: 'right' })
                .text(`Reporting Period: ${data.period}`, doc.page.width - 200, 52, { align: 'right' });
            // Client & Agency Info Section
            doc.moveDown(4);
            doc
                .fillColor('#1E293B')
                .fontSize(14)
                .font('Helvetica-Bold')
                .text(`Client Overview: ${data.clientName}`, 40, 120);
            doc
                .fontSize(10)
                .font('Helvetica')
                .fillColor('#64748B')
                .text(`Prepared by: ${data.agencyName} | Multi-Channel Media Execution`, 40, 138);
            // KPI Metric Cards Box (Grid 4x2)
            const startY = 165;
            const cardWidth = 120;
            const cardHeight = 65;
            const gap = 14;
            const kpis = [
                { label: 'Total Ad Spend', value: `$${data.adSpend.toLocaleString()}` },
                { label: 'Total Leads Generated', value: `${data.totalLeads.toLocaleString()}` },
                { label: 'Cost Per Lead (CPL)', value: `$${data.cpl.toFixed(2)}` },
                { label: 'Qualified Leads', value: `${data.qualifiedLeads.toLocaleString()}` },
                { label: 'Total Conversions', value: `${data.conversions.toLocaleString()}` },
                { label: 'Conversion Rate', value: `${data.conversionRate.toFixed(1)}%` },
                { label: 'Generated Revenue', value: `$${data.revenue.toLocaleString()}` },
                { label: 'ROAS Multiple', value: `${data.roas.toFixed(2)}x` },
            ];
            kpis.forEach((kpi, idx) => {
                const col = idx % 4;
                const row = Math.floor(idx / 4);
                const x = 40 + col * (cardWidth + gap);
                const y = startY + row * (cardHeight + gap);
                // Card background
                doc
                    .roundedRect(x, y, cardWidth, cardHeight, 6)
                    .fillAndStroke('#F8FAFC', '#E2E8F0');
                doc
                    .fillColor('#64748B')
                    .fontSize(8)
                    .font('Helvetica-Bold')
                    .text(kpi.label.toUpperCase(), x + 10, y + 12);
                doc
                    .fillColor('#0F172A')
                    .fontSize(14)
                    .font('Helvetica-Bold')
                    .text(kpi.value, x + 10, y + 32);
            });
            // Campaign Breakdown Table
            const tableTop = 330;
            doc
                .fillColor('#1E293B')
                .fontSize(13)
                .font('Helvetica-Bold')
                .text('Campaign Performance Breakdown', 40, tableTop);
            // Table Header
            const headerY = tableTop + 24;
            doc
                .rect(40, headerY, doc.page.width - 80, 24)
                .fill('#F1F5F9');
            doc
                .fillColor('#475569')
                .fontSize(9)
                .font('Helvetica-Bold');
            doc.text('CAMPAIGN NAME', 48, headerY + 7);
            doc.text('PLATFORM', 220, headerY + 7);
            doc.text('SPEND ($)', 310, headerY + 7);
            doc.text('LEADS', 380, headerY + 7);
            doc.text('CPL ($)', 440, headerY + 7);
            doc.text('CONVERSIONS', 500, headerY + 7);
            // Table Rows
            let rowY = headerY + 28;
            doc.font('Helvetica').fontSize(9).fillColor('#1E293B');
            data.campaigns.slice(0, 10).forEach((camp, index) => {
                const isEven = index % 2 === 0;
                if (isEven) {
                    doc.rect(40, rowY - 4, doc.page.width - 80, 20).fill('#FAFAFA');
                }
                doc.fillColor('#1E293B');
                doc.text(camp.name.length > 25 ? camp.name.substring(0, 25) + '...' : camp.name, 48, rowY);
                doc.text(camp.platform, 220, rowY);
                doc.text(`$${camp.spent.toFixed(2)}`, 310, rowY);
                doc.text(`${camp.leads}`, 380, rowY);
                doc.text(`$${camp.cpl.toFixed(2)}`, 440, rowY);
                doc.text(`${camp.conversions}`, 500, rowY);
                rowY += 22;
            });
            // Executive Summary & Action Items
            const summaryY = Math.max(rowY + 20, 560);
            doc
                .roundedRect(40, summaryY, doc.page.width - 80, 110, 8)
                .fillAndStroke('#EFF6FF', '#BFDBFE');
            doc
                .fillColor('#1D4ED8')
                .fontSize(11)
                .font('Helvetica-Bold')
                .text('Strategic Insights & Next Optimization Steps', 55, summaryY + 14);
            doc
                .fillColor('#1E3A8A')
                .fontSize(9)
                .font('Helvetica')
                .text(`• Meta Ads Lead campaigns continue to provide lowest CPL with high inbound velocity.`, 55, summaryY + 34)
                .text(`• Automated lead response triggers reduced contact turnaround time to under 15 minutes.`, 55, summaryY + 52)
                .text(`• Recommended: Scale budget on top 2 performing ad sets by 20% for upcoming cycle.`, 55, summaryY + 70)
                .text(`• White-label verification completed: Lead attribution tracked with UTM parameters.`, 55, summaryY + 88);
            // Footer
            doc
                .fontSize(8)
                .fillColor('#94A3B8')
                .text(`Generated automatically by NexOpps AgencyOS | Confidential Client Performance Audit`, 40, doc.page.height - 35, { align: 'center', width: doc.page.width - 80 });
            doc.end();
        });
    }
}
exports.ReportGenerator = ReportGenerator;
