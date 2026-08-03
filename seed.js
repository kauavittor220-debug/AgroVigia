// Faixas ideais por tipo de sensor. Usadas para gerar alertas e status de saúde.
const THRESHOLDS = {
  UMIDADE_SOLO: { min: 35, max: 70, unit: "%" },
  TEMPERATURA: { min: 15, max: 34, unit: "°C" },
  CHUVA: { min: 0, max: 40, unit: "mm" },
  PH: { min: 5.5, max: 7.0, unit: "pH" },
  NIVEL_AGUA: { min: 30, max: 100, unit: "%" },
};

function classifyReading(type, value) {
  const range = THRESHOLDS[type];
  if (!range) return "INFO";
  if (value < range.min * 0.7 || value > range.max * 1.3) return "CRITICO";
  if (value < range.min || value > range.max) return "ATENCAO";
  return "OK";
}

function farmStatusFromReadings(classifications) {
  if (classifications.includes("CRITICO")) return "CRITICO";
  if (classifications.includes("ATENCAO")) return "ATENCAO";
  return "SAUDAVEL";
}

module.exports = { THRESHOLDS, classifyReading, farmStatusFromReadings };
