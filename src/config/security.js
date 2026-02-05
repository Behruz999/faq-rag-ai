const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
// const rateLimit = require("express-rate-limit");
const morgan = require("morgan");
const winston = require("../utils/winston.logger");

const security = (app) => {
  // Logger
  app.use(morgan("combined", { stream: winston.stream }));

  // Xavfsiz CORS
  app.use(
    cors({
      origin: "*",
      methods: ["GET", "POST", "PUT", "DELETE"],
      preflightContinue: false,
      optionsSuccessStatus: 204,
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );

  app.use(express.json());
  app.use(
    express.urlencoded({
      extended: true,
      limit: "3mb",
      parameterLimit: 3000,
    })
  );

  // HTTP header'larni himoya qilish
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          connectSrc: [
            "'self'",
            "https://89.249.62.62:8080",
            "http://89.249.60.62:8080",
            "http://localhost:8080",
            "https://www.google.com",
            "https://api-maps.yandex.ru",
            "https://www.google-analytics.com",
            "https://core-renderer-tiles.maps.yandex.net",
            "https://sat01.maps.yandex.net",
            "https://sat02.maps.yandex.net",
            "https://sat03.maps.yandex.net",
            "https://sat04.maps.yandex.net",
          ],
          imgSrc: [
            "'self'",
            "data:",
            "blob:",
            "https://www.google-analytics.com",
            "https://api-maps.yandex.ru",
            "https://core-renderer-tiles.maps.yandex.net",
            "https://sat01.maps.yandex.net",
            "https://sat02.maps.yandex.net",
            "https://sat03.maps.yandex.net",
            "https://sat04.maps.yandex.net",
          ],
          styleSrc: [
            "'self'",
            "'unsafe-inline'",
            "https://fonts.googleapis.com",
          ],
          scriptSrc: [
            "'self'",
            "'unsafe-inline'",
            "'unsafe-eval'",
            "https://89.249.62.62:8080",
            "http://89.249.60.62:8080",
            "http://localhost:8080",
            "https://www.google.com",
            "https://www.gstatic.com",
            "https://api-maps.yandex.ru",
            "https://yastatic.net",
            "https://unpkg.com",
            "https://core-renderer-tiles.maps.yandex.net",
          ],
          frameSrc: [
            "'self'",
            "https://www.google.com",
            "https://www.youtube.com",
            "https://www.youtube-nocookie.com",
          ],
          fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
          workerSrc: ["'self'", "blob:"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
        },
      },
      frameguard: { action: "deny" },
      xssFilter: true,
      noSniff: true,
      hidePoweredBy: true,
    })
  );

  // app.use(
  //   rateLimit({
  //     windowMs: 13 * 60 * 1000,
  //     max: 100,
  //     message: "Too many requests, please try again later.",
  //   })
  // );
};

module.exports = security;
