import {
  applyDecorators,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request, Response } from 'express';

const RATE_LIMIT_KEY = 'rateLimit';
const MAX_TRACKED_CLIENTS = 20_000;

interface RateLimitOptions {
  limit: number;
  windowSeconds: number;
}

/**
 * Fixed-window, per-IP and per-route limiter. State is held in process memory, so a
 * multi-instance deployment should enforce limits at the load balancer (or in Redis) too.
 */
@Injectable()
export class RateLimitGuard implements CanActivate {
  private static readonly hits = new Map<string, { count: number; resetAt: number }>();

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const options = this.reflector.get<RateLimitOptions | undefined>(
      RATE_LIMIT_KEY,
      context.getHandler(),
    );
    if (!options) return true;

    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const key = `${context.getClass().name}.${context.getHandler().name}:${request.ip}`;
    const now = Date.now();
    const hits = RateLimitGuard.hits;

    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      if (hits.size >= MAX_TRACKED_CLIENTS) RateLimitGuard.prune(now);
      entry = { count: 0, resetAt: now + options.windowSeconds * 1000 };
      hits.set(key, entry);
    }
    entry.count += 1;

    if (entry.count > options.limit) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      http.getResponse<Response>().setHeader('Retry-After', String(retryAfter));
      throw new HttpException(
        'Too many requests. Please wait a moment and try again.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    return true;
  }

  private static prune(now: number): void {
    const hits = RateLimitGuard.hits;
    for (const [key, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(key);
    }
    // Still full of live entries: drop the oldest ones rather than growing without bound
    for (const key of hits.keys()) {
      if (hits.size < MAX_TRACKED_CLIENTS) break;
      hits.delete(key);
    }
  }
}

export const RateLimit = (limit: number, windowSeconds: number) =>
  applyDecorators(
    SetMetadata(RATE_LIMIT_KEY, { limit, windowSeconds }),
    UseGuards(RateLimitGuard),
  );
