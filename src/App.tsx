/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Download, FileText } from 'lucide-react';
import { Document, Packer, Paragraph, ImageRun } from 'docx';

export default function App() {
  const width = 210;
  const height = 297;
  const marginLeft = 30;
  const marginTop = 20;
  const cols = 18;
  const rows = 25;
  const cellSize = 2.5;
  const largeCellSize = 10;

  const darkColor = "#0C0CAD";
  const lightColor = "#90CAF9";
  const darkStroke = 0.176; // ~0.5pt
  const lightStroke = 0.106; // ~0.3pt

  const svgContent = `<svg width="210mm" height="297mm" viewBox="0 0 210 297" xmlns="http://www.w3.org/2000/svg">
  <rect width="210" height="297" fill="white" />
  <!-- Vertical Lines -->
  ${Array.from({ length: cols * 4 + 1 }).map((_, i) => {
    const x = marginLeft + i * cellSize;
    if (x > width) return '';
    const isMajor = i % 4 === 0;
    return `<line x1="${x}" y1="${marginTop}" x2="${x}" y2="${marginTop + rows * largeCellSize}" stroke="${isMajor ? darkColor : lightColor}" stroke-width="${isMajor ? darkStroke : lightStroke}" />`;
  }).filter(Boolean).join('\n  ')}
  <!-- Horizontal Lines -->
  ${Array.from({ length: rows * 4 + 1 }).map((_, i) => {
    const y = marginTop + i * cellSize;
    if (y > height) return '';
    const isMajor = i % 4 === 0;
    return `<line x1="${marginLeft}" y1="${y}" x2="${marginLeft + cols * largeCellSize}" y2="${y}" stroke="${isMajor ? darkColor : lightColor}" stroke-width="${isMajor ? darkStroke : lightStroke}" />`;
  }).filter(Boolean).join('\n  ')}
</svg>`;

  const handleDownloadSVG = () => {
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vo-o-li-hoc-sinh.svg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportDocx = async () => {
    // 1. Convert SVG to PNG using Canvas for high quality
    const svgBlob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    
    const img = new Image();
    img.src = url;
    
    await new Promise((resolve) => {
      img.onload = resolve;
    });

    const canvas = document.createElement('canvas');
    const scale = 4; // High resolution scale
    canvas.width = width * 3.78 * scale; // mm to px approx (1mm = 3.78px)
    canvas.height = height * 3.78 * scale;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }

    const pngDataUrl = canvas.toDataURL('image/png');
    const response = await fetch(pngDataUrl);
    const arrayBuffer = await response.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    // 2. Create Word Document
    const doc = new Document({
      sections: [{
        properties: {
          page: {
            size: {
              width: `${width}mm`,
              height: `${height}mm`,
            },
            margin: {
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
            },
          },
        },
        children: [
          new Paragraph({
            children: [
              new ImageRun({
                data: uint8Array,
                transformation: {
                  width: width * 3.78, // Convert mm to points approx
                  height: height * 3.78,
                },
              } as any),
            ],
          }),
        ],
      }],
    });

    // 3. Save the document
    const blob = await Packer.toBlob(doc);
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = 'vo-o-li-hoc-sinh.docx';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(downloadUrl);
    URL.revokeObjectURL(url);
  };

  const verticalLines = [];
  for (let i = 0; i <= cols * 4; i++) {
    const x = marginLeft + i * cellSize;
    if (x > width) break;
    const isMajor = i % 4 === 0;
    verticalLines.push(
      <line
        key={`v-${i}`}
        x1={x}
        y1={marginTop}
        x2={x}
        y2={marginTop + rows * largeCellSize}
        stroke={isMajor ? darkColor : lightColor}
        strokeWidth={isMajor ? darkStroke : lightStroke}
      />
    );
  }

  const horizontalLines = [];
  for (let i = 0; i <= rows * 4; i++) {
    const y = marginTop + i * cellSize;
    if (y > height) break;
    const isMajor = i % 4 === 0;
    horizontalLines.push(
      <line
        key={`h-${i}`}
        x1={marginLeft}
        y1={y}
        x2={marginLeft + cols * largeCellSize}
        y2={y}
        stroke={isMajor ? darkColor : lightColor}
        strokeWidth={isMajor ? darkStroke : lightStroke}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center p-8 overflow-auto">
      <div className="max-w-4xl w-full flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Vở Ô Li Học Sinh</h1>
          <p className="text-gray-600">Thiết kế trang giấy kẻ ô li chuẩn tiểu học Việt Nam</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleDownloadSVG}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium transition-all shadow-md active:transform active:scale-95"
          >
            <Download size={18} />
            Tải SVG
          </button>
          <button
            onClick={handleExportDocx}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-lg font-medium transition-all shadow-md active:transform active:scale-95"
          >
            <FileText size={18} />
            Xuất Word (.docx)
          </button>
        </div>
      </div>

      <div className="bg-white shadow-2xl mb-12 border border-gray-200" style={{ width: '210mm', height: '297mm' }}>
        <svg
          width="210mm"
          height="297mm"
          viewBox="0 0 210 297"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          <rect width="210" height="297" fill="white" />
          {verticalLines}
          {horizontalLines}
        </svg>
      </div>
      
      <div className="max-w-2xl w-full bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
        <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
          <span className="w-2 h-6 bg-blue-600 rounded-full"></span>
          Thông tin kỹ thuật
        </h2>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Kích thước</p>
            <p className="text-sm font-medium">A4 (210 x 297 mm)</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Ô li chuẩn</p>
            <p className="text-sm font-medium">10 x 10 mm (4 ô nhỏ)</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Lề giấy</p>
            <p className="text-sm font-medium">Trái: 30mm | Trên: 20mm</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Số lượng</p>
            <p className="text-sm font-medium">18 cột x 25 dòng</p>
          </div>
        </div>

        <h2 className="text-xl font-bold mb-4 text-gray-800">Mã SVG nguồn</h2>
        <textarea
          readOnly
          className="w-full h-48 p-4 font-mono text-[10px] bg-gray-900 text-gray-300 border-none rounded-xl focus:ring-0"
          value={svgContent}
        />
      </div>
    </div>
  );
}
