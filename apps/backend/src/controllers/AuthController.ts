import type { Request, Response } from "express";
import * as authService from "../services/authService.js";

export async function register(req: Request, res: Response) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "name, email, password are required" });
    }
    const user = await authService.register(name, email, password);
    res.status(201).json({ user });
  } catch (err: any) {
    res.status(400).json({ error: err.message || "Registration failed" });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "email, password are required" });
    }
    const result = await authService.login(email, password);
    res.json(result);
  } catch (err: any) {
    res.status(401).json({ error: err.message || "Login failed" });
  }
}
