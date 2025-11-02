import type { Request, Response } from 'express';
import * as expenseService from '../services/expenseService.js';
import prisma from '../lib/prisma.js';

export const createExpense = async (req: Request, res: Response) => {
  try {
    const { description, amount, groupId, paidById, splitAmong } = req.body;
    if (
      !description ||
      !amount ||
      !groupId ||
      !paidById ||
      !splitAmong?.length
    ) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const expense = await expenseService.createExpense(
      description,
      amount,
      groupId,
      paidById,
      splitAmong,
    );
    res.status(201).json(expense);
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Failed to create expense' });
  }
};

export const getGroupExpenses = async (req: Request, res: Response) => {
  try {
    const groupId = Number(req.params.groupId);
    if (isNaN(groupId)) {
      return res.status(400).json({ error: 'Invalid group ID' });
    }
    const expenses = await expenseService.getGroupExpenses(groupId);
    res.status(200).json(expenses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch expense' });
  }
};

export const getGroupExpenseSummary = async (req: Request, res: Response) => {
  try {
    const groupId = Number(req.params.groupId);
    if (isNaN(groupId)) {
      return res.status(400).json({ error: 'Invalid group ID' });
    }
    const summary = await expenseService.groupExpenseSummary(groupId);
    res.status(200).json(summary);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch summary' });
  }
};

export const deleteExpense = async (req: Request, res: Response) => {
  try {
    const expenseId = Number(req.params.expenseId);
    const userId = (req as any).user.userId;
    if (isNaN(expenseId)) {
      return res.status(400).json({ error: 'Invalid expense Id' });
    }
    const result = await expenseService.deleteExpense(expenseId, userId);
    res.status(200).json(result);
  } catch (error:any) {
    console.error(error);
    res.status(403).json({ error: error.message || 'Failed to delete expense' });
  }
};
