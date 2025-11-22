import { Router } from "express";
import { bootstrap } from "./sheets.controller";
import { getCards, createCard, updateCard, deleteCard } from "./sheets.controller";

export const sheetsRoutes = Router();

sheetsRoutes.post("/bootstrap", bootstrap);

sheetsRoutes.get("/cards", getCards);        // READ
sheetsRoutes.post("/cards", createCard);     // CREATE
sheetsRoutes.put("/cards/:id", updateCard);  // UPDATE
sheetsRoutes.delete("/cards/:id", deleteCard); // DELETE