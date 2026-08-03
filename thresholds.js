generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum SensorType {
  UMIDADE_SOLO
  TEMPERATURA
  CHUVA
  PH
  NIVEL_AGUA
}

enum AlertLevel {
  INFO
  ATENCAO
  CRITICO
}

enum FarmStatus {
  SAUDAVEL
  ATENCAO
  CRITICO
}

model Farm {
  id           String     @id @default(uuid())
  name         String
  producerName String
  culture      String
  areaHectares Float
  latitude     Float
  longitude    Float
  status       FarmStatus @default(SAUDAVEL)
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt

  sensors Sensor[]
  alerts  Alert[]
}

model Sensor {
  id        String     @id @default(uuid())
  type      SensorType
  label     String
  unit      String
  farmId    String
  farm      Farm       @relation(fields: [farmId], references: [id], onDelete: Cascade)
  createdAt DateTime   @default(now())

  readings SensorReading[]
}

model SensorReading {
  id        String   @id @default(uuid())
  sensorId  String
  sensor    Sensor   @relation(fields: [sensorId], references: [id], onDelete: Cascade)
  value     Float
  timestamp DateTime @default(now())

  @@index([sensorId, timestamp])
}

model Alert {
  id        String     @id @default(uuid())
  farmId    String
  farm      Farm       @relation(fields: [farmId], references: [id], onDelete: Cascade)
  level     AlertLevel
  message   String
  resolved  Boolean    @default(false)
  createdAt DateTime   @default(now())

  @@index([farmId, resolved])
}
