import React from 'react';
import { ShieldCheck, UserCheck, UserX, Stethoscope, Users, Eye, History, AlertTriangle } from 'lucide-react';

export default function AccessControl({
  permissions = [],
  onTogglePermission,
  onSwitchUser,
  users = [],
  auditLogs = []
}) {
  const doctorUser = users.find((u) => u.role === 'doctor');
  const familyUser = users.find((u) => u.role === 'family');

  const doctorPerm = permissions.find((p) => p.role === 'doctor');
  const familyPerm = permissions.find((p) => p.role === 'family');

  return (
    <div className="page-container">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Ailem ve Doktorum (Hasta İzin Yönetimi)</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          Sağlık verileriniz KVKK ve açık rıza ilkeleri uyarınca yalnızca izin verdiğiniz hekim ve yakınlarınızla paylaşılır.
        </p>
      </div>

      {/* Permissions Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* 1. Doctor Permission Card */}
        <div className="metric-card" style={{ gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div className="metric-icon-bubble cyan">
                <Stethoscope size={22} />
              </div>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 800 }}>{doctorPerm?.grantee_name || 'Dr. Mehmet Demir'}</h3>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Uzman Hekim • Takip & İzleme</span>
              </div>
            </div>

            <span className={`status-badge ${doctorPerm?.status === 'granted' ? 'normal' : 'critical'}`}>
              {doctorPerm?.status === 'granted' ? 'Yetkili (İzin Aktif)' : 'Erişim Kapalı'}
            </span>
          </div>

          <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            {doctorPerm?.status === 'granted'
              ? 'Dr. Mehmet Demir vital ölçüm eğilimlerinizi görüntüleyebilir ve kişisel takip kuralları belirleyebilir.'
              : 'Hekim yetkisi geçici olarak durduruldu. Doktor paneli üzerinden verileriniz görüntülenemez.'}
          </p>

          <div style={{ display: 'flex', gap: '10px', marginTop: 'auto' }}>
            <button
              className={`action-btn ${doctorPerm?.status === 'granted' ? 'btn-danger-outline' : 'btn-primary'}`}
              onClick={() => onTogglePermission(doctorPerm?.grantee_user_id, doctorPerm?.status === 'granted' ? 'revoked' : 'granted')}
            >
              {doctorPerm?.status === 'granted' ? <UserX size={15} /> : <UserCheck size={15} />}
              {doctorPerm?.status === 'granted' ? 'Hekim İznini Kaldır' : 'Hekim İznini Aç'}
            </button>

            {doctorUser && (
              <button
                className="action-btn btn-outline"
                onClick={() => onSwitchUser(doctorUser)}
                title="Hekim panelinin nasıl göründüğünü test edin"
              >
                <Eye size={15} /> Hekim Gözüyle Gör
              </button>
            )}
          </div>
        </div>

        {/* 2. Family Permission Card */}
        <div className="metric-card" style={{ gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div className="metric-icon-bubble green">
                <Users size={22} />
              </div>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 800 }}>{familyPerm?.grantee_name || 'Ayşe Bartın'}</h3>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Aile Gözlemcisi • 1. Derece Yakın</span>
              </div>
            </div>

            <span className={`status-badge ${familyPerm?.status === 'granted' ? 'normal' : 'critical'}`}>
              {familyPerm?.status === 'granted' ? 'Yetkili (İzin Aktif)' : 'Erişim Kapalı'}
            </span>
          </div>

          <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            {familyPerm?.status === 'granted'
              ? 'Yakınınız son ölçüm sonuçlarını ve olası dikkat bildirimlerini mobil/web üzerinden takip edebilir.'
              : 'Aile yakınınızın erişim izni kapatıldı. Ölçümler yakınınızla paylaşılmaz.'}
          </p>

          <div style={{ display: 'flex', gap: '10px', marginTop: 'auto' }}>
            <button
              className={`action-btn ${familyPerm?.status === 'granted' ? 'btn-danger-outline' : 'btn-primary'}`}
              onClick={() => onTogglePermission(familyPerm?.grantee_user_id, familyPerm?.status === 'granted' ? 'revoked' : 'granted')}
            >
              {familyPerm?.status === 'granted' ? <UserX size={15} /> : <UserCheck size={15} />}
              {familyPerm?.status === 'granted' ? 'Aile İznini Kaldır' : 'Aile İznini Aç'}
            </button>

            {familyUser && (
              <button
                className="action-btn btn-outline"
                onClick={() => onSwitchUser(familyUser)}
                title="Aile panelinin nasıl göründüğünü test edin"
              >
                <Eye size={15} /> Aile Gözüyle Gör
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Security and Consent Notice */}
      <div className="disclaimer-banner" style={{ background: '#f8fafc', borderColor: '#cbd5e1', color: '#334155' }}>
        <div className="disclaimer-content">
          <ShieldCheck size={20} color="#0284c7" />
          <span>
            <strong>Hasta Mahremiyeti ve Güvenlik Güvencesi:</strong> İzin değişiklikleri sunucu düzeyinde SQLite tablosunda anında işlenir.
            İzin iptal edildiğinde hekim veya aile oturumundan gelen tüm API sorguları anında <strong>HTTP 403 Forbidden</strong> ile engellenir.
          </span>
        </div>
      </div>

      {/* Audit Trail Log Table */}
      <div className="table-card">
        <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <History size={18} /> Güvenlik ve İzin Denetim Günlüğü (Audit Trail)
        </h3>
        <table className="styled-table">
          <thead>
            <tr>
              <th>Zaman Damgası</th>
              <th>Eylem</th>
              <th>Detay</th>
              <th>IP Adresi</th>
            </tr>
          </thead>
          <tbody>
            {auditLogs.slice(0, 8).map((log) => (
              <tr key={log.id}>
                <td style={{ fontFamily: 'var(--font-mono)' }}>{log.timestamp}</td>
                <td style={{ fontWeight: 700, color: 'var(--primary-blue)' }}>{log.action}</td>
                <td>{log.details}</td>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: '11px' }}>{log.ip_address}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
