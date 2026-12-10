import React from 'react';
import { ModernSelect } from '../ModernSelect';
import type { OnboardingAccount, OnboardingIncome } from './onboardingTypes';

const INCOME_TYPE_OPTIONS = [
  { id: 'Salary', label: 'Salary' },
  { id: 'Freelance', label: 'Freelance' },
  { id: 'Allowance', label: 'Allowance' },
  { id: 'Dividend', label: 'Dividend' },
  { id: 'Bonus', label: 'Bonus' },
];

interface Props {
  accounts: OnboardingAccount[];
  setAccounts: React.Dispatch<React.SetStateAction<OnboardingAccount[]>>;
  incomes: OnboardingIncome[];
  setIncomes: React.Dispatch<React.SetStateAction<OnboardingIncome[]>>;
}

const ACCOUNT_PRESETS = ['SBI Savings Account', 'HDFC Bank', 'Cash Wallet', 'UPI Wallet'];

const inputStyle: React.CSSProperties = {
  width: '100%',
  height: '40px',
  padding: '0 0.85rem',
  borderRadius: '8px',
  border: '1px solid #cbd5e1',
  backgroundColor: '#ffffff',
  fontSize: '0.875rem',
  color: '#1e293b',
  outline: 'none',
};

export const StepAccountsIncome: React.FC<Props> = ({
  accounts,
  setAccounts,
  incomes,
  setIncomes,
}) => {
  const updateAccount = (idx: number, field: keyof OnboardingAccount, value: string) => {
    setAccounts((prev) => prev.map((a, i) => (i === idx ? { ...a, [field]: value } : a)));
  };

  const addAccount = (presetName = '') => {
    setAccounts((prev) => [...prev, { name: presetName, balance: '' }]);
  };

  const removeAccount = (idx: number) => {
    setAccounts((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateIncome = (idx: number, field: keyof OnboardingIncome, value: string) => {
    setIncomes((prev) => prev.map((inc, i) => (i === idx ? { ...inc, [field]: value } : inc)));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Bank & Cash Accounts */}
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
            marginBottom: '0.85rem',
          }}
        >
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>
              Bank & Cash Accounts
            </h3>
            <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '0.2rem 0 0' }}>
              Enter your existing bank or wallet balances to initialize your Net Worth
            </p>
          </div>
          <button
            type="button"
            onClick={() => addAccount()}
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
            + Add Account
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.9rem' }}>
          {ACCOUNT_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                const emptyIdx = accounts.findIndex((a) => !a.name.trim());
                if (emptyIdx >= 0) updateAccount(emptyIdx, 'name', preset);
                else addAccount(preset);
              }}
              style={{
                fontSize: '0.75rem',
                fontWeight: 500,
                padding: '0.28rem 0.7rem',
                borderRadius: '6px',
                backgroundColor: '#ffffff',
                border: '1px solid #cbd5e1',
                color: '#475569',
                cursor: 'pointer',
              }}
            >
              + {preset}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {accounts.map((acc, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-12" style={{ gap: '0.75rem', alignItems: 'center' }}>
              <div className="sm:col-span-6">
                <input
                  type="text"
                  placeholder="Account name (e.g., SBI Savings Account)"
                  value={acc.name}
                  onChange={(e) => updateAccount(idx, 'name', e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div className="sm:col-span-5">
                <input
                  type="number"
                  min="0"
                  placeholder="Current balance in ₹ (e.g., 25000)"
                  value={acc.balance}
                  onChange={(e) => updateAccount(idx, 'balance', e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div className="sm:col-span-1" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                {accounts.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeAccount(idx)}
                    style={{
                      padding: '0.35rem 0.55rem',
                      borderRadius: '6px',
                      border: '1px solid #e2e8f0',
                      backgroundColor: '#ffffff',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: '#64748b',
                      cursor: 'pointer',
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Income */}
      <div
        style={{
          borderRadius: '8px',
          border: '1px solid #e2e8f0',
          backgroundColor: '#ffffff',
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
            marginBottom: '0.9rem',
          }}
        >
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>
              Monthly Income
            </h3>
            <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '0.2rem 0 0' }}>
              Used to build your 30-day cashflow trend and Financial Health Score
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setIncomes((prev) => [...prev, { title: '', amount: '', category: '', source: '' }])
            }
            style={{
              fontSize: '0.78rem',
              fontWeight: 600,
              padding: '0.4rem 0.85rem',
              borderRadius: '6px',
              backgroundColor: '#ffffff',
              border: '1px solid #cbd5e1',
              color: '#047857',
              cursor: 'pointer',
            }}
          >
            + Add Source
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {incomes.map((inc, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-12" style={{ gap: '0.75rem', alignItems: 'center' }}>
              <div className="sm:col-span-4">
                <input
                  type="text"
                  placeholder="Title (e.g., Monthly Salary)"
                  value={inc.title}
                  onChange={(e) => updateIncome(idx, 'title', e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div className="sm:col-span-3">
                <input
                  type="number"
                  min="0"
                  placeholder="Amount in ₹"
                  value={inc.amount}
                  onChange={(e) => updateIncome(idx, 'amount', e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div className="sm:col-span-2">
                <ModernSelect
                  value={inc.category}
                  options={INCOME_TYPE_OPTIONS}
                  onChange={(val) => updateIncome(idx, 'category', val)}
                  placeholder="Type"
                  triggerStyle={{
                    height: '40px',
                    padding: '0 0.75rem',
                    borderRadius: '8px',
                    borderWidth: '1px',
                    fontSize: '0.875rem',
                  }}
                  menuStyle={{
                    top: 'auto',
                    bottom: 'calc(100% + 4px)',
                    maxHeight: '260px',
                    minWidth: '100%',
                    width: 'max-content',
                    right: 'auto',
                  }}
                />
              </div>
              <div className="sm:col-span-2">
                <input
                  type="text"
                  placeholder="Source (optional)"
                  value={inc.source}
                  onChange={(e) => updateIncome(idx, 'source', e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div className="sm:col-span-1" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                {incomes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setIncomes((prev) => prev.filter((_, i) => i !== idx))}
                    style={{
                      padding: '0.35rem 0.55rem',
                      borderRadius: '6px',
                      border: '1px solid #e2e8f0',
                      backgroundColor: '#ffffff',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: '#64748b',
                      cursor: 'pointer',
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
