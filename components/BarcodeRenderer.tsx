
import React, { useEffect, useRef, useState } from 'react';
import JsBarcode from 'jsbarcode';
import { Download, Copy, Check, FileCode } from 'lucide-react';

interface BarcodeRendererProps {
  isbn: string;
  config: {
    width: number;
    height: number;
    displayValue: boolean;
    fontSize: number;
    margin: number;
    background: string;
    lineColor: string;
  };
}

export const BarcodeRenderer: React.FC<BarcodeRendererProps> = ({ isbn, config }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const cleanIsbn = isbn.replace(/[- ]/g, "");
    if (!cleanIsbn) return;

    if (canvasRef.current) {
      JsBarcode(canvasRef.current, cleanIsbn, {
        format: cleanIsbn.length === 10 ? "CODE128" : "EAN13",
        ...config
      });
    }
    if (svgRef.current) {
      JsBarcode(svgRef.current, cleanIsbn, {
        format: cleanIsbn.length === 10 ? "CODE128" : "EAN13",
        ...config
      });
    }
  }, [isbn, config]);

  const handleDownloadPNG = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = `isbn-${isbn}.png`;
    link.click();
  };

  const handleDownloadSVG = () => {
    if (!svgRef.current) return;
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const svgBlob = new Blob([svgData], {type:"image/svg+xml;charset=utf-8"});
    const url = URL.createObjectURL(svgBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `isbn-${isbn}.svg`;
    link.click();
  };

  const handleCopy = async () => {
    if (!canvasRef.current) return;
    try {
      canvasRef.current.toBlob(async (blob) => {
        if (blob) {
          const item = new ClipboardItem({ "image/png": blob });
          await navigator.clipboard.write([item]);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }
      });
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <div className="flex flex-col items-center bg-white p-6 rounded-2xl shadow-xl border border-slate-100">
      <div className="bg-white p-4 rounded-lg overflow-hidden flex items-center justify-center min-h-[180px] w-full border border-dashed border-slate-200 mb-6">
        <canvas ref={canvasRef} className="max-w-full h-auto hidden" />
        <svg ref={svgRef} className="max-w-full h-auto" />
      </div>
      
      <div className="grid grid-cols-1 gap-2 w-full">
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleDownloadPNG}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors"
          >
            <Download size={16} /> PNG
          </button>
          <button
            onClick={handleDownloadSVG}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors"
          >
            <FileCode size={16} /> SVG
          </button>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-200 transition-colors"
        >
          {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
          {copied ? "Copied" : "Copy to Clipboard"}
        </button>
      </div>
    </div>
  );
};
