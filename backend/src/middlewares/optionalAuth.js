import { auth } from "../config/auth.js";
import User from "../models/User.js";
import { verifyToken } from "../utils/jwt.js";

/**
 * optionalAuth middleware
 * Attaches req.user when a valid JWT or better-auth cookie session exists.
 * Never rejects unauthenticated requests.
 */
const optionalAuth = async (req, _res, next) => {
  try {
    let token = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    } else if (req.cookies?.token) {
      token = req.cookies.token;
    }

    if (token) {
      const jwtPayload = await verifyToken(token);
      if (jwtPayload && (jwtPayload.userId || jwtPayload.id)) {
        const user = await User.findById(jwtPayload.userId || jwtPayload.id).select("_id").lean();
        if (user) {
          req.user = user;
          return next();
        }
      }
    }

    if (req.headers.cookie) {
      const session = await auth.api.getSession({ headers: req.headers });
      if (session?.user?.id) {
        const profile = await User.findOne({ authUserId: session.user.id }).select("_id").lean();
        if (profile) {
          req.user = profile;
        }
      }
    }
  } catch {
    // Public route — ignore auth lookup errors silently
  }

  return next();
};

export default optionalAuth;
