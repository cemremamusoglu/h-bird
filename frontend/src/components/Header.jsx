import React, { useState } from 'react';
import { Bell, ChevronDown, User, Volume2, VolumeX, Eye } from 'lucide-react';

export default function Header({
  currentUser,
  users = [],
  onSwitchUser,
  unreadCount = 0,
  onNavigateNotifications,
  voiceEnabled,
  onToggleVoice,
  highContrast,
  onToggleHighContrast
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <header className="top-header">
      <div className="header-greeting-wrapper">
        <div className="greeting-row">
          <h2 className="header-greeting">Merhaba {currentUser?.name?.split(' ')[0] || 'Fatih'}</h2>
          <span className="demo-veriler-pill">Demo veriler</span>
        </div>
        <p className="header-sub">Ölçümlerin ve paylaşım durumun burada.</p>
      </div>

      <div className="header-actions">
        {/* Quick Accessibility Toggles */}
        <button
          className={`icon-btn ${voiceEnabled ? 'active' : ''}`}
          onClick={onToggleVoice}
          title={voiceEnabled ? 'Sesli Rehber Açık (Tıklayıp Kapatın)' : 'Sesli Rehber Kapalı (Tıklayıp Açın)'}
        >
          {voiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>

        <button
          className={`icon-btn ${highContrast ? 'active' : ''}`}
          onClick={onToggleHighContrast}
          title="Yüksek Kontrast Erişilebilirlik Modu"
        >
          <Eye size={18} />
        </button>

        {/* Notifications Icon with dot */}
        <button
          className="icon-btn"
          onClick={onNavigateNotifications}
          title="Bildirimler"
        >
          <Bell size={18} />
          {unreadCount > 0 && <span className="notif-badge-dot" />}
        </button>

        {/* Role Switcher Dropdown */}
        <div className="user-profile-menu-container" style={{ position: 'relative' }}>
          <div
            className="user-profile-menu"
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            <div className="user-avatar">
              {currentUser?.name?.charAt(0) || 'F'}
            </div>
            <div className="user-info-text">
              <span className="user-name-label">{currentUser?.name || 'Fatih Bartın'}</span>
              <span className="user-role-badge">
                {currentUser?.role === 'patient' ? 'Hasta (Ana Kullanıcı)' :
                 currentUser?.role === 'doctor' ? 'Hekim (İzleme Paneli)' : 'Aile Yakını'}
              </span>
            </div>
            <ChevronDown size={14} color="#64748b" />
          </div>

          {dropdownOpen && (
            <div
              className="user-dropdown-menu"
              style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                marginTop: '8px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                boxShadow: 'var(--shadow-lg)',
                padding: '8px',
                width: '260px',
                zIndex: 100
              }}
            >
              <div style={{ padding: '6px 10px', fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
                BAŞKA BİR HESAPLA GİRİŞ YAPMAK İÇİN ÇIKIŞ YAPIN:
              </div>
              {users.slice(0, 1).map((u) => (
                <button
                  key={u.id}
                  onClick={() => {
                    onSwitchUser(u);
                    setDropdownOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    width: '100%',
                    padding: '8px 10px',
                    background: u.id === currentUser?.id ? 'var(--primary-light)' : 'transparent',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <User size={16} color={u.id === currentUser?.id ? '#0284c7' : '#64748b'} />
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)' }}>Çıkış Yap</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      Farklı bir hesapla giriş yap
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
