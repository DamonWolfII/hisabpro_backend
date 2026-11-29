import type { Request, Response, NextFunction } from "express";

import { prisma } from "../config/database";
import { verifyAccessToken } from "../utils/token";
import { AppError } from "../utils/app-error";

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      throw new AppError("Authentication required.", 401);
    }

    const accessToken = authorization.slice(7).trim();

    if (!accessToken) {
      throw new AppError("Authentication required.", 401);
    }

    let payload;

    try {
      payload = verifyAccessToken(accessToken);
    } catch {
      throw new AppError("Invalid or expired access token.", 401);
    }

    const user = await prisma.user.findUnique({
      where: {
        id: payload.userId,
      },
      select: {
        id: true,
        dealerId: true,
        userType: true,
        status: true,
        dealer: {
          select: {
            status: true,
          },
        },
      },
    });

    if (!user || user.status !== "ACTIVE") {
      throw new AppError("Account is not active.", 401);
    }

    if (
      user.dealerId !== payload.dealerId ||
      user.userType !== payload.userType
    ) {
      throw new AppError("Invalid authentication session.", 401);
    }

    if (user.userType === "SUPER_ADMIN") {
      if (user.dealerId !== null) {
        throw new AppError("Invalid Super Admin account.", 403);
      }
    } else {
      if (!user.dealerId || !user.dealer) {
        throw new AppError("Business account not found.", 403);
      }

      if (user.dealer.status === "PENDING") {
        throw new AppError(
          "Your business registration is awaiting approval.",
          403,
        );
      }

      if (user.dealer.status !== "ACTIVE") {
        throw new AppError("Your business account is not active.", 403);
      }
    }

    const activeSession = await prisma.refreshToken.findFirst({
      where: {
        sessionId: payload.sessionId,
        userId: user.id,
        revokedAt: null,
        expiresAt: {
          gt: new Date(),
        },
      },
      select: {
        id: true,
      },
    });

    if (!activeSession) {
      throw new AppError(
        "Session expired or revoked. Please log in again.",
        401,
      );
    }

    req.auth = payload;

    next();
  } catch (error) {
    next(error);
  }
}
