import React, { useEffect, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { ShieldCheck, ShieldAlert, ScanLine, Users } from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function GateScanner() {
  const [scanResult, setScanResult] = useState(null);
  const [crowd, setCrowd] = useState({ activeCount: 0, level: 'Low' });
  const [recentLogs, setRecentLogs] = useState([]);

  const fetchAttendanceData = async () => {
    try {
      const [crowdRes, logsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/attendance/live-crowd`),
        fetch(`${API_BASE_URL}/api/attendance/recent`),
      ]);
      const crowdData = await crowdRes.json();
      const logsData = await logsRes.json();

      if (crowdData.success) {
        setCrowd({ activeCount: crowdData.activeCount, level: crowdData.level });
      }
      if (logsData.success) {
        setRecentLogs(logsData.data);
      }
    } catch (err) {
      console.error('Attendance fetch error:', err);
    }
  };

  useEffect(() => {
    fetchAttendanceData();

    const scanner = new Html5QrcodeScanner('qr-reader', {
      fps: 10,
      qrbox: { width: 240, height: 240 },
    });

    scanner.render(
      async (decodedText) => {
        try {
          const res = await fetch(`${API_BASE_URL}/api/attendance/checkin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ memberId: decodedText }),
          });
          const data = await res.json();
          setScanResult(data);
          fetchAttendanceData();
        } catch {
          setScanResult({
            access: 'DENIED',
            message: 'Network error verifying QR code.',
          });
        }
      },
      () => {}
    );

    return () => {
      scanner.clear().catch(() => {});
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Live Crowd Strip */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-zinc-300 text-sm font-semibold">
          <Users className="w-5 h-5 text-red-500" />
          <span>Live Gym Occupancy (Last 90 mins)</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-lg font-black text-white">{crowd.activeCount}</span>
          <span
            className={`text-xs font-bold px-2.5 py-1 rounded-full ${
              crowd.level === 'Low'
                ? 'bg-emerald-500/10 text-emerald-400'
                : crowd.level === 'Moderate'
                ? 'bg-amber-500/10 text-amber-400'
                : 'bg-red-500/10 text-red-400'
            }`}
          >
            {crowd.level}
          </span>
        </div>
      </div>

      {/* Scanner Box */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-lg mx-auto">
        <div className="flex items-center gap-2 text-red-500 font-bold text-sm uppercase tracking-wider mb-4">
          <ScanLine className="w-5 h-5" />
          <span>Reception Gate QR Check-In</span>
        </div>

        <div
          id="qr-reader"
          className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950"
        />

        {scanResult && (
          <div
            className={`mt-5 p-4 rounded-xl border flex items-start gap-3 ${
              scanResult.access === 'GRANTED'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-red-500/10 border-red-500/30 text-red-300'
            }`}
          >
            {scanResult.access === 'GRANTED' ? (
              <ShieldCheck className="w-6 h-6 shrink-0 text-emerald-400" />
            ) : (
              <ShieldAlert className="w-6 h-6 shrink-0 text-red-500" />
            )}
            <div>
              <p className="font-black text-sm">
                {scanResult.memberName || 'Unknown User'}
              </p>
              <p className="text-xs mt-0.5">{scanResult.message}</p>
            </div>
          </div>
        )}
      </div>

      {/* Recent Scans Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <h4 className="text-sm font-bold text-white mb-4">Recent Gate Scans</h4>
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {recentLogs.length === 0 ? (
            <p className="text-xs text-zinc-500">No scans recorded yet.</p>
          ) : (
            recentLogs.map((log) => (
              <div
                key={log._id}
                className="flex items-center justify-between text-xs bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5"
              >
                <div>
                  <p className="font-bold text-white">
                    {log.user?.name || 'Member'}
                  </p>
                  <p className="text-zinc-500">{log.planAtCheckIn}</p>
                </div>
                <div className="text-right">
                  <span
                    className={`font-bold ${
                      log.status === 'GRANTED'
                        ? 'text-emerald-400'
                        : 'text-red-400'
                    }`}
                  >
                    {log.status === 'GRANTED' ? 'GRANTED' : 'EXPIRED'}
                  </span>
                  <p className="text-zinc-500">
                    {new Date(log.checkInTime).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
