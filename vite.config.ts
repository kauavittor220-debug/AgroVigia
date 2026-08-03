import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { FarmDetail as FarmDetailType, fetchFarm } from "../api/client";
import "./Farms.css";
import "./FarmDetail.css";

const STATUS_LABEL: Record<string, string> = {
  SAUDAVEL: "Saudável",
  ATENCAO: "Atenção",
  CRITICO: "Crítico",
};

const LEVEL_LABEL: Record<string, string> = {
  INFO: "Info",
  ATENCAO: "Atenção",
  CRITICO: "Crítico",
};

export default function FarmDetail() {
  const { id } = useParams<{ id: string }>();
  const [farm, setFarm] = useState<FarmDetailType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetchFarm(id)
      .then(setFarm)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page-loading">Carregando fazenda...</div>;
  if (!farm) return <div className="empty-note">Fazenda não encontrada.</div>;

  return (
    <div>
      <Link to="/fazendas" className="back-link">
        ← Voltar para fazendas
      </Link>

      <header className="page-header farms-header">
        <div>
          <h1>{farm.name}</h1>
          <p className="page-sub">
            {farm.producerName} · {farm.culture} · {farm.areaHectares} ha
          </p>
        </div>
        <span className={`status-pill status-pill-${farm.status}`}>{STATUS_LABEL[farm.status]}</span>
      </header>

      <div className="sensor-grid">
        {farm.sensors.map((sensor) => {
          const data = [...sensor.readings].reverse().map((r, i) => ({ index: i, value: r.value }));
          const last = sensor.readings[0];
          return (
            <section className="panel sensor-card" key={sensor.id}>
              <div className="sensor-card-header">
                <div>
                  <h2 className="panel-title">{sensor.label}</h2>
                  <p className="panel-sub" style={{ marginBottom: 0 }}>
                    Última leitura
                  </p>
                </div>
                <div className="sensor-value mono">
                  {last ? last.value : "—"}
                  <span className="kpi-unit">{sensor.unit}</span>
                </div>
              </div>
              <div className="chart-wrap" style={{ marginTop: 12 }}>
                <ResponsiveContainer width="100%" height={120}>
                  <LineChart data={data}>
                    <XAxis dataKey="index" hide />
                    <YAxis hide domain={["auto", "auto"]} />
                    <Tooltip
                      contentStyle={{ background: "var(--bg-panel-raised)", border: "1px solid var(--line)", borderRadius: 6 }}
                      labelFormatter={() => ""}
                      formatter={(v: number) => [`${v}${sensor.unit}`, sensor.label]}
                    />
                    <Line type="monotone" dataKey="value" stroke="var(--accent-teal)" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>
          );
        })}
      </div>

      <section className="panel" style={{ marginTop: 20 }}>
        <h2 className="panel-title">Histórico de alertas</h2>
        <p className="panel-sub">Últimos eventos registrados para esta fazenda</p>
        {farm.alerts.length === 0 ? (
          <div className="empty-note">Nenhum alerta registrado.</div>
        ) : (
          <ul className="alert-list">
            {farm.alerts.map((a) => (
              <li key={a.id} className={`alert-item alert-item-${a.level}`}>
                <span className="alert-level">{LEVEL_LABEL[a.level]}</span>
                <span className="alert-message">{a.message}</span>
                <span className="alert-time mono">{new Date(a.createdAt).toLocaleString("pt-BR")}</span>
                {a.resolved && <span className="alert-resolved">resolvido</span>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
