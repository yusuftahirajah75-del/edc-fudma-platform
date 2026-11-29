import { v4 as uuidv4 } from 'uuid';

export function generateReference(prefix: string): string {
  const year = new Date().getFullYear();
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
  const timePart = Date.now().toString().slice(-4);
  return `${prefix}-${year}-${randomPart}${timePart}`;
}

export function generateOrderNumber(): string {
  return generateReference('ORD');
}

export function generateQuotationNumber(): string {
  return generateReference('QUO');
}

export function generateCustomRequestReference(): string {
  return generateReference('COR');
}

export function generateServiceRequestReference(): string {
  return generateReference('SRV');
}

export function generatePaymentReference(): string {
  return `PAY-${Date.now()}-${uuidv4().substring(0, 8).toUpperCase()}`;
}

export function generateAppointmentReference(): string {
  return generateReference('APT');
}

export function generateTicketNumber(): string {
  return generateReference('TKT');
}

export function generateTrackingCode(): string {
  return `TRK-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
}

