import React from 'react';
import { LayoutDashboard, History, Smartphone, Users, Bell, Settings, FileText, Sparkles } from 'lucide-react';

export default function Sidebar({ activePage, onNavigate, unreadCount = 0, onStartDemoTour }) {
  const navItems = [
    { id: 'overview', label: 'Genel Bakış', icon: LayoutDashboard },
    { id: 'history', label: 'Ölçüm Geçmişi', icon: History },
    { id: 'device', label: 'Cihazım', icon: Smartphone },
    { id: 'sharing', label: 'Ailem ve Doktorum', icon: Users },
    { id: 'notifications', label: 'Bildirimler', icon: Bell, badge: unreadCount },
    { id: 'settings', label: 'Ayarlar', icon: Settings },
    { id: 'docs', label: 'Dokümantasyon (IEC/ISO)', icon: FileText }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <img src="/logo.svg" alt="H-bird Logo" className="brand-icon" />
        <div className="brand-text-wrapper">
          <span className="brand-title">H-bird</span>
          <span className="brand-sub">Sağlık Takip Sistemi</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              <Icon size={18} />
              <span>{item.label}</span>
              {item.badge > 0 && <span className="nav-badge">{item.badge}</span>}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="demo-tour-banner" onClick={onStartDemoTour}>
          <h4>
            <Sparkles size={16} /> Eğitmen Demo Turu
          </h4>
          <p>Rapor adımlarını canlı sunmak için 15 adımlı rehberi başlatın.</p>
        </div>
      </div>
    </aside>
  );
}
