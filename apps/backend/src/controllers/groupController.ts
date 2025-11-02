import type { Request, Response } from 'express';
import * as groupService from '../services/groupService.js';

export const createGroup = async (req: Request, res: Response) => {
  const { name } = req.body;
//   console.log(req)
  const userId = (req as any).user.userId; // ✅ comes from verifyToken middleware
  try {
    const group = await groupService.createGroup(name, userId);
    res.status(201).json(group);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to vreate group' });
  }
};

export const getGroups = async (req: Request, res: Response) => {
  const userId = (req as any).user.userId;
  try {
    const groups = await groupService.getUserGroups(userId);
    res.status(200).json(groups);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch groups' });
  }
};

export const getGroupById = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const group = await groupService.getGroupById(id);
    if (!group) return res.status(404).json({ error: "Group not found" });
    res.json(group);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateGroup = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const { name } = req.body;
    const userId = (req as any).user?.userId;
    const updated = await groupService.updateGroupName(id, name, userId);
    res.json(updated);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const deleteGroup = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const userId = (req as any).user?.userId;
    const result = await groupService.deleteGroup(id, userId);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const addMember = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const { email } = req.body;
    const userId = (req as any).user?.userId;
    const result = await groupService.addMember(id, email, userId);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};