import type { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';

export function optionalPinAuth(req: Request, res: Response, next: NextFunction): void {
  const configuredPin = env.APP_ACCESS_PIN.trim();
  if (!configuredPin) {
    next();
    return;
  }

  const providedPin = String(req.headers['x-app-pin'] || req.query.pin || '').trim();
  if (providedPin !== configuredPin) {
    res.status(401).json({
      error: 'PIN de acesso inválido ou não informado. Configure o PIN nas configurações do aplicativo.',
      code: 'INVALID_PIN',
    });
    return;
  }

  next();
}
