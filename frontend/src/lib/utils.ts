import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { OrderStatus, PaymentStatus, CustomRequestStatus, QuotationStatus } from '../types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNGN(amount: number | string | undefined | null): string {
  if (amount === undefined || amount === null) return '₦0.00';
  const numeric = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(numeric)) return '₦0.00';
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(numeric);
}

export function formatDate(dateString: string | undefined | null): string {
  if (!dateString) return '-';
  try {
    return new Intl.DateTimeFormat('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(new Date(dateString));
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString: string | undefined | null): string {
  if (!dateString) return '-';
  try {
    return new Intl.DateTimeFormat('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(dateString));
  } catch {
    return dateString;
  }
}

export function getOrderStatusBadgeVariant(status: string): 'default' | 'success' | 'warning' | 'danger' | 'info' | 'gold' {
  switch (status) {
    case 'PAID':
    case 'COMPLETED':
    case 'DELIVERED':
      return 'success';
    case 'IN_PRODUCTION':
    case 'PROCESSING':
    case 'OUT_FOR_DELIVERY':
    case 'READY_FOR_PICKUP':
      return 'info';
    case 'AWAITING_PAYMENT':
    case 'PAYMENT_PENDING':
    case 'PAYMENT_SUBMITTED':
      return 'warning';
    case 'CANCELLED':
    case 'REJECTED':
      return 'danger';
    default:
      return 'default';
  }
}

export function getOrderStatusBadge(status: OrderStatus): { label: string; className: string } {
  switch (status) {
    case 'PAID':
    case 'COMPLETED':
    case 'DELIVERED':
      return { label: status.replace(/_/g, ' '), className: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    case 'PROCESSING':
    case 'OUT_FOR_DELIVERY':
    case 'READY_FOR_PICKUP':
      return { label: status.replace(/_/g, ' '), className: 'bg-blue-100 text-blue-800 border-blue-200' };
    case 'AWAITING_PAYMENT':
    case 'PAYMENT_PENDING':
    case 'QUOTATION_SENT':
    case 'AWAITING_DESIGN_APPROVAL':
    case 'AWAITING_CUSTOMER_INFORMATION':
      return { label: status.replace(/_/g, ' '), className: 'bg-amber-100 text-amber-800 border-amber-200' };
    case 'CANCELLED':
    case 'REFUNDED':
    case 'DISPUTED':
      return { label: status.replace(/_/g, ' '), className: 'bg-rose-100 text-rose-800 border-rose-200' };
    default:
      return { label: status.replace(/_/g, ' '), className: 'bg-slate-100 text-slate-800 border-slate-200' };
  }
}

export function getPaymentStatusBadge(status: PaymentStatus): { label: string; className: string } {
  switch (status) {
    case 'SUCCESSFUL':
      return { label: 'SUCCESSFUL', className: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    case 'PENDING':
      return { label: 'PENDING', className: 'bg-amber-100 text-amber-800 border-amber-200' };
    case 'FAILED':
      return { label: 'FAILED', className: 'bg-rose-100 text-rose-800 border-rose-200' };
    case 'REFUNDED':
      return { label: 'REFUNDED', className: 'bg-purple-100 text-purple-800 border-purple-200' };
    default:
      return { label: status, className: 'bg-slate-100 text-slate-800 border-slate-200' };
  }
}

export function getCustomRequestBadge(status: CustomRequestStatus): { label: string; className: string } {
  switch (status) {
    case 'ACCEPTED':
      return { label: 'ACCEPTED', className: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    case 'QUOTATION_ISSUED':
      return { label: 'QUOTATION READY', className: 'bg-blue-100 text-blue-800 border-blue-200' };
    case 'UNDER_REVIEW':
      return { label: 'UNDER REVIEW', className: 'bg-purple-100 text-purple-800 border-purple-200' };
    case 'PENDING_REVIEW':
      return { label: 'PENDING REVIEW', className: 'bg-amber-100 text-amber-800 border-amber-200' };
    case 'REJECTED':
    case 'CANCELLED':
      return { label: status, className: 'bg-rose-100 text-rose-800 border-rose-200' };
    default:
      return { label: status, className: 'bg-slate-100 text-slate-800 border-slate-200' };
  }
}

export function getQuotationBadge(status: QuotationStatus): { label: string; className: string } {
  switch (status) {
    case 'ACCEPTED':
      return { label: 'ACCEPTED', className: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    case 'SENT':
      return { label: 'READY FOR REVIEW', className: 'bg-blue-100 text-blue-800 border-blue-200' };
    case 'EXPIRED':
      return { label: 'EXPIRED', className: 'bg-slate-100 text-slate-800 border-slate-200' };
    case 'REJECTED':
      return { label: 'REJECTED', className: 'bg-rose-100 text-rose-800 border-rose-200' };
    default:
      return { label: status, className: 'bg-slate-100 text-slate-800 border-slate-200' };
  }
}
