import React, { useState, useEffect, useRef } from 'react';
import { X, Calendar, Download, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ModernSelect } from '../ModernSelect';

const REPORT_PERIOD_OPTIONS = [
    { id: 'this_month', label: 'This Month' },
    { id: 'last_3_months', label: 'Last 3 Months' },
    { id: 'this_financial_year', label: 'This Financial Year' },
    { id: 'this_year', label: 'This Year' },
    { id: 'last_2_years', label: 'Last 2 Years' },
];

const formatLocalYMD = (d: Date) => {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
};

const getPresetDateRange = (preset: string): { start: string; end: string } => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();

    switch (preset) {
        case 'last_3_months':
            return {
                start: formatLocalYMD(new Date(y, m - 2, 1)),
                end: formatLocalYMD(new Date(y, m + 1, 0)),
            };
        case 'this_financial_year': {
            const fyStartYear = m >= 3 ? y : y - 1;
            return {
                start: formatLocalYMD(new Date(fyStartYear, 3, 1)),
                end: formatLocalYMD(new Date(fyStartYear + 1, 2, 31)),
            };
        }
        case 'this_year':
            return {
                start: formatLocalYMD(new Date(y, 0, 1)),
                end: formatLocalYMD(new Date(y, 11, 31)),
            };
        case 'last_2_years':
            return {
                start: formatLocalYMD(new Date(y - 2, m, now.getDate())),
                end: formatLocalYMD(now),
            };
        case 'this_month':
        default:
            return {
                start: formatLocalYMD(new Date(y, m, 1)),
                end: formatLocalYMD(new Date(y, m + 1, 0)),
            };
    }
};

interface ReportModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const DEFAULT_CATEGORIES = [
    'Food & Dining', 'Shopping', 'Transportation', 'Bills & Utilities',
    'Entertainment', 'Health & Fitness', 'Travel', 'Education',
    'Personal Care', 'Debt Repayment', 'Others'
];

const normalizeCategory = (cat: string) => {
    const c = (cat || '').trim();
    if (!c) return 'Others';
    if (c === 'Bills' || c === 'Utilities' || c === 'Bills & Utilities' || c === 'Rent And Utilities') return 'Bills & Utilities';
    if (c === 'Other' || c === 'Others' || c === 'General Merchandise' || c === 'General Services') return 'Others';
    if (c === 'Health' || c === 'Health & Fitness' || c === 'Medical') return 'Health & Fitness';
    if (c === 'Food And Drink' || c === 'Food & Dining') return 'Food & Dining';
    return c;
};

interface DatePickerProps {
    value: string;
    onChange: (date: string) => void;
    label: string;
    isActive?: boolean;
}

