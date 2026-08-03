require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cron = require("node-cron");

const farmsRouter = require("./routes/farms");
const sensorsRouter = require("./routes/sensors");
const alertsRouter = require("./routes/alerts");
const dashboardRouter = require("./routes/dashboard");
const { runSimulationCycle } = require("./simulate");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/farms", farmsRouter);
app.use("/api/sensors", sensorsRouter);
app.use("/api/alerts", alertsRouter);
app.use("/api/dashboard", dashboardRouter);

// Roda uma leitura simulada de sensores a cada minuto, alimentando o dashboard
// em tempo real sem precisar de hardware físico conectado ainda.
cron.schedule("*/1 * * * *", () => {
  runSimulationCycle().catch((err) => console.error("Erro na simulação:", err));
});

const PORT = process.env.PORT || 3333;
app.listen(PORT, () => {
  console.log(`AGROSENTINELA API rodando em http://localhost:${PORT}`);
  console.log(`Simulação automática de sensores ativa (a cada 1 minuto)`);
});
