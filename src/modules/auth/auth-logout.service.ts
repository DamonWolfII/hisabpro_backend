import { prisma } from '../../config/database';
import { hashRefreshToken } from '../../utils/token';

export async function revokeAuthSession(
  rawRefreshToken: string,
): Promise<void> {
  await prisma.refreshToken.updateMany({
    where: {
      tokenHash: hashRefreshToken(rawRefreshToken),
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
}
