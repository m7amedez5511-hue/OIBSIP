// STEP 1: Imports
import helmet from "helmet";

// STEP 2: Helmet middleware with CSP tuned for this project's known
// external asset sources (AdminLTE dashboard template + Google/Ionicons
// fonts), plus explicit MIME-sniffing protection for uploaded files.
export const helmetMiddleware = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://adminlte.io"],
      styleSrc: [
        "'self'",
        "'unsafe-inline'",
        "https://fonts.googleapis.com",
        "https://code.ionicframework.com",
      ],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'"],
      fontSrc: [
        "'self'",
        "https://fonts.googleapis.com",
        "https://fonts.gstatic.com",
        "https://code.ionicframework.com",
      ],
      frameAncestors: ["'none'"],
      upgradeInsecureRequests: [],
    },
  },
  // STEP 3: Helmet enables this by default already, kept explicit here
  // for clarity — this is what emits X-Content-Type-Options: nosniff.
  noSniff: true,
});
