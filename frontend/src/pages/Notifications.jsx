import React from 'react';
import { Bell, CheckCheck, AlertCircle, AlertTriangle, Info, Check } from 'lucide-react';

export default function Notifications({
  notifications = [],
  onMarkAsRead,
  onMarkAllAsRead
}) {
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Bildirimler ve Sağlık Uyarıları</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Cihaz durumu, doktor kural motoru alarmları ve ölçüm bildirimleri
          </p>
        </div>

        {unreadCount > 0 && (
          <button className="action-btn btn-outline" onClick={onMarkAllAsRead}>
            <CheckCheck size={16} /> Tümünü Okundu İşaretle ({unreadCount})
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {notifications.length === 0 ? (
          <div className="table-card" style={{ textAlign: 'center', padding: '40px' }}>
            <Bell size={32} style={{ color: 'var(--text-light)', margin: '0 auto 10px' }} />
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Henüz kayıtlı bildirim bulunmuyor.</p>
          </div>
        ) : (
          notifications.map((notif) => {
            const isCrit = notif.severity === 'critical';
            const isWarn = notif.severity === 'warning';

            return (
              <div
                key={notif.id}
                className="metric-card"
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  borderLeft: `4px solid ${isCrit ? '#ef4444' : isWarn ? '#f59e0b' : '#0284c7'}`,
                  background: notif.is_read ? 'var(--bg-card)' : 'var(--bg-subtle)',
                  padding: '16px 20px',
                  gap: '16px'
                }}
              >
                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: isCrit ? '#fef2f2' : isWarn ? '#fffbeb' : '#e0f2fe',
                    color: isCrit ? '#ef4444' : isWarn ? '#f59e0b' : '#0284c7',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    {isCrit ? <AlertCircle size={20} /> : isWarn ? <AlertTriangle size={20} /> : <Info size={20} />}
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-main)' }}>
                        {notif.title}
                      </h4>
                      {!notif.is_read && (
                        <span className="status-badge critical" style={{ fontSize: '10px' }}>
                          Yeni
                        </span>
                      )}
                    </div>

                    <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px', lineHeight: 1.4 }}>
                      {notif.message}
                    </p>

                    <div style={{ fontSize: '11px', color: 'var(--text-light)', marginTop: '8px', fontFamily: 'var(--font-mono)' }}>
                      {notif.created_at}
                    </div>
                  </div>
                </div>

                {!notif.is_read && (
                  <button
                    className="action-btn btn-outline"
                    onClick={() => onMarkAsRead(notif.id)}
                    style={{ padding: '6px 10px', fontSize: '11px', flexShrink: 0 }}
                    title="Okundu olarak işaretle"
                  >
                    <Check size={14} /> Okundu
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