const DatePicker: React.FC<DatePickerProps> = ({ value, onChange, label, isActive }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [viewMode, setViewMode] = useState<'days' | 'months' | 'years'>('days');
    const [viewDate, setViewDate] = useState(new Date(value || new Date()));

    const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

    const currentYear = viewDate.getFullYear();
    const currentMonth = viewDate.getMonth();

    const handlePrevMonth = () => setViewDate(new Date(currentYear, currentMonth - 1, 1));
    const handleNextMonth = () => setViewDate(new Date(currentYear, currentMonth + 1, 1));

    const handleDateSelect = (day: number) => {
        const selected = new Date(currentYear, currentMonth, day);
        const yyyy = selected.getFullYear();
        const mm = String(selected.getMonth() + 1).padStart(2, '0');
        const dd = String(selected.getDate()).padStart(2, '0');
        onChange(`${yyyy}-${mm}-${dd}`);
        setIsOpen(false);
        setViewMode('days');
    };

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
    const firstDay = firstDayOfMonth(currentYear, currentMonth);
    const totalDays = daysInMonth(currentYear, currentMonth);
    const yearRange = Array.from({ length: 15 }, (_, i) => currentYear - 7 + i);

    return (
        <div style={{ position: 'relative', flex: 1 }}>
            <div
                onClick={() => {
                    setIsOpen(!isOpen);
                    setViewMode('days');
                }}
                style={{
                    padding: '1rem',
                    borderRadius: '8px',
                    border: `2px solid ${isActive ? '#6366f1' : '#e2e8f0'}`,
                    background: 'white',
                    fontSize: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    color: '#1e293b',
                    minHeight: '52px'
                }}
            >
                <div>
                    <span style={{ color: '#94a3b8', fontSize: '1rem', marginRight: '8px' }}>{label}</span>
                    <span style={{ fontWeight: '600' }}>
                        {value ? new Date(value).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }) : 'Select Date'}
                    </span>
                </div>
                <Calendar size={18} color="#94a3b8" />
            </div>

            {isOpen && (
                <>
                    <div 
                        onClick={() => setIsOpen(false)}
                        style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 3001 }}
                    />
                    <div style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        marginTop: '10px',
                        background: 'white',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)',
                        padding: '1.25rem',
                        zIndex: 3002,
                        minWidth: '280px'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                            <button onClick={handlePrevMonth} style={{ border: 'none', background: '#f8fafc', padding: '6px', borderRadius: '6px', cursor: 'pointer', color: '#64748b' }}><ChevronLeft size={18} /></button>
                            <div style={{ display: 'flex', gap: '6px', fontSize: '1rem', fontWeight: '800' }}>
                                <span 
                                    onClick={() => setViewMode(viewMode === 'months' ? 'days' : 'months')}
                                    style={{ cursor: 'pointer', color: viewMode === 'months' ? '#6366f1' : '#1e293b', padding: '4px 8px', borderRadius: '6px', background: viewMode === 'months' ? '#f5f3ff' : 'transparent' }}
                                >
                                    {monthNames[currentMonth]}
                                </span>
                                <span 
                                    onClick={() => setViewMode(viewMode === 'years' ? 'days' : 'years')}
                                    style={{ cursor: 'pointer', color: viewMode === 'years' ? '#6366f1' : '#1e293b', padding: '4px 8px', borderRadius: '6px', background: viewMode === 'years' ? '#f5f3ff' : 'transparent' }}
                                >
                                    {currentYear}
                                </span>
                            </div>
                            <button onClick={handleNextMonth} style={{ border: 'none', background: '#f8fafc', padding: '6px', borderRadius: '6px', cursor: 'pointer', color: '#64748b' }}><ChevronRight size={18} /></button>
                        </div>
                        
                        {viewMode === 'days' && (
                            <>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px', marginBottom: '8px' }}>
                                    {dayNames.map(d => (
                                        <div key={d} style={{ textAlign: 'center', fontSize: '0.8rem', color: '#94a3b8', fontWeight: '700' }}>{d}</div>
                                    ))}
                                </div>
                                
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px' }}>
                                    {Array.from({ length: firstDay }).map((_, i) => (
                                        <div key={`empty-${i}`} />
                                    ))}
                                    {Array.from({ length: totalDays }).map((_, i) => {
                                        const day = i + 1;
                                        const d = new Date(currentYear, currentMonth, day);
                                        const dateStr = d.toISOString().split('T')[0];
                                        const isSelected = value === dateStr;
                                        return (
                                            <div
                                                key={day}
                                                onClick={() => handleDateSelect(day)}
                                                style={{
                                                    width: '32px',
                                                    height: '32px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontSize: '0.875rem',
                                                    cursor: 'pointer',
                                                    borderRadius: '8px',
                                                    background: isSelected ? '#6366f1' : 'transparent',
                                                    color: isSelected ? 'white' : '#1e293b',
                                                    fontWeight: isSelected ? '700' : '500',
                                                    transition: 'all 0.2s'
                                                }}
                                                onMouseEnter={(e) => !isSelected && (e.currentTarget.style.background = '#f1f5f9')}
                                                onMouseLeave={(e) => !isSelected && (e.currentTarget.style.background = 'transparent')}
                                            >
                                                {day}
                                            </div>
                                        );
                                    })}
                                </div>
                            </>
                        )}

                        {viewMode === 'months' && (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                                {monthNames.map((name, i) => (
                                    <div
                                        key={name}
                                        onClick={() => {
                                            setViewDate(new Date(currentYear, i, 1));
                                            setViewMode('days');
                                        }}
                                        style={{
                                            padding: '12px 8px',
                                            textAlign: 'center',
                                            fontSize: '0.9rem',
                                            cursor: 'pointer',
                                            borderRadius: '8px',
                                            background: currentMonth === i ? '#6366f1' : '#f8fafc',
                                            color: currentMonth === i ? 'white' : '#1e293b',
                                            fontWeight: currentMonth === i ? '700' : '600'
                                        }}
                                    >
                                        {name.substring(0, 3)}
                                    </div>
                                ))}
                            </div>
                        )}

                        {viewMode === 'years' && (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                                {yearRange.map(year => (
                                    <div
                                        key={year}
                                        onClick={() => {
                                            setViewDate(new Date(year, currentMonth, 1));
                                            setViewMode('months');
                                        }}
                                        style={{
                                            padding: '12px 8px',
                                            textAlign: 'center',
                                            fontSize: '0.9rem',
                                            cursor: 'pointer',
                                            borderRadius: '8px',
                                            background: currentYear === year ? '#6366f1' : '#f8fafc',
                                            color: currentYear === year ? 'white' : '#1e293b',
                                            fontWeight: currentYear === year ? '700' : '600'
                                        }}
                                    >
                                        {year}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export const ReportModal: React.FC<ReportModalProps> = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    
    // These states are currently unused in the report generation logic
    // const [stats, setStats] = useState<any[]>([]);
    // const [loading, setLoading] = useState(false);
    const [reportPeriod, setReportPeriod] = useState('this_month');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [availableCategories, setAvailableCategories] = useState<string[]>(DEFAULT_CATEGORIES);
    const [selectedCategories, setSelectedCategories] = useState<string[]>(DEFAULT_CATEGORIES);
    const [isCategoryOpen, setIsCategoryOpen] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isComplete, setIsComplete] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const categoryDropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isCategoryOpen) return;
        const handleClickOutside = (event: MouseEvent) => {
            if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(event.target as Node)) {
                setIsCategoryOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isCategoryOpen]);

    useEffect(() => {
        if (isOpen) {
            const { start, end } = getPresetDateRange('this_month');
            setReportPeriod('this_month');
            setStartDate(start);
            setEndDate(end);
            setAvailableCategories(DEFAULT_CATEGORIES);
            setSelectedCategories(DEFAULT_CATEGORIES);
            setIsComplete(false);
            setIsGenerating(false);
            setIsCategoryOpen(false);
            setErrorMessage(null);

            Promise.all([api.get('/expenses'), api.get('/budgets')])
                .then(([expRes, budRes]) => {
                    const discovered = [
                        ...((expRes.data || []) as any[]).map(e => normalizeCategory(e.category)),
                        ...((budRes.data || []) as any[]).map(b => normalizeCategory(b.category)),
                    ].filter(c => c && c !== 'Income' && c !== 'Investments');
                    const merged = Array.from(new Set([...DEFAULT_CATEGORIES, ...discovered]));
                    setAvailableCategories(merged);
                    setSelectedCategories(prev =>
                        prev.length === DEFAULT_CATEGORIES.length ? merged : prev
                    );
                })
                .catch(() => {
                    // Keep defaults on transient fetch failure
                });
        }
    }, [isOpen]);

    const handlePeriodChange = (preset: string) => {
        setReportPeriod(preset);
        const { start, end } = getPresetDateRange(preset);
        setStartDate(start);
        setEndDate(end);
    };

    if (!isOpen) return null;

    const toggleCategory = (cat: string) => {
        setSelectedCategories(prev => 
            prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
        );
    };

    const generatePDF = async () => {
        if (selectedCategories.length === 0) {
            setErrorMessage('Please select at least one category to generate the report.');
            return;
        }

        setErrorMessage(null);
        setIsGenerating(true);
        console.log('Initiating Precise PDF Report Generation...');
        
        try {

            // Detailed Data Aggregation
            const [goalsRes, budgetsRes, accountsRes, investmentsRes, loansRes, recurringRes, tasksRes, expensesRes, incomeRes] = await Promise.all([
                api.get('/goals'),
                api.get('/budgets'),
                api.get('/accounts'),
                api.get('/investments'),
                api.get('/loans'),
                api.get('/recurring'),
                api.get('/tasks'),
                api.get('/expenses'),
                api.get('/income')
            ]);

            const goals = (goalsRes.data || []) as any[];
            const budgets = (budgetsRes.data || []) as any[];
            const accounts = (accountsRes.data || []) as any[];
            const investments = (investmentsRes.data || []) as any[];
            const loans = (loansRes.data || []) as any[];
            const recurring = (recurringRes.data || []) as any[];
            const tasks = (tasksRes.data || []) as any[];
            const expensesRaw = (expensesRes.data || []) as any[];
            const incomeRaw = (incomeRes.data || []) as any[];


            const start = new Date(startDate);
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            const allCategoriesSelected = selectedCategories.length === availableCategories.length;

            // Filtering & Sorting
            const allSortedExpenses = expensesRaw.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            const filteredExpenses = allSortedExpenses.filter(e => {
                const d = new Date(e.date);
                const inRange = d >= start && d <= end;
                if (!inRange) return false;
                return allCategoriesSelected ? true : selectedCategories.includes(normalizeCategory(e.category));
            });

            const filteredIncome = incomeRaw.filter(inc => {
                const d = new Date(inc.date);
                return d >= start && d <= end;
            });

            // Combine for Highlights
            const allActivity = [
                ...filteredExpenses.map(e => ({ ...e, type: 'Expense' })),
                ...filteredIncome.map(i => ({ ...i, type: 'Income' }))
            ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

            const recentActivityHighlight = allActivity.slice(0, 5);
            const totalTransactionsAmount = filteredExpenses.reduce((sum: number, e: any) => sum + Number(e.amount || 0), 0);
            const totalIncomeAmount = filteredIncome.reduce((sum: number, i: any) => sum + Number(i.amount || 0), 0);
            
            const daysInPeriod = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
            const dailyBurnRate = totalTransactionsAmount / daysInPeriod;
            const netCashflow = totalIncomeAmount - totalTransactionsAmount;
            const dailyNetCashflow = netCashflow / daysInPeriod;

            const categoriesToSummarize = allCategoriesSelected
                ? Array.from(new Set([
                    ...availableCategories,
                    ...budgets.map((b: any) => normalizeCategory(b.category)).filter(Boolean),
                    ...filteredExpenses.map((e: any) => normalizeCategory(e.category)).filter(Boolean)
                ]))
                : selectedCategories;

            const categorySummaryRows = categoriesToSummarize.map(cat => {
                const catExpenses = filteredExpenses.filter(e => normalizeCategory(e.category) === cat);
                const spent = catExpenses.reduce((sum: number, e: any) => sum + Number(e.amount || 0), 0);
                const budget = Number(budgets.find(b => normalizeCategory(b.category) === cat)?.limit || 0);
                return { cat, spent, budget, count: catExpenses.length };
            });

            const categorySpending = allCategoriesSelected
                ? categorySummaryRows.filter(item => item.spent > 0 || item.budget > 0)
                : categorySummaryRows;

            const emptySelectedCategories = !allCategoriesSelected
                ? categorySummaryRows.filter(item => item.count === 0).map(item => item.cat)
                : [];

            const doc = new jsPDF();
            const primaryColor = [37, 99, 235] as [number, number, number];

            // Header Banner
            const categoryLabel = allCategoriesSelected
                ? 'All Categories'
                : selectedCategories.join(', ');
            const categoryLines = doc.splitTextToSize(`Categories: ${categoryLabel}`, 182);
            const bannerHeight = Math.max(44, 38 + categoryLines.length * 4.5);

            doc.setFillColor(248, 250, 252);
            doc.rect(0, 0, 210, bannerHeight, 'F');
            doc.setFontSize(22);
            doc.setTextColor(30, 41, 59);
            doc.setFont('helvetica', 'bold');
            doc.text('Advanced Financial Audit', 14, 20);
            
            doc.setFontSize(10);
            doc.setTextColor(100, 116, 139);
            doc.setFont('helvetica', 'normal');
            doc.text(`Generated for: ${user?.name || 'User'}`, 14, 27);
            doc.text(`Period: ${start.toLocaleDateString()} - ${end.toLocaleDateString()}`, 14, 32);
            doc.text(categoryLines, 14, 37);

            const totalBalance = accounts.reduce((sum: number, a: any) => sum + Number(a.balance || 0), 0);
            const totalInvestments = investments.reduce((sum: number, i: any) => sum + Number(i.amount || 0), 0);
            const totalLoans = loans.reduce((sum: number, l: any) => sum + Number(l.total || 0), 0);
            const paidLoans = loans.reduce((sum: number, l: any) => sum + Number(l.amount || 0), 0);

            // Sequential section renderer: skips empty sections and flows continuously without forced page breaks
            let currentY = bannerHeight + 14;
            const PAGE_BOTTOM_LIMIT = 248;

            const renderSection = ({
                title,
                head,
                body,
                headColor,
                theme = 'striped',
                styles
            }: {
                title: string;
                head: string[][];
                body: (string | number)[][];
                headColor: [number, number, number];
                theme?: 'striped' | 'grid' | 'plain';
                styles?: Record<string, any>;
            }) => {
                if (!body || body.length === 0) return;

                if (currentY > PAGE_BOTTOM_LIMIT) {
                    doc.addPage();
                    currentY = 20;
                }

                doc.setFontSize(14);
                doc.setTextColor(30, 41, 59);
                doc.setFont('helvetica', 'bold');
                doc.text(title, 14, currentY);

                autoTable(doc, {
                    startY: currentY + 5,
                    head,
                    body,
                    theme,
                    headStyles: { fillColor: headColor },
                    margin: { top: 20, bottom: 18 },
                    ...(styles ? { styles } : {})
                });

                currentY = ((doc as any).lastAutoTable?.finalY ?? currentY + 20) + 12;
            };

            // 1. Overview Section
            if (allCategoriesSelected) {
                renderSection({
                    title: 'Financial Overview',
                    head: [['Financial KPI', 'Value (INR)', 'Metric Type']],
                    body: [
                        ['Total Period Income', totalIncomeAmount.toLocaleString(), 'Revenue'],
                        ['Total Period Expenses', totalTransactionsAmount.toLocaleString(), 'Expense'],
                        ['Net Period Cashflow', netCashflow.toLocaleString(), netCashflow >= 0 ? 'Surplus' : 'Deficit'],
                        ['Daily Burn Rate (Avg)', dailyBurnRate.toFixed(2), 'Velocity'],
                        ['Net Daily Cashflow', dailyNetCashflow.toFixed(2), 'Velocity'],
                        ['Liquid Net Worth', (totalBalance + totalInvestments - (totalLoans - paidLoans)).toLocaleString(), 'Position']
                    ],
                    headColor: primaryColor
                });

                // 2. Recent Financial Activity (Combined)
                renderSection({
                    title: 'Recent Financial Activity (Combined)',
                    head: [['Date', 'Title', 'Type', 'Amount (INR)']],
                    body: recentActivityHighlight.map((e: any) => [
                        new Date(e.date).toLocaleDateString(),
                        e.title,
                        e.type,
                        `${e.type === 'Income' ? '+' : '-'}${Number(e.amount || 0).toLocaleString()}`
                    ]),
                    headColor: [51, 65, 85],
                    theme: 'grid'
                });
            } else {
                renderSection({
                    title: 'Selected Categories Overview',
                    head: [['Metric', 'Value', 'Scope']],
                    body: [
                        ['Selected Categories Count', selectedCategories.length.toString(), 'Filter'],
                        ['Matching Transactions', filteredExpenses.length.toString(), 'Activity'],
                        ['Total Selected Expenses', `INR ${totalTransactionsAmount.toLocaleString()}`, 'Expense'],
                        ['Daily Burn Rate (Avg)', `INR ${dailyBurnRate.toFixed(2)}`, 'Velocity']
                    ],
                    headColor: primaryColor
                });
            }

            // 3. Budget Compliance / Selected Category Breakdown
            renderSection({
                title: allCategoriesSelected ? 'Budget Compliance Status' : 'Selected Category Expense Status',
                head: allCategoriesSelected
                    ? [['Category', 'Spent', 'Planned Limit', 'Variance']]
                    : [['Selected Category', 'Spent (INR)', 'Planned Limit', 'Status']],
                body: categorySpending.map(item => {
                    if (allCategoriesSelected) {
                        return [
                            item.cat,
                            item.spent.toLocaleString(),
                            item.budget.toLocaleString(),
                            item.budget > 0 ? `${((item.spent / item.budget) * 100).toFixed(1)}%` : 'N/A'
                        ];
                    }
                    const statusText = item.count === 0
                        ? "This category doesn't have any expenses in this period"
                        : item.budget > 0
                            ? `${((item.spent / item.budget) * 100).toFixed(1)}% of budget (${item.count} txn)`
                            : `${item.count} expense(s) recorded`;
                    return [
                        item.cat,
                        item.spent.toLocaleString(),
                        item.budget > 0 ? item.budget.toLocaleString() : 'N/A',
                        statusText
                    ];
                }),
                headColor: [71, 85, 105]
            });

            if (allCategoriesSelected) {
                // 4. Account Details
                renderSection({
                    title: 'Account & Investment Details',
                    head: [['Account Name', 'Type', 'Current Balance (INR)']],
                    body: accounts.map(a => [a.name, 'Liquid', Number(a.balance || 0).toLocaleString()]),
                    headColor: [16, 185, 129]
                });

                // 5. Investment Portfolio
                renderSection({
                    title: 'Investment Portfolio Asset List',
                    head: [['Asset', 'Asset Change (%)', 'Market Valuation (INR)']],
                    body: investments.map(i => {
                        const chg = Number(i.change || 0);
                        return [i.title, `${chg >= 0 ? '+' : ''}${chg}%`, Number(i.amount || 0).toLocaleString()];
                    }),
                    headColor: [99, 102, 241],
                    theme: 'grid'
                });

                // 6. Loan Breakdown
                renderSection({
                    title: 'Loan Breakdown & Exposure',
                    head: [['Lender/Loan Name', 'Paid Amount', 'Total Liability', 'Remaining']],
                    body: loans.map(l => {
                        const paid = Number(l.amount || 0);
                        const total = Number(l.total || 0);
                        return [l.name, paid.toLocaleString(), total.toLocaleString(), (total - paid).toLocaleString()];
                    }),
                    headColor: [239, 68, 68]
                });

                // 7. Savings Goals
                renderSection({
                    title: 'Savings Goals & Commitments',
                    head: [['Financial Goal', 'Target (INR)', 'Current (INR)', 'Progress (%)']],
                    body: goals.map(g => {
                        const target = Number(g.targetAmount || 0);
                        const current = Number(g.currentAmount || 0);
                        const pct = target > 0 ? `${((current / target) * 100).toFixed(1)}%` : '0.0%';
                        return [g.title, target.toLocaleString(), current.toLocaleString(), pct];
                    }),
                    headColor: [6, 182, 212]
                });

                // 8. Recurring Commitments
                renderSection({
                    title: 'Recurring Payment Commitments',
                    head: [['Subscription', 'Cycle Day', 'Status', 'Current Amount (INR)']],
                    body: recurring.map(r => [r.name, `Day ${r.billingDay}`, r.status, Number(r.amount || 0).toLocaleString()]),
                    headColor: [245, 158, 11],
                    theme: 'grid'
                });

                // 9. Related Administrative Tasks
                renderSection({
                    title: 'Related Administrative Tasks',
                    head: [['Objective Title', 'Status', 'Logged On']],
                    body: tasks.map(t => [t.title, t.completed ? 'COMPLETED' : 'PENDING', new Date(t.createdAt).toLocaleDateString()]),
                    headColor: [100, 116, 139]
                });
            }

            // 10. Full Transaction Audit Trail
            if (filteredExpenses.length > 0) {
                renderSection({
                    title: 'Full Transaction Audit Trail',
                    head: [['Date', 'Title', 'Category', 'Account', 'Amount']],
                    body: filteredExpenses.map(e => [
                        new Date(e.date).toLocaleDateString(),
                        e.title,
                        normalizeCategory(e.category),
                        e.account?.name || 'General',
                        `INR ${Number(e.amount || 0).toLocaleString()}`
                    ]),
                    headColor: primaryColor,
                    theme: 'grid',
                    styles: { fontSize: 8 }
                });
            }

            if (!allCategoriesSelected && emptySelectedCategories.length > 0) {
                if (currentY > PAGE_BOTTOM_LIMIT) {
                    doc.addPage();
                    currentY = 20;
                }
                if (filteredExpenses.length === 0) {
                    doc.setFontSize(14);
                    doc.setTextColor(30, 41, 59);
                    doc.setFont('helvetica', 'bold');
                    doc.text('Full Transaction Audit Trail', 14, currentY);
                    currentY += 7;
                }
                doc.setFontSize(10);
                doc.setTextColor(100, 116, 139);
                doc.setFont('helvetica', 'normal');
                const emptyMsg = emptySelectedCategories.length === 1
                    ? `Notice: "${emptySelectedCategories[0]}" doesn't have any expenses in the selected date range.`
                    : `Notice: The following selected categories don't have any expenses in this period: ${emptySelectedCategories.join(', ')}.`;
                const wrapped = doc.splitTextToSize(emptyMsg, 182);
                doc.text(wrapped, 14, currentY);
            }

            doc.save(`Complete_Audit_Statement_${new Date().toISOString().split('T')[0]}.pdf`);
            setIsGenerating(false);
            setIsComplete(true);
        } catch (error: any) {
            console.error('PDF Generation Error:', error);
            setErrorMessage(error.message || 'Failed to generate report.');
            setIsGenerating(false);
        }
    };

    return (
        <div 
            onClick={() => {
                if (!isComplete) onClose();
            }}
            style={{
                position: 'fixed',
                top: 0, left: 0, right: 0, bottom: 0,
                background: 'rgba(0,0,0,0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 3000,
                backdropFilter: 'blur(4px)',
            }}
        >
            <div 
                onClick={(e) => e.stopPropagation()}
                style={{
                background: 'white',
                borderRadius: '12px',
                width: '100%',
                maxWidth: '650px',
                padding: '2rem',
                position: 'relative',
                boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
            }}>
                {/* Header */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '2rem',
                    gap: '1rem',
                }}>
                    <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '800', color: '#1e293b' }}>
                        Custom Report Builder
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close modal"
                        style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#94a3b8',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '4px',
                        }}
                    >
                        <X size={24} />
                    </button>
                </div>

                {!isComplete ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        {/* Report Period Preset Dropdown */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <label style={{ fontSize: '1rem', fontWeight: '700', color: '#1e293b' }}>Report Period</label>
                            <ModernSelect
                                value={reportPeriod}
                                options={REPORT_PERIOD_OPTIONS}
                                onChange={handlePeriodChange}
                                placeholder="Custom Date Range"
                                triggerStyle={{
                                    minHeight: '52px',
                                    padding: '0 1rem',
                                    borderWidth: '2px',
                                    borderRadius: '8px',
                                    fontSize: '1rem',
                                }}
                                menuStyle={{
                                    zIndex: 3010,
                                    maxHeight: '240px',
                                }}
                            />
                        </div>

                        {/* Date Range Section */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <label style={{ fontSize: '1rem', fontWeight: '700', color: '#1e293b' }}>Date Range</label>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <DatePicker 
                                    label="Start" 
                                    value={startDate} 
                                    isActive={true} 
                                    onChange={(date) => {
                                        setReportPeriod('custom');
                                        setStartDate(date);
                                    }} 
                                />
                                <DatePicker 
                                    label="End" 
                                    value={endDate} 
                                    isActive={false} 
                                    onChange={(date) => {
                                        setReportPeriod('custom');
                                        setEndDate(date);
                                    }} 
                                />
                            </div>
                        </div>

                        {/* Categories Section - Modern Dropdown */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <label style={{ fontSize: '1rem', fontWeight: '700', color: '#1e293b' }}>Categories</label>
                            <div ref={categoryDropdownRef} style={{ position: 'relative' }}>
                                <div 
                                    onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                                    className="modern-select"
                                    style={{ 
                                        padding: '1rem', 
                                        background: 'white', 
                                        border: '2px solid #e2e8f0', 
                                        borderRadius: '8px',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        cursor: 'pointer',
                                        minHeight: '52px'
                                    }}
                                >
                                    <span style={{ color: selectedCategories.length === availableCategories.length ? '#1e293b' : '#6366f1', fontWeight: '600', fontSize: '1rem' }}>
                                        {selectedCategories.length === availableCategories.length 
                                            ? 'All Categories' 
                                            : selectedCategories.length === 0
                                                ? 'Select Categories'
                                                : selectedCategories.length === 1
                                                    ? selectedCategories[0]
                                                    : `${selectedCategories.length} Categories Selected`}
                                    </span>
                                </div>

                                {isCategoryOpen && (
                                    <div style={{
                                        position: 'absolute',
                                        bottom: '100%',
                                        left: 0,
                                        right: 0,
                                        marginBottom: '10px',
                                        background: 'white',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '12px',
                                        boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
                                        zIndex: 3001,
                                        padding: '1.1rem 1.25rem',
                                        maxHeight: '320px',
                                        overflowY: 'auto'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', paddingBottom: '0.6rem', borderBottom: '1px solid #f1f5f9' }}>
                                            <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#64748b' }}>
                                                {selectedCategories.length} of {availableCategories.length} selected
                                            </span>
                                            <div style={{ display: 'flex', gap: '10px' }}>
                                                <button
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); setSelectedCategories(availableCategories); }}
                                                    style={{ border: 'none', background: 'none', color: '#2563eb', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}
                                                >
                                                    Select All
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); setSelectedCategories([]); }}
                                                    style={{ border: 'none', background: 'none', color: '#64748b', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer' }}
                                                >
                                                    Clear
                                                </button>
                                            </div>
                                        </div>
                                        <div style={{
                                            display: 'grid',
                                            gridTemplateColumns: '1fr 1fr',
                                            gap: '8px'
                                        }}>
                                            {availableCategories.map(cat => {
                                                const isSelected = selectedCategories.includes(cat);
                                                return (
                                                    <button
                                                        type="button"
                                                        key={cat}
                                                        onClick={(e) => { e.stopPropagation(); toggleCategory(cat); }}
                                                        style={{
                                                            padding: '10px',
                                                            borderRadius: '6px',
                                                            border: 'none',
                                                            background: isSelected ? '#f5f3ff' : 'transparent',
                                                            color: isSelected ? '#6366f1' : '#1e293b',
                                                            textAlign: 'left',
                                                            fontSize: '0.9rem',
                                                            fontWeight: isSelected ? '700' : '500',
                                                            cursor: 'pointer',
                                                            transition: 'all 0.2s'
                                                        }}
                                                    >
                                                        {isSelected && '✓ '} {cat}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {errorMessage && (
                            <div style={{ 
                                padding: '1rem', 
                                background: '#fef2f2', 
                                border: '1px solid #fecaca', 
                                borderRadius: '8px', 
                                color: '#b91c1c', 
                                fontSize: '0.9rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}>
                                <AlertCircle size={18} />
                                <span>{errorMessage}</span>
                            </div>
                        )}

                        {/* Export Button */}
                        <div style={{ marginTop: '0.5rem' }}>
                            <button
                                type="button"
                                onClick={generatePDF}
                                disabled={isGenerating}
                                className="btn-premium-shine"
                                style={{
                                    width: '100%',
                                    padding: '1.1rem 1.5rem',
                                    borderRadius: '10px',
                                    fontSize: '1.15rem',
                                    gap: '10px',
                                }}
                            >
                                {isGenerating ? (
                                    <div className="spinner-small" />
                                ) : (
                                    <>
                                        <Download size={22} />
                                        <span>Export to PDF</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div style={{ padding: '2rem 0', textAlign: 'center' }}>
                        <h3 style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '10px',
                            fontSize: '1.5rem',
                            fontWeight: '800',
                            color: '#1e293b',
                            margin: '0 0 0.5rem'
                        }}>
                            <Download size={24} style={{ color: '#2563eb', flexShrink: 0 }} />
                            <span>Report Exported!</span>
                        </h3>
                        <p style={{ color: '#64748b', fontSize: '1rem', margin: 0 }}>Your custom financial PDF is ready.</p>
                    </div>
                )}
            </div>
            
            <style>{`
                .spinner-small {
                    width: 24px;
                    height: 24px;
                    border: 3px solid rgba(255,255,255,0.3);
                    border-radius: 50%;
                    border-top-color: #fff;
                    animation: spin 0.8s linear infinite;
                }
                @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};
