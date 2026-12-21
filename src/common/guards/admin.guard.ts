import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/**
 * Écritures réservées à l'administrateur (rôle « Admin » du jeton, même règle
 * que auth-service et l'Administration) et aux autres services de la
 * plateforme. Passe après JwtAuthGuard ; la lecture reste ouverte.
 */
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const agent = context.switchToHttp().getRequest().user;
    // Sans agent, JwtAuthGuard n'a laissé passer que la clé interne.
    if (!agent) return true;
    // Un jeton de service porte un nom de service, jamais l'UUID d'un compte.
    const id = String(agent.userId ?? agent.sub ?? '');
    const estService = agent.role === 'SERVICE' || (!!id && !UUID.test(id));
    const estAdmin =
      Array.isArray(agent.services) &&
      agent.services.some((s: any) => String(s?.roleName ?? '').trim().toLowerCase() === 'admin');
    if (estService || estAdmin) return true;
    throw new ForbiddenException("Réservé à l'administrateur");
  }
}
