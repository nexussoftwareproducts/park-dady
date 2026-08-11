'use client';

import React, { useState } from 'react';
import { ScanLine, CheckCircle2, XCircle, QrCode } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function GateScannerPage() {
  const [scanResult, setScanResult] = useState<{
    success: boolean;
    ticketCode: string;
    message: string;
  } | null>(null);

  const handleSimulateScan = () => {
    confetti({ particleCount: 60, spread: 50, origin: { y: 0.6 } });
    setScanResult({
      success: true,
      ticketCode: 'PD-4921-X9',
      message: 'Gate Access Granted • Slot P1-B12 Unlocked',
    });
  };

  return (
    <div className="max-w-md mx-auto space-y-6 animate-fadeIn py-4">
      <div className="text-center space-y-1">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-900 text-xs font-black">
          Gate Operations
        </span>
        <h1 className="text-2xl font-black text-zinc-950">Barrier Gate QR Scanner</h1>
        <p className="text-xs text-zinc-500">Scan driver QR ticket passes to validate entry/exit.</p>
      </div>

      <div className="bg-white border border-zinc-200 rounded-3xl p-8 shadow-md flex flex-col items-center justify-center space-y-6">
        <div className="relative w-56 h-56 rounded-3xl border-2 border-dashed border-zinc-950 bg-zinc-50 flex items-center justify-center overflow-hidden">
          <QrCode className="w-24 h-24 text-zinc-300" />
          <div className="absolute inset-x-0 top-0 h-1 bg-zinc-950 animate-bounce" />
        </div>

        <button
          onClick={handleSimulateScan}
          className="w-full py-3.5 rounded-2xl bg-zinc-950 hover:bg-zinc-800 text-white font-black text-xs shadow-md transition-all flex items-center justify-center gap-2"
        >
          <ScanLine className="w-4 h-4" />
          <span>Simulate Gate QR Pass Scan</span>
        </button>

        {scanResult && (
          <div className="w-full p-4 rounded-2xl bg-zinc-950 text-white text-xs space-y-1 animate-fadeIn">
            <div className="flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="w-4 h-4 text-white" />
              <span>{scanResult.ticketCode}</span>
            </div>
            <p className="text-zinc-300 text-[11px]">{scanResult.message}</p>
          </div>
        )}
      </div>
    </div>
  );
}
