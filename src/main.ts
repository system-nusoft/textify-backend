import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import {
  DocumentBuilder,
  SwaggerCustomOptions,
  SwaggerModule,
} from '@nestjs/swagger'
import { AppModule } from './app.module'
import * as bodyParser from 'body-parser'
import { setupLogger } from './logger'

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: setupLogger(),
    bodyParser: false,
  })

  app.enableCors({
    origin: [
      'http://localhost:3001',
      'http://localhost:3000',
      'https://admin.textifynow.com',
      'http://admin.textifynow.com',
      'https://app.textifynow.com',
      'http://app.textifynow.com',
    ],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
    maxAge: 86400
  })

  const config = new DocumentBuilder()
    .setTitle('Textify API')
    .setDescription('Textify API description')
    .setVersion('1.0')
    .addBearerAuth({
      type: 'http',
      bearerFormat: 'JWT',
      name: 'JWT',
      description: 'Enter JWT token',
      in: 'header',
    })
    .build()

  const customOptions: SwaggerCustomOptions = {
    explorer: true,
    validatorUrl: null,
    swaggerOptions: {
      validatorUrl: null,
    },
  }

  const document = SwaggerModule.createDocument(app, config)
  SwaggerModule.setup('api-docs', app, document, customOptions)

  const rawBodyBuffer = (req, res, buffer, encoding) => {
    if (!req.headers['stripe-signature']) { return; }

    if (buffer && buffer.length) {
      req.rawBody = buffer.toString(encoding || 'utf8');
    }
  };

  app.use(bodyParser.urlencoded({ verify: rawBodyBuffer, limit: '50mb', extended: true }))
  app.use(bodyParser.json({ verify: rawBodyBuffer, limit: '50mb' }))
  // app.use(rawBodyMiddleware())

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
    }),
  )
  // app.useGlobalFilters(new HttpExceptionFilter())
  // app.useGlobalInterceptors(new ConflictInterceptor())
  // app.useGlobalInterceptors(new DatabaseInterceptor())
  // app.useGlobalInterceptors(new UnauthorizedInterceptor())
  // app.useGlobalInterceptors(new NotFoundInterceptor())
  // app.useGlobalFilters(new GlobalExceptionFilter());

  await app.listen(process.env.PORT || 3000)

  // const gateway = app.get(WebSocketsService)
  // setInterval(() => gateway.sendMessage(), 2000)
}
bootstrap()
