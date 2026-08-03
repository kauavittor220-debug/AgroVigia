import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FarmSummary, createFarm, fetchFarms } from "../api/client";
import "./Farms.css";

const STATUS_LABEL: Record<string, string> = {
  SAUDAVEL: "Saudável",
  ATENCAO: "Atenção",
  CRITICO: "Crítico",
};

const emptyForm = {
  name: "",
  producerName: "",
  culture: "",
  areaHectares: "",
  latitude: "",
  longitude: "",
};

export default function Farms() {
  const [farms, setFarms] = useState<FarmSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function load() {
    setLoading(true);
    fetchFarms()
      .then(setFarms)
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!form.name || !form.producerName || !form.culture || !form.areaHectares || !form.latitude || !form.longitude) {
      setError("Preencha todos os campos.");
      return;
    }

    setSaving(true);
    try {
      await createFarm({
        name: form.name,
        producerName: form.producerName,
        culture: form.culture,
        areaHectares: Number(form.areaHectares),
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
      });
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (err) {
      setError("Não foi possível cadastrar a fazenda. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <header className="page-header farms-header">
        <div>
          <h1>Fazendas</h1>
          <p className="page-sub">Cadastro e acompanhamento das propriedades monitoradas</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Cancelar" : "+ Nova fazenda"}
        </button>
      </header>

      {showForm && (
        <form className="panel farm-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>
              Nome da fazenda
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label>
              Produtor responsável
              <input value={form.producerName} onChange={(e) => setForm({ ...form, producerName: e.target.value })} />
            </label>
            <label>
              Cultura
              <input
                value={form.culture}
                onChange={(e) => setForm({ ...form, culture: e.target.value })}
                placeholder="Cana-de-açúcar, milho, soja..."
              />
            </label>
            <label>
              Área (hectares)
              <input
                type="number"
                value={form.areaHectares}
                onChange={(e) => setForm({ ...form, areaHectares: e.target.value })}
              />
            </label>
            <label>
              Latitude
              <input type="number" step="0.0001" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} />
            </label>
            <label>
              Longitude
              <input type="number" step="0.0001" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} />
            </label>
          </div>
          {error && <div className="form-error">{error}</div>}
          <button className="btn-primary" type="submit" disabled={saving}>
            {saving ? "Salvando..." : "Cadastrar fazenda"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="page-loading">Carregando fazendas...</div>
      ) : farms.length === 0 ? (
        <div className="empty-note">Nenhuma fazenda cadastrada ainda. Clique em "Nova fazenda" para começar.</div>
      ) : (
        <div className="panel">
          <table>
            <thead>
              <tr>
                <th>Fazenda</th>
                <th>Produtor</th>
                <th>Cultura</th>
                <th>Área (ha)</th>
                <th>Sensores</th>
                <th>Alertas</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {farms.map((f) => (
                <tr key={f.id}>
                  <td>
                    <Link to={`/fazendas/${f.id}`} className="farm-link">
                      {f.name}
                    </Link>
                  </td>
                  <td>{f.producerName}</td>
                  <td>{f.culture}</td>
                  <td className="mono">{f.areaHectares}</td>
                  <td className="mono">{f.sensorCount}</td>
                  <td className="mono">{f.openAlerts}</td>
                  <td>
                    <span className={`status-pill status-pill-${f.status}`}>{STATUS_LABEL[f.status]}</span>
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
