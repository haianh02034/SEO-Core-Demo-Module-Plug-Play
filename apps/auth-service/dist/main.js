"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const app_module_1 = require("./app.module");
const cookieParser = require("cookie-parser");
const helmet_1 = require("helmet");
const compression = require("compression");
const cookie_options_1 = require("./config/cookie-options");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.use((0, helmet_1.default)());
    app.use(compression());
    app.use(cookieParser());
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    const isDevelopment = process.env.NODE_ENV !== 'production';
    app.enableCors((0, cookie_options_1.getCorsOptions)(isDevelopment));
    app.setGlobalPrefix('api/v1');
    await app.listen(process.env.PORT || 3001, '127.0.0.1');
    console.log(`Auth Service is running on: http://localhost:${process.env.PORT || 3001}`);
}
bootstrap();
//# sourceMappingURL=main.js.map