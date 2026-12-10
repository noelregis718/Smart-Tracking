import { useState, useEffect } from 'react';
import { Card } from '../Card';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';

interface Goal {
    id: string;
    title: string;
    targetAmount: number;
    currentAmount: number;
    color: string;
}

export const SavingsGoalsCard = () => {
    useAuth();
    const [goals, setGoals] = useState<Goal[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchGoals = async () => {
        try {
            const res = await api.get('/goals');
            setGoals(res.data);
        } catch (error) {
            console.error('Failed to fetch goals for dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGoals();
    }, []);

    const chartData = goals.slice(0, 6).map(goal => ({
        id: goal.id,
        name: goal.title,
        value: goal.targetAmount > 0 ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100)) : 0,
        fill: goal.color || '#2563eb',
        displayAmount: goal.targetAmount
    }));

    // Auto-fit concentric semi-circle geometry so arcs never clip regardless of goal count
    const count = chartData.length;
    const svgWidth = 320;
    const cx = svgWidth / 2;
    const sidePadding = 16;
    const topPadding = 16;
    const bottomPadding = 12;
    const outerEdgeRadius = cx - sidePadding;

    const strokeWidth = count <= 2 ? 14 : count === 3 ? 13 : count === 4 ? 12 : count === 5 ? 10 : 9;
    const ringGap = count <= 3 ? 10 : count === 4 ? 9 : count === 5 ? 7 : 6;
    const step = strokeWidth + ringGap;

    const maxCenterRadius = outerEdgeRadius - strokeWidth / 2;
    const rawMinRadius = maxCenterRadius - Math.max(0, count - 1) * step;
    const minCenterRadius = count > 1 && rawMinRadius < 42
        ? 42
        : rawMinRadius;
    const effectiveStep = count > 1 ? (maxCenterRadius - minCenterRadius) / (count - 1) : 0;

    const cy = outerEdgeRadius + topPadding;
    const svgHeight = Math.ceil(cy + strokeWidth / 2 + bottomPadding);

    if (loading) return <Card style={{ padding: '1.5rem', background: 'white', minHeight: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading goals...</Card>;

    return (
        <Card style={{ padding: '1.5rem', background: 'white', height: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h2 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#1e293b', margin: 0 }}>Goals</h2>
            </div>

            {goals.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b', fontSize: '0.875rem' }}>
                    No active goals. Start saving today!
                </div>
            ) : (
                <>
                    <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        gap: '1.25rem',
                        minHeight: '175px'
                    }}>
                        <div style={{
                            flex: '1.15 1 185px',
                            minWidth: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <svg
                                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                                style={{ width: '100%', maxWidth: '300px', height: 'auto', display: 'block', overflow: 'visible' }}
                                preserveAspectRatio="xMidYMid meet"
                            >
                                {chartData.map((goal, index) => {
                                    const r = minCenterRadius + index * effectiveStep;
                                    const arcLength = Math.PI * r;
                                    const dashOffset = arcLength * (1 - goal.value / 100);
                                    const d = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
                                    return (
                                        <g key={goal.id}>
                                            <path
                                                d={d}
                                                fill="none"
                                                stroke="#f1f5f9"
                                                strokeWidth={strokeWidth}
                                                strokeLinecap="round"
                                            />
                                            {goal.value > 0 && (
                                                <path
                                                    d={d}
                                                    fill="none"
                                                    stroke={goal.fill}
                                                    strokeWidth={strokeWidth}
                                                    strokeLinecap="round"
                                                    strokeDasharray={arcLength}
                                                    strokeDashoffset={dashOffset}
                                                    style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                                                />
                                            )}
                                        </g>
                                    );
                                })}
                            </svg>
                        </div>

                        <div style={{
                            flex: '1 1 155px',
                            minWidth: 0,
                            display: 'grid',
                            gridTemplateColumns: count === 1 ? '1fr' : 'repeat(2, minmax(0, 1fr))',
                            gap: '1rem 1.25rem'
                        }}>
                            {chartData.map((goal) => (
                                <div key={goal.id} style={{ minWidth: 0 }}>
                                    <div style={{
                                        fontSize: '0.8125rem',
                                        color: '#64748b',
                                        marginBottom: '2px',
                                        lineHeight: 1.3,
                                        overflowWrap: 'anywhere'
                                    }}>
                                        {goal.name}
                                    </div>
                                    <div style={{ fontSize: '0.9375rem', fontWeight: '700', color: '#1e293b' }}>
                                        ₹{goal.displayAmount.toLocaleString()}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: `repeat(${Math.min(count, 4)}, minmax(0, 1fr))`,
                        gap: '0.75rem 1rem',
                        marginTop: '1.5rem',
                        paddingTop: '1.25rem',
                        borderTop: '1px solid #f1f5f9'
                    }}>
                        {chartData.map((goal) => (
                            <div key={goal.id} style={{ minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                                    <div style={{ width: '6px', height: '6px', borderRadius: '2px', background: goal.fill, flexShrink: 0 }}></div>
                                    <span style={{
                                        fontSize: '0.75rem',
                                        color: '#64748b',
                                        fontWeight: '500',
                                        lineHeight: 1.25,
                                        overflowWrap: 'anywhere'
                                    }}>
                                        {goal.name}
                                    </span>
                                </div>
                                <div style={{ fontSize: '1rem', fontWeight: '700', color: '#1e293b' }}>{goal.value}%</div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </Card>
    );
};
