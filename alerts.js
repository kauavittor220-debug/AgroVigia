const prisma = require("./db");
const { runSimulationCycle } = require("./simulate");

const SAMPLE_FARMS = [
  {
    name: "Fazenda Esperança",
    producerName: "João Batista",
    culture: "Cana-de-açúcar",
    areaHectares: 340,
    latitude: -9.7523,
    longitude: -36.6608,
  },
  {
    name: "Sítio Bela Vista",
    producerName: "Maria do Carmo",
    culture: "Milho",
    areaHectares: 85,
    latitude: -9.6892,
    longitude: -36.5921,
  },
  {
    name: "Fazenda Rio Verde",
    producerName: "Antônio Souza",
    culture: "Soja",
    areaHectares: 512,
    latitude: -9.8104,
    longitude: -36.7215,
  },
  {
    name: "Chácara Santa Luzia",
    producerName: "Rosa Mendes",
    culture: "Cana-de-açúcar",
    areaHectares: 120,
    latitude: -9.7290,
    longitude: -36.6180,
  },
];

const DEFAULT_SENSORS = [
  { type: "UMIDADE_SOLO", label: "Umidade do Solo", unit: "%" },
  { type: "TEMPERATURA", label: "Temperatura", unit: "°C" },
  { type: "CHUVA", label: "Chuva", unit: "mm" },
  { type: "PH", label: "pH do Solo", unit: "pH" },
  { type: "NIVEL_AGUA", label: "Nível de Água", unit: "%" },
];

async function seed() {
  console.log("Limpando dados existentes...");
  await prisma.alert.deleteMany();
  await prisma.sensorReading.deleteMany();
  await prisma.sensor.deleteMany();
  await prisma.farm.deleteMany();

  console.log("Criando fazendas de exemplo...");
  for (const data of SAMPLE_FARMS) {
    const farm = await prisma.farm.create({ data });
    await prisma.sensor.createMany({
      data: DEFAULT_SENSORS.map((s) => ({ ...s, farmId: farm.id })),
    });
  }

  console.log("Gerando histórico simulado (24 ciclos)...");
  for (let i = 0; i < 24; i++) {
    await runSimulationCycle();
  }

  console.log("Seed concluído com sucesso.");
}

seed()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
