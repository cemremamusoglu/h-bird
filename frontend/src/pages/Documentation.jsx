import React, { useState, useEffect } from 'react';
import {
  FileText,
  ShieldCheck,
  AlertTriangle,
  GitBranch,
  CheckCircle,
  Database,
  Layers,
  ArrowRight
} from 'lucide-react';

export default function Documentation() {
  const [activeTab, setActiveTab] = useState('srs');
  const [requirements, setRequirements] = useState([]);
  const [testCases, setTestCases] = useState([]);
  const [risks, setRisks] = useState([]);

  useEffect(() => {
    fetch('/api/docs/requirements')
      .then((r) => r.json())
      .then((data) => { if (data.success) setRequirements(data.requirements); })
      .catch((err) => console.error(err));

    fetch('/api/docs/test-cases')
      .then((r) => r.json())
      .then((data) => { if (data.success) setTestCases(data.testCases); })
      .catch((err) => console.error(err));

    fetch('/api/docs/risks')
      .then((r) => r.json())
      .then((data) => { if (data.success) setRisks(data.risks); })
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="page-container">
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Mühendislik & Standart Dokümantasyonu</h2>
          <span className="demo-veriler-pill">IEC 62304 / ISO 14971</span>
        </div>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          H-bird taşınabilir sağlık takip sistemi için medikal yazılım yaşam döngüsü ve risk analizi
        </p>
      </div>

      {/* Tabs */}
      <div className="button-group-pills">
        <button
          className={`pill-btn ${activeTab === 'srs' ? 'active' : ''}`}
          onClick={() => setActiveTab('srs')}
        >
          <Layers size={14} style={{ marginRight: '4px' }} /> Yazılım Gereksinimleri (SRS)
        </button>
        <button
          className={`pill-btn ${activeTab === 'arch' ? 'active' : ''}`}
          onClick={() => setActiveTab('arch')}
        >
          <GitBranch size={14} style={{ marginRight: '4px' }} /> Sistem Mimarisi & Veri Akışı
        </button>
        <button
          className={`pill-btn ${activeTab === 'risk' ? 'active' : ''}`}
          onClick={() => setActiveTab('risk')}
        >
          <AlertTriangle size={14} style={{ marginRight: '4px' }} /> ISO 14971 Risk Analizi
        </button>
        <button
          className={`pill-btn ${activeTab === 'rtm' ? 'active' : ''}`}
          onClick={() => setActiveTab('rtm')}
        >
          <CheckCircle size={14} style={{ marginRight: '4px' }} /> İzlenebilirlik Matrisi (RTM) & Testler
        </button>
      </div>

      {/* TAB 1: SRS */}
      {activeTab === 'srs' && (
        <div className="table-card">
          <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '14px' }}>
            Yazılım Gereksinimleri Şartnamesi (IEC 62304 Class B Kapsamı)
          </h3>
          <table className="styled-table">
            <thead>
              <tr>
                <th>Gereksinim ID</th>
                <th>Kategori</th>
                <th>Başlık</th>
                <th>Tanım ve Kabul Kriteri</th>
                <th>IEC 62304 Sınıfı</th>
                <th>Durum</th>
              </tr>
            </thead>
            <tbody>
              {requirements.map((r) => (
                <tr key={r.id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary-blue)' }}>
                    {r.req_id}
                  </td>
                  <td>{r.category}</td>
                  <td style={{ fontWeight: 700 }}>{r.title}</td>
                  <td>{r.description}</td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{r.iec62304_class}</td>
                  <td>
                    <span className="status-badge normal">{r.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: Architecture & Data Flow */}
      {activeTab === 'arch' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="table-card">
            <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '12px' }}>
              Sistem Mimarisi (3 Katmanlı Entegre Yapı)
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: '16px',
              padding: '16px',
              background: 'var(--bg-subtle)',
              borderRadius: '12px'
            }}>
              {/* Device Layer */}
              <div style={{ background: 'white', padding: '16px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                <h4 style={{ color: '#0284c7', fontSize: '14px', fontWeight: 800, marginBottom: '8px' }}>
                  1. Cihaz Katmanı (Pocket)
                </h4>
                <ul style={{ fontSize: '12px', color: 'var(--text-muted)', paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <li>Three.js 3D İnteraktif Model</li>
                  <li>OLED Monitör & PPG Sinyal Motoru</li>
                  <li>Tek Buton Etkileşimi & Mandal Klipsi</li>
                  <li>Bluetooth BLE Telemetri Veri Paketi</li>
                </ul>
              </div>

              {/* Backend Layer */}
              <div style={{ background: 'white', padding: '16px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                <h4 style={{ color: '#0ea5e9', fontSize: '14px', fontWeight: 800, marginBottom: '8px' }}>
                  2. Sunucu & Kural Motoru
                </h4>
                <ul style={{ fontSize: '12px', color: 'var(--text-muted)', paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <li>Express.js RESTful API</li>
                  <li>SQLite Kalıcı Veri Tabanı</li>
                  <li>Hekim Kural Değerlendirme Motoru</li>
                  <li>KVKK Yetki & Denetim Günlüğü (Audit)</li>
                </ul>
              </div>

              {/* Web Client Layer */}
              <div style={{ background: 'white', padding: '16px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                <h4 style={{ color: '#10b981', fontSize: '14px', fontWeight: 800, marginBottom: '8px' }}>
                  3. Kullanıcı Panelleri
                </h4>
                <ul style={{ fontSize: '12px', color: 'var(--text-muted)', paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <li>Hasta Genel Bakış & Ölçüm Geçmişi</li>
                  <li>Hekim İzleme & Trend Analiz Paneli</li>
                  <li>Aile Gözlemci Bildirim Arayüzü</li>
                  <li>Web Speech API Türkçe Sesli Rehber</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="table-card">
            <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '12px' }}>
              Uçtan Uca Veri Akışı (End-to-End Data Pipeline)
            </h3>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px',
              background: '#f8fafc',
              borderRadius: '12px',
              fontSize: '12px',
              fontWeight: 700,
              flexWrap: 'wrap',
              gap: '10px'
            }}>
              <span style={{ background: '#e0f2fe', padding: '8px 12px', borderRadius: '8px', color: '#0284c7' }}>
                1. Buton Tetikleme
              </span>
              <ArrowRight size={16} color="#94a3b8" />
              <span style={{ background: '#e0f2fe', padding: '8px 12px', borderRadius: '8px', color: '#0284c7' }}>
                2. Sensör Ölçümü & OLED
              </span>
              <ArrowRight size={16} color="#94a3b8" />
              <span style={{ background: '#dbeafe', padding: '8px 12px', borderRadius: '8px', color: '#1d4ed8' }}>
                3. POST /api/measurements
              </span>
              <ArrowRight size={16} color="#94a3b8" />
              <span style={{ background: '#dcfce7', padding: '8px 12px', borderRadius: '8px', color: '#15803d' }}>
                4. SQLite DB Kaydı
              </span>
              <ArrowRight size={16} color="#94a3b8" />
              <span style={{ background: '#fef3c7', padding: '8px 12px', borderRadius: '8px', color: '#b45309' }}>
                5. Kural Motoru Denetimi
              </span>
              <ArrowRight size={16} color="#94a3b8" />
              <span style={{ background: '#fce7f3', padding: '8px 12px', borderRadius: '8px', color: '#be185d' }}>
                6. Sesli & Görsel Uyarı
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ISO 14971 Risk Analysis */}
      {activeTab === 'risk' && (
        <div className="table-card">
          <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '14px' }}>
            ISO 14971 Standardına Göre Tıbbi Cihaz Yazılımı Risk Analizi
          </h3>
          <table className="styled-table">
            <thead>
              <tr>
                <th>Risk ID</th>
                <th>Tehlike (Hazard)</th>
                <th>Olası Neden</th>
                <th>Başlangıç Riski</th>
                <th>Risk Azaltma Kontrolü (Mitigation)</th>
                <th>Kalan Risk (Residual)</th>
                <th>Standart Referansı</th>
              </tr>
            </thead>
            <tbody>
              {risks.map((rk) => (
                <tr key={rk.id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#ef4444' }}>
                    {rk.id}
                  </td>
                  <td style={{ fontWeight: 700 }}>{rk.hazard}</td>
                  <td>{rk.cause}</td>
                  <td>
                    <span className="status-badge critical">{rk.initialRisk}</span>
                  </td>
                  <td style={{ fontSize: '12px' }}>{rk.mitigation}</td>
                  <td>
                    <span className="status-badge normal">{rk.residualRisk}</span>
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)' }}>
                    {rk.standardRef}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: RTM & Tests */}
      {activeTab === 'rtm' && (
        <div className="table-card">
          <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '14px' }}>
            İzlenebilirlik Matrisi (RTM) ve Doğrulama Testleri
          </h3>
          <table className="styled-table">
            <thead>
              <tr>
                <th>Test ID</th>
                <th>İlişkili Gereksinim</th>
                <th>Test Başlığı</th>
                <th>Beklenen Sonuç</th>
                <th>Gerçekleşen Sonuç</th>
                <th>Doğrulama Durumu</th>
              </tr>
            </thead>
            <tbody>
              {testCases.map((tc) => (
                <tr key={tc.id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary-blue)' }}>
                    {tc.tc_id}
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                    {tc.req_id}
                  </td>
                  <td style={{ fontWeight: 700 }}>{tc.title}</td>
                  <td>{tc.expected_result}</td>
                  <td>{tc.actual_result}</td>
                  <td>
                    <span className="status-badge normal">{tc.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
