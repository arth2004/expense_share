import prisma from '../lib/prisma.js';

export async function createExpense(
  description: string,
  amount: number,
  groupId: number,
  paidById: number,
  splitAmong: number[],
) {
  // Validate group exists and fetch members
  const group = await prisma.group.findUnique({
    where: { id: groupId },
    include: { members: true },
  });
  if (!group) throw new Error('Group not found');

  // Validate payer is a member
  const memberIds = group.members.map((m) => m.id);
  if (!memberIds.includes(paidById)) {
    throw new Error('Payer not part of this group');
  }

  // Validate split members are all in the group
  const invalid = splitAmong.filter((id) => !memberIds.includes(id));
  if (invalid.length) {
    throw new Error('Some users in splitAmong are not group members');
  }

  // Create expense + associated shares
  const expense = await prisma.expense.create({
    data: {
      description,
      amount,
      groupId,
      paidById,
      shares: {
        create: splitAmong.map((userId) => ({
          userId,
          amountOwed: amount / splitAmong.length,
        })),
      },
    },
    include: { shares: true, paidBy: true },
  });

  return expense;
}

export const getGroupExpenses = async (groupId: number) => {
  return await prisma.expense.findMany({
    where: {
      groupId,
    },
    include: {
      paidBy: {
        select: { id: true, name: true, email: true },
      },
      shares: {
        include: { user: { select: { id: true, name: true, email: true } } },
      },
    },
  });
};

export const groupExpenseSummary = async (groupId: number) => {
  const expenses = await prisma.expense.findMany({
    where: { groupId },
    include: {
      paidBy: { select: { id: true, name: true } },
    },
  });
  if (expenses.length === 0) {
    return { totalExpense: 0, summary: [] };
  }
  const summaryMap: Record<number, { name: string; totalPaid: number }> = {};

  for (const e of expenses) {
    const { id, name } = e.paidBy;
    if (!summaryMap[id]) {
      summaryMap[id] = { name, totalPaid: 0 };
    }
    summaryMap[id].totalPaid += e.amount;
  }

  const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);

  // convert map to array for easier user
  const summary = Object.entries(summaryMap).map(([id, data]) => ({
    userId: Number(id),
    name: data.name,
    totalPaid: data.totalPaid,
  }));
  return { totalExpense, summary };
};

export const deleteExpense = async (expenseId: number, userId: number) => {
  const expense = await prisma.expense.findUnique({
    where: { id: expenseId },
  });

  if (!expense) {
    throw new Error('Expense not Found');
  }

  const group = await prisma.group.findUnique({
    where: { id: expense.groupId },
  });
  if (!group) throw new Error('group not found');
  if (expense.paidById !== userId && group.createdBy !== userId) {
    throw new Error('Not authorised to delete this expense');
  }

  await prisma.expenseShare.deleteMany({
    where: { expenseId },
  });

  await prisma.expense.delete({
    where: { id: expenseId },
  });

  return { message: 'Expense deleted sucessfully' };
};
