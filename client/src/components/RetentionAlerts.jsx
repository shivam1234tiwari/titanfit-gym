import React, { useEffect, useState } from 'react';
import { AlertTriangle, Clock, UserX, Phone, MessageCircle, RefreshCw } from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function RetentionAlerts() {
  const [activeTab, setActiveTab] = useState('atRisk');
  const [summary, setSummary] = useState({
    atRiskCount: 0,
    expiringSoonCount: 0,
    expiredCount: 0,
  });
  const [lists, setLists] = useState({
    atRisk: [],
    expiringSoon: [],
    expired: [],
  });
  const [loading, setLoading] = useState(true);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/attendance/at-risk`);
      const data = await res.json();
      if (data.success) {
        setSummary(data.summary);
        setLists(data.data);
      }
    } catch (err) {
      console.error('Retention fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const currentList = lists[activeTab] || [];

  const getWhatsAppUrl = (member) => {
    const phone = String(member.phoneNumber || '').replace(/\D/g, '');
    const msg =
      activeTab === 'expired'
        ? `Hi ${member.name}, your TitanFit Gym (${member.membershipPlan}) plan has expired. Renew today to keep your QR Gate Pass active!`
        : activeTab === 'expiringSoon'
        ? `Hi ${member.name}, your TitanFit Gym plan expires in ${member.daysLeft} day(s). Let us know if you'd like to renew early!`
        : `Hi ${member.name}, we missed you at TitanFit Gym! Everything good? Let's plan your next session.`;
    return `https://wa.me/91${phone}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 text-red-500 font-bold text-sm uppercase tracking-wider">
          <AlertTriangle className="w-5 h-5" />
          <span>Admin Retention & Churn Alerts</span>
        </div>
        <button
          type="button"
          onClick={fetchAlerts}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-300 bg-zinc-950 border border-zinc-800 hover:border-red-500 px-3 py-1.5 rounded-xl transition"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {/* Summary Cards / Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('atRisk')}
          className={`p-4 rounded-xl border text-left transition ${
            activeTab === 'atRisk'
              ? 'bg-amber-500/10 border-amber-500/40'
              : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-400">At-Risk (10d+ Absent)</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-white mt-1">{summary.atRiskCount}</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('expiringSoon')}
          className={`p-4 rounded-xl border text-left transition ${
            activeTab === 'expiringSoon'
              ? 'bg-blue-500/10 border-blue-500/40'
              : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-400">Expiring (Next 7 Days)</span>
            <Clock className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-2xl font-black text-white mt-1">{summary.expiringSoonCount}</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('expired')}
          className={`p-4 rounded-xl border text-left transition ${
            activeTab === 'expired'
              ? 'bg-red-500/10 border-red-500/40'
              : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-red-400">Expired Plans</span>
            <UserX className="w-4 h-4 text-red-400" />
          </div>
          <p className="text-2xl font-black text-white mt-1">{summary.expiredCount}</p>
        </button>
      </div>

      {/* Member Action List */}
      {loading ? (
        <p className="text-xs text-zinc-500">Scanning member attendance & expiry records...</p>
      ) : currentList.length === 0 ? (
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-6 text-center text-xs text-zinc-400">
          No members in this category right now. Great retention!
        </div>
      ) : (
        <div className="space-y-2.5 max-h-80 overflow-y-auto">
          {currentList.map((member) => (
            <div
              key={member._id}
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm font-bold text-white">
                  {member.name}{' '}
                  <span className="text-[11px] font-semibold text-zinc-400 ml-1">
                    ({member.membershipPlan || 'Free Trial'})
                  </span>
                </p>
                <p className="text-xs text-red-400 mt-0.5">{member.reason}</p>
                {member.assignedTrainer?.name && (
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    Trainer: {member.assignedTrainer.name}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {member.phoneNumber && (
                  <>
                    <a
                      href={`tel:+91${member.phoneNumber}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-zinc-200 bg-zinc-900 border border-zinc-700 hover:border-zinc-500 px-3 py-1.5 rounded-lg transition"
                    >
                      <Phone className="w-3.5 h-3.5" /> Call
                    </a>
                    <a
                      href={getWhatsAppUrl(member)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 px-3 py-1.5 rounded-lg transition"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                    </a>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
