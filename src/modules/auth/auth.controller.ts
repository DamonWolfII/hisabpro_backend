import type { Request, Response, NextFunction } from "express";

import { registerDealerSchema } from "./auth.validation";
import { registerDealer } from "../dealers/dealer-registration.service";
import { AppError } from "../../utils/app-error";
import { loginSchema } from "./auth.validation";
import { loginUser } from "./auth.service";
import { createAuthSession } from "./auth-session.service";
import { refreshAuthSession } from "./auth-refresh.service";
import {
  REFRESH_COOKIE_NAME,
  setRefreshTokenCookie,
  clearRefreshTokenCookie,
} from "./auth.cookies";
import { revokeAuthSession } from './auth-logout.service';


export async function registerDealerController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const validation = registerDealerSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const result = await registerDealer(validation.data);

    return res.status(201).json({
      success: true,
      message: "Dealer registration submitted successfully. Awaiting approval.",
      data: result,
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    return next(error);
  }
}

export async function loginController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    // Verify credentials and account status.
    const result = await loginUser(validation.data);

    // Create a refresh-token session.
    const session = await createAuthSession({
      id: result.user.id,
      dealerId: result.dealer?.id ?? null,
      userType: result.user.userType,
      userAgent:
        typeof req.headers["user-agent"] === "string"
          ? req.headers["user-agent"]
          : undefined,
      ipAddress: req.ip,
    });

    // Store refresh token in an HTTP-only cookie.
    setRefreshTokenCookie(res, session.refreshToken, session.expiresAt);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        accessToken: session.accessToken,
        expiresIn: "15m",
        user: result.user,
        dealer: result.dealer,
        role: result.role,
        branches: result.branches,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function refreshController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    if (typeof refreshToken !== "string" || refreshToken.length === 0) {
      clearRefreshTokenCookie(res);

      return res.status(401).json({
        success: false,
        message: "Refresh token is missing. Please log in again.",
      });
    }

    const result = await refreshAuthSession(refreshToken, {
      userAgent:
        typeof req.headers["user-agent"] === "string"
          ? req.headers["user-agent"]
          : undefined,
      ipAddress: req.ip,
    });

    setRefreshTokenCookie(res, result.refreshToken, result.expiresAt);

    return res.status(200).json({
      success: true,
      message: "Session refreshed successfully.",
      data: {
        accessToken: result.accessToken,
        expiresIn: "15m",
      },
    });
  } catch (error) {
    clearRefreshTokenCookie(res);
    return next(error);
  }
}

export async function logoutController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    if (typeof refreshToken === 'string' && refreshToken.length > 0) {
      await revokeAuthSession(refreshToken);
    }

    clearRefreshTokenCookie(res);

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (error) {
    return next(error);
  }
}
