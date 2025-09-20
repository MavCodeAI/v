
export interface Item {
    id: string;
    name: string;
    description: string;
    price: number;
    stock: number;
}

export enum PartyType {
    CUSTOMER = 'CUSTOMER',
    SUPPLIER = 'SUPPLIER',
}

export interface Party {
    id: string;
    name: string;
    type: PartyType;
    email: string;
    phone: string;
}

export enum OrderStatus {
    PENDING = 'PENDING',
    COMPLETED = 'COMPLETED',
    CANCELLED = 'CANCELLED',
}

export interface Order {
    id: string;
    orderNumber: string;
    partyId: string; // links to a Party
    date: string; // YYYY-MM-DD
    dueDate: string; // YYYY-MM-DD
    amount: number;
    status: OrderStatus;
}

// Fix: Add missing Transaction, TransactionType, Invoice, and InvoiceStatus types to fix import errors.
export enum TransactionType {
    INCOME = 'INCOME',
    EXPENSE = 'EXPENSE',
}

export interface Transaction {
    id: string;
    description: string;
    amount: number;
    category: string;
    date: string; // YYYY-MM-DD
    type: TransactionType;
}

export enum InvoiceStatus {
    DUE = 'DUE',
    PAID = 'PAID',
    OVERDUE = 'OVERDUE',
}

export interface Invoice {
    id: string;
    client: string;
    invoiceNumber: string;
    amount: number;
    issueDate: string; // YYYY-MM-DD
    dueDate: string; // YYYY-MM-DD
    status: InvoiceStatus;
}


export type Page = 'dashboard' | 'reports' | 'items' | 'parties' | 'orders' | 'settings';