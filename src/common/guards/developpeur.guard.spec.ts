import { GUARDS_METADATA } from '@nestjs/common/constants';
import { DeveloppeurGuard } from './developpeur.guard';
import { ServiceController } from '../../service/service.controller';

const passe = (user: unknown) => {
  try {
    return new DeveloppeurGuard().canActivate({ switchToHttp: () => ({ getRequest: () => ({ user }) }) } as any);
  } catch {
    return false;
  }
};
const agent = (roleName: string) => ({ userId: '8ef60862-2708-4a89-89cb-b213d1902398', services: [{ roleName }] });

describe('DeveloppeurGuard', () => {
  it('refuse tous les comptes, même Admin, et laisse passer les scripts', () => {
    expect([passe(agent('Admin')), passe(agent('Major')), passe({})]).toEqual([false, false, false]);
    expect([passe({ userId: 'initialisation-deploiement', role: 'SERVICE' }), passe(undefined)]).toEqual([true, true]);
  });

  it('protège les écritures, pas la lecture', () => {
    const garde = (c: any, m: string) => (Reflect.getMetadata(GUARDS_METADATA, c.prototype[m]) ?? []).includes(DeveloppeurGuard);
    expect(['create', 'update', 'remove', 'findAll', 'findOne'].map((m) => garde(ServiceController, m))).toEqual([true, false, true, false, false]);
  });

  it('un administrateur ne change que les téléphones', () => {
    const c = new ServiceController({ update: () => 'ok' } as any);
    const telephones = [{ numero: '034 00 000 00' }];
    expect(c.update('x', { telephones }, { user: agent('Admin') })).toBe('ok');
    expect(() => c.update('x', { baseUrl: 'http://x', telephones }, { user: agent('Admin') })).toThrow('développeurs');
    expect(c.update('x', { baseUrl: 'http://x' }, { user: { userId: 'script', role: 'SERVICE' } })).toBe('ok');
  });
});
