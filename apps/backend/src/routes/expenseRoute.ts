import { Router } from 'express';
import { verifyToken } from '../middlewares/auth.js';
import {
  createExpense,
  deleteExpense,
  getGroupExpenses,
  getGroupExpenseSummary,
} from '../controllers/expenseController.js';
const router = Router();

router.post('/', verifyToken, createExpense);
router.get('/:groupId', verifyToken, getGroupExpenses);
router.get('/:groupId/summary', verifyToken, getGroupExpenseSummary);
router.delete('/:expenseId', verifyToken, deleteExpense);

export default router;
