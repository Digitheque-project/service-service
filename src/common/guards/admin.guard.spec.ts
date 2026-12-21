import { GUARDS_METADATA } from '@nestjs/common/constants';
import { AdminGuard } from './admin.guard';
import { ServiceController } from '../../service/service.controller';

const passe = (user: unknown) => {
  try {
    return new AdminGuard().canActivate({ switchToHttp: () => ({ getRequest: () => ({ user }) }) } as any);
  } catch {
    return false;
  }
};
const agent = (roleName: string) => ({ userId: '8ef60862-2708-4a89-89cb-b213d1902398', services: [{ roleName }] });

describe('AdminGuard', () => {
  it('laisse passer Admin et les services, refuse les autres agents', () => {
    expect([passe(agent('Admin')), passe({ userId: 'initialisation', role: 'SERVICE' }), passe(undefined)]).toEqual([true, true, true]);
    expect([passe(agent('Major')), passe(agent('Agent administratif')), passe({})]).toEqual([false, false, false]);
  });

  it('couvre les téléphones ; créer et supprimer relèvent du DeveloppeurGuard', () => {
    const garde = (c: any, m: string) => (Reflect.getMetadata(GUARDS_METADATA, c.prototype[m]) ?? []).includes(AdminGuard);
    expect(['create', 'update', 'remove', 'findAll', 'findOne'].map((m) => garde(ServiceController, m))).toEqual([false, true, false, false, false]);
  });
});
