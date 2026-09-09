declare const module: any;

import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from './common/validation.pipe';
import { ClassSerializerInterceptor } from '@nestjs/common';

async function bootstrap() {
	const app = await NestFactory.create(AppModule);
  	app.setGlobalPrefix('api');
  	// app.useGlobalPipes(new ValidationPipe());
  	app.useGlobalInterceptors(
    	new ClassSerializerInterceptor(app.get(Reflector))
  	);
  	app.enableCors({
    	origin: process.env.FRONTEND_URL,
    	methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    	allowedHeaders: ['Content-Type', 'Authorization'],
  	});
  	await app.listen(3000);
}
bootstrap();
