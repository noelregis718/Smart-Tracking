import { Response } from 'express';
import { prisma, ensureOnboardingColumn } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

const parseNum = (val: unknown, fallback = 0): number => {
  const n = typeof val === 'number' ? val : parseFloat(String(val ?? ''));
  return Number.isFinite(n) ? n : fallback;
};

/** Persist initial onboarding setup atomically and mark user onboardingCompleted = true. */
export const completeOnboarding = async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const {
    skip = false,
    accounts = [],
    incomes = [],
    budgets = [],
    expenses = [],
    recurring = [],
    goals = [],
    loans = [],
    investments = [],
  } = req.body || {};

  try {
    await ensureOnboardingColumn();
    const updatedUser = await prisma.$transaction(async (tx) => {
      if (!skip) {
        let primaryAccountId: string | undefined;

        for (const acc of Array.isArray(accounts) ? accounts : []) {
          const name = String(acc?.name || '').trim();
          const balance = parseNum(acc?.balance, -1);
          if (!name || balance < 0) continue;
          const created = await tx.account.create({
            data: { name, balance, userId },
          });
          if (!primaryAccountId) primaryAccountId = created.id;
        }

        for (const inc of Array.isArray(incomes) ? incomes : []) {
          const title = String(inc?.title || '').trim();
          const amount = parseNum(inc?.amount, 0);
          if (!title || amount <= 0) continue;
          await tx.income.create({
            data: {
              title,
              amount,
              category: String(inc?.category || 'Salary').trim() || 'Salary',
              source: inc?.source ? String(inc.source).trim() : null,
              date: inc?.date ? new Date(inc.date) : new Date(),
              userId,
            },
          });
        }

        for (const b of Array.isArray(budgets) ? budgets : []) {
          const category = String(b?.category || '').trim();
          const limit = parseNum(b?.limit, 0);
          if (!category || limit <= 0) continue;
          await tx.budget.upsert({
            where: { userId_category: { userId, category } },
            update: { limit },
            create: { userId, category, limit },
          });
        }

        for (const exp of Array.isArray(expenses) ? expenses : []) {
          const title = String(exp?.title || '').trim();
          const amount = parseNum(exp?.amount, 0);
          if (!title || amount <= 0) continue;
          await tx.expense.create({
            data: {
              title,
              amount,
              category: String(exp?.category || 'Others').trim() || 'Others',
              date: exp?.date ? new Date(exp.date) : new Date(),
              accountId: primaryAccountId ?? null,
              userId,
            },
          });
        }

        for (const rec of Array.isArray(recurring) ? recurring : []) {
          const name = String(rec?.name || '').trim();
          const amount = parseNum(rec?.amount, 0);
          if (!name || amount <= 0) continue;
          const rawDay = parseInt(String(rec?.billingDay ?? 1), 10);
          const billingDay = Number.isFinite(rawDay) ? Math.min(31, Math.max(1, rawDay)) : 1;
          await tx.recurringPayment.create({
            data: {
              name,
              amount,
              category: String(rec?.category || 'Utilities').trim() || 'Utilities',
              status: 'Active',
              billingDay,
              userId,
            },
          });
        }

        for (const g of Array.isArray(goals) ? goals : []) {
          const title = String(g?.title || '').trim();
          const targetAmount = parseNum(g?.targetAmount, 0);
          const currentAmount = Math.max(0, parseNum(g?.currentAmount, 0));
          if (!title || targetAmount <= 0) continue;
          await tx.goal.create({
            data: {
              title,
              targetAmount,
              currentAmount,
              targetDate: g?.targetDate ? String(g.targetDate) : null,
              color: g?.color ? String(g.color) : '#2563eb',
              status: currentAmount >= targetAmount ? 'Completed' : 'Ahead',
              userId,
            },
          });
        }

        for (const loan of Array.isArray(loans) ? loans : []) {
          const name = String(loan?.name || '').trim();
          const total = parseNum(loan?.total, 0);
          const paid = Math.max(0, parseNum(loan?.amount, 0));
          if (!name || total <= 0) continue;
          await tx.loan.create({
            data: { name, total, amount: Math.min(paid, total), userId },
          });
        }

        for (const inv of Array.isArray(investments) ? investments : []) {
          const title = String(inv?.title || '').trim();
          const amount = parseNum(inv?.amount, 0);
          const change = parseNum(inv?.change, 0);
          if (!title || amount <= 0) continue;
          await tx.investment.create({
            data: { title, amount, change, userId },
          });
        }
      }

      return tx.user.update({
        where: { id: userId },
        data: { onboardingCompleted: true },
        select: {
          id: true,
          email: true,
          name: true,
          picture: true,
          onboardingCompleted: true,
        },
      });
    });

    res.json({ success: true, user: updatedUser });
  } catch (error: any) {
    console.error('ONBOARDING ERROR:', error);
    res.status(500).json({ error: error.message || 'Failed to save onboarding data' });
  }
};
