import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ConfirmDeleteModalProps {
    isOpen: boolean;
    title?: string;
    message: string;
    confirmLabel?: string;
    isDeleting?: boolean;
    errorMessage?: string | null;
    onConfirm: () => void | Promise<void>;
    onCancel: () => void;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
    isOpen,
    title = 'Confirm Delete',
    message,
    confirmLabel = 'Delete',
    isDeleting = false,
    errorMessage = null,
    onConfirm,
    onCancel,
}) => {
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !isDeleting) {
                onCancel();
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, isDeleting, onCancel]);

    if (!isOpen) return null;

    return (
        <div
            onClick={() => !isDeleting && onCancel()}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(15, 23, 42, 0.45)',
                backdropFilter: 'blur(4px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 4000,
                padding: '20px',
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    background: 'white',
                    width: '100%',
                    maxWidth: '420px',
                    borderRadius: '8px',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.12), 0 10px 10px -5px rgba(0, 0, 0, 0.06)',
                    overflow: 'hidden',
                }}
            >
                <div
                    style={{
                        padding: '1.25rem 1.5rem',
                        borderBottom: '1px solid #f1f5f9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                >
                    <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#1e293b' }}>
                        {title}
                    </h3>
                    <button
                        type="button"
                        disabled={isDeleting}
                        onClick={onCancel}
                        style={{
                            border: 'none',
                            background: 'none',
                            color: '#94a3b8',
                            cursor: isDeleting ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            padding: '4px',
                        }}
                    >
                        <X size={18} />
                    </button>
                </div>

                <div style={{ padding: '1.25rem 1.5rem' }}>
                    <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.5, color: '#475569' }}>
                        {message}
                    </p>
                    {errorMessage && (
                        <div
                            style={{
                                marginTop: '0.9rem',
                                padding: '0.65rem 0.85rem',
                                borderRadius: '6px',
                                backgroundColor: '#fef2f2',
                                border: '1px solid #fecaca',
                                color: '#b91c1c',
                                fontSize: '0.82rem',
                            }}
                        >
                            {errorMessage}
                        </div>
                    )}
                </div>

                <div
                    style={{
                        padding: '1rem 1.5rem',
                        background: '#f8fafc',
                        borderTop: '1px solid #f1f5f9',
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: '10px',
                    }}
                >
                    <button
                        type="button"
                        disabled={isDeleting}
                        onClick={onCancel}
                        style={{
                            padding: '0.55rem 1.15rem',
                            borderRadius: '6px',
                            border: '1px solid #e2e8f0',
                            background: 'white',
                            color: '#475569',
                            fontSize: '0.875rem',
                            fontWeight: 600,
                            cursor: isDeleting ? 'not-allowed' : 'pointer',
                        }}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        disabled={isDeleting}
                        onClick={onConfirm}
                        style={{
                            padding: '0.55rem 1.25rem',
                            borderRadius: '6px',
                            border: 'none',
                            background: isDeleting ? '#fca5a5' : '#ef4444',
                            color: 'white',
                            fontSize: '0.875rem',
                            fontWeight: 600,
                            cursor: isDeleting ? 'not-allowed' : 'pointer',
                            transition: 'background 0.2s',
                        }}
                        onMouseEnter={(e) => {
                            if (!isDeleting) e.currentTarget.style.background = '#dc2626';
                        }}
                        onMouseLeave={(e) => {
                            if (!isDeleting) e.currentTarget.style.background = '#ef4444';
                        }}
                    >
                        {isDeleting ? 'Deleting...' : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};
