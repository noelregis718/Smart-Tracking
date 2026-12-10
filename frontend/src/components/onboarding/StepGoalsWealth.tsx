import React from 'react';
import {
  GOAL_COLORS,
  type OnboardingGoal,
  type OnboardingInvestment,
  type OnboardingLoan,
} from './onboardingTypes';

interface Props {
  goals: OnboardingGoal[];
  setGoals: React.Dispatch<React.SetStateAction<OnboardingGoal[]>>;
  loans: OnboardingLoan[];
  setLoans: React.Dispatch<React.SetStateAction<OnboardingLoan[]>>;
  investments: OnboardingInvestment[];
  setInvestments: React.Dispatch<React.SetStateAction<OnboardingInvestment[]>>;
  previewNetWorth: number;
  previewMonthlyBudget: number;
}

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

export const StepGoalsWealth: React.FC<Props> = ({
  goals,
  setGoals,
  loans,
  setLoans,
  investments,
  setInvestments,
  previewNetWorth,
  previewMonthlyBudget,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Savings Goals */}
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
              Savings Goals
            </h3>
            <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '0.2rem 0 0' }}>
              Create your target goals to track progress and simulate funding timelines
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setGoals((prev) => [
                ...prev,
                { title: '', targetAmount: '', currentAmount: '', targetDate: '', color: '#059669' },
              ])
            }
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
            + Add Goal
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {goals.map((g, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 sm:grid-cols-12"
              style={{
                gap: '0.65rem',
                alignItems: 'end',
                backgroundColor: '#ffffff',
                padding: '0.9rem',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
              }}
            >
              <div className="sm:col-span-4">
                <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: '#64748b', marginBottom: '0.25rem' }}>
                  Goal Title
                </label>
                <input
                  type="text"
                  placeholder="Enter goal name"
                  value={g.title}
                  onChange={(e) =>
                    setGoals((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                    )
                  }
                  style={compactInput}
                />
              </div>
              <div className="sm:col-span-3">
                <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: '#64748b', marginBottom: '0.25rem' }}>
                  Target Amount (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="Enter target ₹"
                  value={g.targetAmount}
                  onChange={(e) =>
                    setGoals((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, targetAmount: e.target.value } : item
                      )
                    )
                  }
                  style={compactInput}
                />
              </div>
              <div className="sm:col-span-2">
                <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: '#64748b', marginBottom: '0.25rem' }}>
                  Already Saved (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={g.currentAmount}
                  onChange={(e) =>
                    setGoals((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, currentAmount: e.target.value } : item
                      )
                    )
                  }
                  style={compactInput}
                />
              </div>
              <div className="sm:col-span-2" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', height: '38px' }}>
                {GOAL_COLORS.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() =>
                      setGoals((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, color: col } : item))
                      )
                    }
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '999px',
                      backgroundColor: col,
                      border: g.color === col ? '2px solid #0f172a' : '2px solid transparent',
                      transform: g.color === col ? 'scale(1.12)' : 'scale(1)',
                      opacity: g.color === col ? 1 : 0.72,
                      cursor: 'pointer',
                    }}
                    aria-label={`Color ${col}`}
                  />
                ))}
              </div>
              <div className="sm:col-span-1" style={{ display: 'flex', justifyContent: 'flex-end', height: '38px', alignItems: 'center' }}>
                {goals.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setGoals((prev) => prev.filter((_, i) => i !== idx))}
                    style={{
                      padding: '0.25rem 0.5rem',
                      border: 'none',
                      backgroundColor: 'transparent',
                      fontSize: '0.9rem',
                      fontWeight: 700,
                      color: '#94a3b8',
                      cursor: 'pointer',
                    }}
                    aria-label="Remove goal"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Optional Loans & Investments */}
      <div className="grid grid-cols-1 md:grid-cols-2" style={{ gap: '1rem' }}>
        <div
          style={{
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            backgroundColor: '#ffffff',
            padding: '1.1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>
              Active Loans (Optional)
            </h4>
            <button
              type="button"
              onClick={() => setLoans((prev) => [...prev, { name: '', amount: '', total: '' }])}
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
          {loans.length === 0 ? (
            <p style={{ fontSize: '0.78rem', color: '#94a3b8', margin: 0 }}>
              No loans added. Click + Add if you want to track a loan balance.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {loans.map((loan, idx) => (
                <div key={idx} className="grid grid-cols-12" style={{ gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="text"
                    placeholder="Loan name"
                    value={loan.name}
                    onChange={(e) =>
                      setLoans((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item))
                      )
                    }
                    className="col-span-5"
                    style={compactInput}
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Paid ₹"
                    value={loan.amount}
                    onChange={(e) =>
                      setLoans((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, amount: e.target.value } : item))
                      )
                    }
                    className="col-span-3"
                    style={compactInput}
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Total ₹"
                    value={loan.total}
                    onChange={(e) =>
                      setLoans((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, total: e.target.value } : item))
                      )
                    }
                    className="col-span-3"
                    style={compactInput}
                  />
                  <button
                    type="button"
                    onClick={() => setLoans((prev) => prev.filter((_, i) => i !== idx))}
                    className="col-span-1"
                    style={{
                      border: 'none',
                      backgroundColor: 'transparent',
                      fontSize: '0.9rem',
                      fontWeight: 700,
                      color: '#94a3b8',
                      cursor: 'pointer',
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          style={{
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            backgroundColor: '#ffffff',
            padding: '1.1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>
              Investments (Optional)
            </h4>
            <button
              type="button"
              onClick={() =>
                setInvestments((prev) => [...prev, { title: '', amount: '', change: '' }])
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
          {investments.length === 0 ? (
            <p style={{ fontSize: '0.78rem', color: '#94a3b8', margin: 0 }}>
              No investments added. Click + Add to include Mutual Funds, FD, or Stocks.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {investments.map((inv, idx) => (
                <div key={idx} className="grid grid-cols-12" style={{ gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="text"
                    placeholder="Investment title"
                    value={inv.title}
                    onChange={(e) =>
                      setInvestments((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                      )
                    }
                    className="col-span-5"
                    style={compactInput}
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Value ₹"
                    value={inv.amount}
                    onChange={(e) =>
                      setInvestments((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, amount: e.target.value } : item))
                      )
                    }
                    className="col-span-3"
                    style={compactInput}
                  />
                  <input
                    type="number"
                    step="0.1"
                    placeholder="% chg"
                    value={inv.change}
                    onChange={(e) =>
                      setInvestments((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, change: e.target.value } : item))
                      )
                    }
                    className="col-span-3"
                    style={compactInput}
                  />
                  <button
                    type="button"
                    onClick={() => setInvestments((prev) => prev.filter((_, i) => i !== idx))}
                    className="col-span-1"
                    style={{
                      border: 'none',
                      backgroundColor: 'transparent',
                      fontSize: '0.9rem',
                      fontWeight: 700,
                      color: '#94a3b8',
                      cursor: 'pointer',
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Live Preview Summary */}
      <div
        style={{
          borderRadius: '8px',
          border: '1px solid #e2e8f0',
          backgroundColor: '#f8fafc',
          padding: '1rem 1.25rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <div>
          <p style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b', margin: '0 0 0.2rem' }}>
            Starting Net Worth
          </p>
          <p style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
            ₹{previewNetWorth.toLocaleString('en-IN')}
          </p>
        </div>
        <div>
          <p style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b', margin: '0 0 0.2rem' }}>
            Total Monthly Budgets
          </p>
          <p style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1d4ed8', margin: 0 }}>
            ₹{previewMonthlyBudget.toLocaleString('en-IN')}
          </p>
        </div>
        <div>
          <p style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b', margin: '0 0 0.2rem' }}>
            Goals Ready to Track
          </p>
          <p style={{ fontSize: '1.25rem', fontWeight: 700, color: '#059669', margin: 0 }}>
            {goals.filter((g) => g.title.trim() && parseFloat(g.targetAmount) > 0).length}
          </p>
        </div>
      </div>
    </div>
  );
};
