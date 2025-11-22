import { Request, Response } from "express";
import { getOAuthClientForUser, ensureBootstrap, deleteCardConfig, updateCardConfig, createCardConfig, readCardsConfig } from "./sheets.service";


export const bootstrap = async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const oauth = await getOAuthClientForUser(req.user.sub);
    const info = await ensureBootstrap(oauth, req.user.sub);
    res.json(info);
  } catch (err: any) {
    console.error("Bootstrap error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const getCards = async (req: Request, res: Response) => {
  try {
    const client = await getOAuthClientForUser(req.user.sub);
    const cards = await readCardsConfig(client, req.user.sub);
    res.json(cards);
  } catch (err: any) {
    console.error("getCards error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const createCard = async (req: Request, res: Response) => {
  try {
    const client = await getOAuthClientForUser(req.user.sub);
    const saved = await createCardConfig(client, req.user.sub, req.body);
    res.json(saved);
  } catch (err: any) {
    console.error("createCard error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const updateCard = async (req: Request, res: Response) => {
  try {
    const client = await getOAuthClientForUser(req.user.sub);
    const updated = await updateCardConfig(client, req.user.sub, req.params.id, req.body);
    res.json(updated);
  } catch (err: any) {
    console.error("updateCard error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const deleteCard = async (req: Request, res: Response) => {
  try {
    const client = await getOAuthClientForUser(req.user.sub);
    await deleteCardConfig(client, req.user.sub, req.params.id);
    res.json({ success: true });
  } catch (err: any) {
    console.error("deleteCard error:", err);
    res.status(500).json({ error: err.message });
  }
};