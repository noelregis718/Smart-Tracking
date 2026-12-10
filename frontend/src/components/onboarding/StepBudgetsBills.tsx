import React from 'react';
import { ModernSelect } from '../ModernSelect';
import {
  DEFAULT_BUDGET_CATEGORIES,
  type OnboardingBudget,
  type OnboardingExpense,
  type OnboardingRecurring,
} from './onboardingTypes';

const EXPENSE_CATEGORY_OPTIONS = DEFAULT_BUDGET_CATEGORIES.map((cat) => ({
  id: cat,
  label: cat,
}));

interface Props {
  totalMonthlyIncome: number;
  budgets: OnboardingBudget[];
  setBudgets: React.Dispatch<React.SetStateAction<OnboardingBudget[]>>;
  expenses: OnboardingExpense[];
  setExpenses: React.Dispatch<React.SetStateAction<OnboardingExpense[]>>;
  recurring: OnboardingRecurring[];
  setRecurring: React.Dispatch<React.SetStateAction<OnboardingRecurring[]>>;
}

const BUDGET_WEIGHTS: Record<string, number> = {
  'Food & Dining': 0.18,
  Utilities: 0.12,
  Transportation: 0.08,
  Shopping: 0.1,
  Entertainment: 0.06,
  Health: 0.06,
  Others: 0.05,
};

const compactInput: React.CSSProperties = {
  width: '100%',
  height: '38px',
  padding: '0 0.7rem',
  borderRadius: '7px',
  border: '1px solid #cbd5e1',
  backgroundColor: '#ffffff',
  fontSize: '0.82rem',
  color: '#1e293b',
  outline: 'none',
};

export const StepBudgetsBills: React.FC<Props> = ({
  totalMonthlyIncome,
  budgets,
  setBudgets,
  expenses,
  setExpenses,
  recurring,
  setRecurring,
}) => {
  const applySuggestedBudgets = () => {
    const base = totalMonthlyIncome > 0 ? totalMonthlyIncome : 30000;
    setBudgets(
      DEFAULT_BUDGET_CATEGORIES.map((category) => ({
        category,
        limit: String(Math.round((base * (BUDGET_WEIGHTS[category] || 0.08)) / 100) * 100),
      }))
    );
  };

  const updateBudget = (idx: number, value: string) => {
    setBudgets((prev) => prev.map((b, i) => (i === idx ? { ...b, limit: value } : b)));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Category Budget Limits */}
      <div
        style={{
          borderRadius: '8px',
          border: '1px solid #e2e8f0',
          backgroundColor: '#f8fafc',
          padding: '1.25rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            marginBottom: '1rem',
          }}
        >
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>
              Monthly Budget Limits
            </h3>
            <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '0.2rem 0 0' }}>
              Set category caps to track Spending Pacing and Left to Budget
            </p>
          </div>
          <button
            type="button"
            onClick={applySuggestedBudgets}
            style={{
              fontSize: '0.78rem',
              fontWeight: 600,
              padding: '0.4rem 0.85rem',
              borderRadius: '6px',
              backgroundColor: '#ffffff',
              border: '1px solid #cbd5e1',
              color: '#1d4ed8',
              cursor: 'pointer',
            }}
          >
            Auto-Suggest from Income
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" style={{ gap: '0.75rem' }}>
          {budgets.map((b, idx) => (
            <div
              key={b.category}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                padding: '0.75rem 0.85rem',
              }}
            >
              <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 600, color: '#475569', marginBottom: '0.35rem' }}>
                {b.category}
              </label>
              <input
                type="number"
                min="0"
                placeholder="Enter limit (₹)"
                value={b.limit}
                onChange={(e) => updateBudget(idx, e.target.value)}
                style={compactInput}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Starter Expenses & Recurring Bills */}
      <div className="grid grid-cols-1 md:grid-cols-2" style={{ gap: '1rem' }}>
        <div
          style={{
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            backgroundColor: '#ffffff',
            padding: '1.1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
            <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>
              Recent Expenses (Optional)
            </h4>
            <button
              type="button"
              onClick={() =>
                setExpenses((prev) => [...prev, { title: '', amount: '', category: '' }])
              }
              style={{
                fontSize: '0.78rem',
                fontWeight: 600,
                color: '#1d4ed8',
                backgroundColor: 'transparent',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              + Add
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {expenses.map((exp, idx) => (
              <div key={idx} className="grid grid-cols-12" style={{ gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Expense item"
                  value={exp.title}
                  onChange={(e) =>
                    setExpenses((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                    )
                  }
                  className="col-span-5"
                  style={compactInput}
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Amount ₹"
                  value={exp.amount}
                  onChange={(e) =>
                    setExpenses((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, amount: e.target.value } : item))
                    )
                  }
                  className="col-span-3"
                  style={compactInput}
                />
                <div className="col-span-3">
                  <ModernSelect
                    value={exp.category}
                    options={EXPENSE_CATEGORY_OPTIONS}
                    onChange={(val) =>
                      setExpenses((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, category: val } : item))
                      )
                    }
                    placeholder="Category"
                    triggerStyle={{
                      height: '38px',
                      padding: '0 0.65rem',
                      borderRadius: '7px',
                      borderWidth: '1px',
                      fontSize: '0.82rem',
                    }}
                    menuStyle={{
                      top: 'auto',
                      bottom: 'calc(100% + 4px)',
                      maxHeight: '320px',
                      minWidth: '160px',
                      width: 'max-content',
                      right: 'auto',
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setExpenses((prev) => prev.filter((_, i) => i !== idx))}
                  className="col-span-1"
                  style={{
                    border: 'none',
                    backgroundColor: 'transparent',
                    fontSize: '0.9rem',
                    fontWeight: 700,
                    color: '#94a3b8',
                    cursor: 'pointer',
                  }}
                  aria-label="Remove expense"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            backgroundColor: '#ffffff',
            padding: '1.1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
            <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>
              Recurring Bills (Optional)
            </h4>
            <button
              type="button"
              onClick={() =>
                setRecurring((prev) => [
                  ...prev,
                  { name: '', amount: '', category: '', billingDay: '' },
                ])
              }
              style={{
                fontSize: '0.78rem',
                fontWeight: 600,
                color: '#047857',
                backgroundColor: 'transparent',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              + Add
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {recurring.map((rec, idx) => (
              <div key={idx} className="grid grid-cols-12" style={{ gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Bill name"
                  value={rec.name}
                  onChange={(e) =>
                    setRecurring((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item))
                    )
                  }
                  className="col-span-5"
                  style={compactInput}
                />
                <input
                  type="number"
                  min="0"
                  placeholder="₹ / mo"
                  value={rec.amount}
                  onChange={(e) =>
                    setRecurring((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, amount: e.target.value } : item))
                    )
                  }
                  className="col-span-3"
                  style={compactInput}
                />
                <input
                  type="number"
                  min="1"
                  max="31"
                  placeholder="Day (1-31)"
                  title="Billing day (1-31)"
                  value={rec.billingDay}
                  onChange={(e) =>
                    setRecurring((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, billingDay: e.target.value } : item))
                    )
                  }
                  className="col-span-3"
                  style={compactInput}
                />
                <button
                  type="button"
                  onClick={() => setRecurring((prev) => prev.filter((_, i) => i !== idx))}
                  className="col-span-1"
                  style={{
                    border: 'none',
                    backgroundColor: 'transparent',
                    fontSize: '0.9rem',
                    fontWeight: 700,
                    color: '#94a3b8',
                    cursor: 'pointer',
                  }}
                  aria-label="Remove recurring bill"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
