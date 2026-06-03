import { Router } from "express";

export const configRouter = Router();

configRouter.get("/public", (_req, res) => {
  res.json({
    appName: "GarageHub",
    environment: process.env.NODE_ENV || "development",
    authMode: "jwt",
    tokenStorage: "httpOnlyCookie",
    version: "1.0.0",
    databaseProvider: "sqlite",
    apiBaseUrl: process.env.API_BASE_URL || "http://localhost:4000"
  });
});
