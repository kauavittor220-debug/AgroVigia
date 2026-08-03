const prisma = require("./db");
const { THRESHOLDS, classifyReading, farmStatusFromReadings } = require("./thresholds");

// Gera um valor plausível para o tipo de sensor, com leve variação aleatória
// e uma chance pequena de gerar um evento fora da faixa (para popular alertas).
function generateValue(type, previousValue) {
  const range = THRESHOLDS[type];
  const mid = (range.min + range.max) / 2;
  const base = previousValue != null ? previousValue : mid;

  const drift = (Math.random() - 0.5) * (range.max - range.min) * 0.08;
  let value = base + drift;

  // 6% de chance de um evento fora da faixa, para simular condições reais de campo
  if (Math.random() < 0.06) {
    const extreme = Math.random() < 0.5 ? range.min * 0.6 : range.max * 1.4;
    value = extreme;
  }

  if (type === "CHUVA") value = Math.max(0, value);
  if (type === "PH") value = Math.max(3, Math.min(9, value));

  return Math.round(value * 10) / 10;
}

async function runSimulationCycle() {
  const farms = await prisma.farm.findMany({
    include: { sensors: { include: { readings: { orderBy: { timestamp: "desc" }, take: 1 } } } },
  });

  for (const farm of farms) {
    const classifications = [];

    for (const sensor of farm.sensors) {
      const previous = sensor.readings[0]?.value ?? null;
      const value = generateValue(sensor.type, previous);

      await prisma.sensorReading.create({
        data: { sensorId: sensor.id, value },
      });

      const classification = classifyReading(sensor.type, value);
      classifications.push(classification);

      if (classification !== "OK") {
        await prisma.alert.create({
          data: {
            farmId: farm.id,
            level: classification,
            message: `${sensor.label} fora da faixa ideal: ${value}${sensor.unit}`,
          },
        });
      }
    }

    const newStatus = farmStatusFromReadings(classifications);
    if (newStatus !== farm.status) {
      await prisma.farm.update({ where: { id: farm.id }, data: { status: newStatus } });
    }
  }

  return { farmsUpdated: farms.length };
}

// Permite rodar manualmente via `npm run simulate`
if (require.main === module) {
  runSimulationCycle()
    .then((r) => {
      console.log(`Ciclo de simulação concluído para ${r.farmsUpdated} fazenda(s).`);
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { runSimulationCycle, generateValue };
