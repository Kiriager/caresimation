import { ValidationPipe } from '@nestjs/common';

const cookieSession = require('cookie-session');

export function appSetup(app: any) {
  app.use(cookieSession({ keys: ['hobbits'] }));

  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
}
