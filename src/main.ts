import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import * as chalk from "chalk";
import { ValidationPipe } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

async function bootstrap() {
  const PORT = process.env.PORT ?? 3000;
  const NODE_ENV = process.env.NODE_ENV ?? "production";
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ transform: true }));
  app.enableCors();

  if (NODE_ENV !== "production") {
    const config = new DocumentBuilder()
      .setTitle("Multi Tenant APIs")
      .setDescription("All the apis of the multi tenant platform")
      .setVersion("1.0")
      .addTag("multi-tenant")
      .addBearerAuth()
      .build();
    const documentFactory = () => SwaggerModule.createDocument(app, config);
    SwaggerModule.setup("swagger", app, documentFactory);
    console.log(
      chalk.green.bold("📄 Swagger UI enabled at: ") +
        chalk.blue.underline(`http://localhost:${PORT}/swagger`)
    );
  }
  await app.listen(PORT);

  /* eslint-disable no-useless-escape */
  const LOGO = `

`;
  console.log(
    `\n\n\n\n\n\n${chalk.redBright.bold(LOGO)}
  \n   ${chalk.red.bold("❤️")}  ${chalk.yellow.bold(
      ""
    )} 🖥️ 🚀 Server 🏁 is 🆙 on 🚪 port ${PORT} 🔌  in 🚧 ${
      process.env.NODE_ENV ?? "Production"
    } 🏭\n `,
    chalk.blue.bold.underline(`localhost:${PORT}/`),
    "\n"
  );
}
bootstrap();
