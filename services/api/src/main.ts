import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { parseCorsOrigins } from "./cors";

const bootstrap = async () => {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: parseCorsOrigins(),
  });
  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  console.log(`Lalema API listening on http://localhost:${port}`);
};

void bootstrap();
