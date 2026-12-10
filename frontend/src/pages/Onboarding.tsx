import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useExpenses } from '../context/ExpensesContext';
import {
  DEFAULT_BUDGET_CATEGORIES,
  type OnboardingAccount,
  type OnboardingBudget,
  type OnboardingExpense,
  type OnboardingGoal,
  type OnboardingIncome,
  type OnboardingInvestment,
  type OnboardingLoan,
  type OnboardingRecurring,
} from '../components/onboarding/onboardingTypes';
import { StepAccountsIncome } from '../components/onboarding/StepAccountsIncome';
import { StepBudgetsBills } from '../components/onboarding/StepBudgetsBills';
import { StepGoalsWealth } from '../components/onboarding/StepGoalsWealth';
import './Onboarding.css';

const STEPS = [
  { id: 1, path: '/onboarding/accounts', label: 'Accounts & Income' },
  { id: 2, path: '/onboarding/budgets', label: 'Budgets & Bills' },
  { id: 3, path: '/onboarding/goals', label: 'Goals & Wealth' },
] as const;

export const Onboarding = () => {
  const { user, setOnboardingCompleted } = useAuth();
  const { refreshExpenses } = useExpenses();
  const navigate = useNavigate();
  const location = useLocation();

  const currentStep = useMemo(() => {
    if (location.pathname.endsWith('/budgets')) return 2;
    if (location.pathname.endsWith('/goals')) return 3;
    return 1;
  }, [location.pathname]);

  const [accounts, setAccounts] = useState<OnboardingAccount[]>([
    { name: '', balance: '' },
  ]);
  const [incomes, setIncomes] = useState<OnboardingIncome[]>([
    { title: '', amount: '', category: '', source: '' },
  ]);
  const [budgets, setBudgets] = useState<OnboardingBudget[]>(
    DEFAULT_BUDGET_CATEGORIES.map((category) => ({ category, limit: '' }))
  );
  const [expenses, setExpenses] = useState<OnboardingExpense[]>([
    { title: '', amount: '', category: '' },
  ]);
  const [recurring, setRecurring] = useState<OnboardingRecurring[]>([
    { name: '', amount: '', category: '', billingDay: '' },
  ]);
  const [goals, setGoals] = useState<OnboardingGoal[]>([
    { title: '', targetAmount: '', currentAmount: '', targetDate: '', color: '#2563eb' },
  ]);
  const [loans, setLoans] = useState<OnboardingLoan[]>([]);
  const [investments, setInvestments] = useState<OnboardingInvestment[]>([]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const totalMonthlyIncome = useMemo(
    () => incomes.reduce((sum, inc) => sum + (parseFloat(inc.amount) || 0), 0),
    [incomes]
  );

  const previewNetWorth = useMemo(() => {
    const accSum = accounts.reduce((s, a) => s + (parseFloat(a.balance) || 0), 0);
    const invSum = investments.reduce((s, i) => s + (parseFloat(i.amount) || 0), 0);
    const loanRem = loans.reduce((s, l) => {
      const tot = parseFloat(l.total) || 0;
      const paid = parseFloat(l.amount) || 0;
      return s + Math.max(0, tot - paid);
    }, 0);
    return accSum + invSum - loanRem;
  }, [accounts, investments, loans]);

  const previewMonthlyBudget = useMemo(
    () => budgets.reduce((s, b) => s + (parseFloat(b.limit) || 0), 0),
    [budgets]
  );

  const goToStep = (stepNum: number) => {
    const target = STEPS.find((s) => s.id === stepNum) || STEPS[0];
    navigate(target.path);
  };

  const handleSubmit = async (skip = false) => {
    setError('');
    setSaving(true);
    try {
      await api.post('/onboarding/complete', {
        skip,
        accounts,
        incomes,
        budgets,
        expenses,
        recurring,
        goals,
        loans,
        investments,
      });
      setOnboardingCompleted(true);
      await refreshExpenses();
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Could not save setup. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="bg-gradient-to-br from-blue-50 to-indigo-100"
      style={{
        minHeight: '100vh',
        width: '100%',
        background: 'linear-gradient(135deg, #eff6ff 0%, #e0e7ff 100%)',
        padding: '2.25rem 1.25rem',
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div style={{ width: '100%', maxWidth: '960px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Dashboard-Matched Top Greeting Bar (no logos or badges) */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 500, color: '#1a1a1a', margin: 0 }}>
              Welcome, <span style={{ fontWeight: 700 }}>{user?.name || 'User'}</span>!
            </h1>
            <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0.25rem 0 0' }}>
              Set up your accounts, monthly budgets, and savings goals to personalize your workspace.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSubmit(true)}
              style={{
                fontSize: '0.82rem',
                fontWeight: 600,
                color: '#475569',
                backgroundColor: '#ffffff',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                padding: '0.45rem 0.9rem',
                cursor: saving ? 'not-allowed' : 'pointer',
                opacity: saving ? 0.55 : 1,
              }}
            >
              Skip for now
            </button>
          </div>
        </div>

        {/* Main Clean Dashboard Card */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '8px',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          }}
        >
          {/* Step Tabs Header */}
          <div
            style={{
              padding: '1rem 1.5rem',
              borderBottom: '1px solid #f1f5f9',
              backgroundColor: '#ffffff',
              borderTopLeftRadius: '8px',
              borderTopRightRadius: '8px',
            }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3" style={{ gap: '0.75rem' }}>
              {STEPS.map((st) => {
                const isActive = currentStep === st.id;
                const isDone = currentStep > st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => goToStep(st.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      padding: '0.65rem 0.9rem',
                      borderRadius: '8px',
                      border: isActive
                        ? '1.5px solid #1d4ed8'
                        : isDone
                          ? '1px solid #bbf7d0'
                          : '1px solid #e2e8f0',
                      backgroundColor: isActive ? '#f8fafc' : isDone ? '#f0fdf4' : '#ffffff',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 0.18s',
                    }}
                  >
                    <span
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '999px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        backgroundColor: isDone ? '#059669' : isActive ? '#1d4ed8' : '#e2e8f0',
                        color: isDone || isActive ? '#ffffff' : '#475569',
                      }}
                    >
                      {st.id}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '0.7rem', fontWeight: 500, color: '#64748b', lineHeight: 1.1, marginBottom: '0.18rem' }}>
                        Step {st.id} of 3
                      </div>
                      <div
                        style={{
                          fontSize: '0.85rem',
                          fontWeight: 700,
                          color: isActive ? '#0f172a' : isDone ? '#065f46' : '#475569',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {st.label}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Step Body */}
          <div style={{ padding: '1.5rem' }}>
            {error && (
              <div
                style={{
                  marginBottom: '1rem',
                  padding: '0.75rem 1rem',
                  borderRadius: '8px',
                  backgroundColor: '#fef2f2',
                  border: '1px solid #fecaca',
                  color: '#b91c1c',
                  fontSize: '0.85rem',
                }}
              >
                {error}
              </div>
            )}

            {currentStep === 1 && (
              <StepAccountsIncome
                accounts={accounts}
                setAccounts={setAccounts}
                incomes={incomes}
                setIncomes={setIncomes}
              />
            )}
            {currentStep === 2 && (
              <StepBudgetsBills
                totalMonthlyIncome={totalMonthlyIncome}
                budgets={budgets}
                setBudgets={setBudgets}
                expenses={expenses}
                setExpenses={setExpenses}
                recurring={recurring}
                setRecurring={setRecurring}
              />
            )}
            {currentStep === 3 && (
              <StepGoalsWealth
                goals={goals}
                setGoals={setGoals}
                loans={loans}
                setLoans={setLoans}
                investments={investments}
                setInvestments={setInvestments}
                previewNetWorth={previewNetWorth}
                previewMonthlyBudget={previewMonthlyBudget}
              />
            )}
          </div>

          {/* Footer Controls with Landing-Page Spark Light Primary Button */}
          <div
            style={{
              padding: '1.1rem 1.5rem',
              backgroundColor: '#f8fafc',
              borderTop: '1px solid #f1f5f9',
              borderBottomLeftRadius: '8px',
              borderBottomRightRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
            }}
          >
            <div>
              {currentStep > 1 && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => goToStep(currentStep - 1)}
                  style={{
                    padding: '0.55rem 1.2rem',
                    borderRadius: '100px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#ffffff',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: '#334155',
                    cursor: 'pointer',
                  }}
                >
                  Back
                </button>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {currentStep < 3 ? (
                <button
                  type="button"
                  onClick={() => goToStep(currentStep + 1)}
                  className="onboarding-spark-btn"
                >
                  Continue
                </button>
              ) : (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSubmit(false)}
                  className="onboarding-spark-btn"
                >
                  {saving ? 'Saving Setup...' : 'Save & Open Dashboard'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
