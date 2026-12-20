import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { ShieldCheck, AlertTriangle, Calendar } from 'lucide-react';

export default function MemberQRPass({ user }) {
  if (!user?._id) return null;

  const isActive =
    user.planExpiryDate && new Date(user.planExpiryDate) > new Date();
  const daysLeft = isActive
    ? Math.ceil(
        (new Date(user.planExpiryDate) - new Date()) / (1000 * 60 * 60 * 24)
      )
    : 0;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col items-center text-center shadow-xl">
      <div className="mb-3">
        {isActive ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
            <ShieldCheck className="w-4 h-4" /> Active Gate Pass ({daysLeft}d left)
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-1 rounded-full">
            <AlertTriangle className="w-4 h-4" /> Membership Expired
          </span>
        )}
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-lg my-3">
        <QRCodeSVG value={user._id} size={160} level="H" />
      </div>

      <h4 className="text-lg font-black text-white mt-2">{user.name}</h4>
      <p className="text-xs text-zinc-400 mt-1">
        Plan:{' '}
        <span className="text-red-400 font-bold">
          {user.membershipPlan || 'Free Trial'}
        </span>
      </p>

      {user.planExpiryDate && (
        <p className="text-xs text-zinc-500 mt-2 inline-flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" />
          Valid Till: {new Date(user.planExpiryDate).toLocaleDateString('en-IN')}
        </p>
      )}
    </div>
  );
}
