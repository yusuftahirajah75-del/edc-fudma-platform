export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  CENTER_ADMIN = 'CENTER_ADMIN',
  UNIT_MANAGER = 'UNIT_MANAGER',
  SALES_MANAGER = 'SALES_MANAGER',
  FINANCE_OFFICER = 'FINANCE_OFFICER',
  PRODUCTION_STAFF = 'PRODUCTION_STAFF',
  CUSTOMER_SUPPORT = 'CUSTOMER_SUPPORT',
  CUSTOMER = 'CUSTOMER',
}

export enum CustomerType {
  STUDENT = 'STUDENT',
  STAFF = 'STAFF',
  ALUMNI = 'ALUMNI',
  EXTERNAL_ORGANIZATION = 'EXTERNAL_ORGANIZATION',
  GENERAL_PUBLIC = 'GENERAL_PUBLIC',
  PUBLIC = 'PUBLIC',
  CORPORATE = 'CORPORATE',
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  fullName: string;
  phoneNumber?: string;
  customerType: CustomerType | string;
  matricOrRegNumber?: string;
  department?: string;
  faculty?: string;
  address?: string;
}

export interface CustomerProfile {
  id: string;
  userId: string;
  matricOrRegNumber?: string | null;
  customerType: CustomerType;
  department?: string | null;
  faculty?: string | null;
  address?: string | null;
  city?: string;
  state?: string;
}

export interface StaffUnitAssignment {
  id: string;
  staffProfileId: string;
  unitId: string;
  unitRole: string;
  isPrimary: boolean;
  unit?: Unit;
}

export interface StaffProfile {
  id: string;
  userId: string;
  staffNumber: string;
  designation: string;
  department: string;
  isSuspended: boolean;
  unitAssignments?: StaffUnitAssignment[];
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string | null;
  role: UserRole;
  isActive: boolean;
  isVerified?: boolean;
  customerProfile?: CustomerProfile | null;
  staffProfile?: StaffProfile | null;
  createdAt: string;
}

export type UnitCode =
  | 'TAILORING'
  | 'BAKERY'
  | 'HAIR_MAKING'
  | 'PRINTING'
  | 'PASSPORT'
  | 'SHOE_BAG'
  | 'BEDDING'
  | string;

export interface Unit {
  id: string;
  code: UnitCode;
  name: string;
  slug: string;
  description: string;
  slogan?: string | null;
  iconUrl?: string | null;
  bannerUrl?: string | null;
  isActive: boolean;
  supportsAppointments?: boolean;
  supportsCustomOrders?: boolean;
  allowsAppointments?: boolean;
  allowsCustomOrders?: boolean;
  location?: string | null;
  locationDetails?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  categories?: Category[];
  products?: Product[];
  _count?: {
    products?: number;
    orders?: number;
    customOrderRequests?: number;
  };
}

export interface Category {
  id: string;
  unitId: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  isActive: boolean;
  sortOrder: number;
  unit?: Unit;
}

export interface ProductImage {
  id?: string;
  productId?: string;
  url: string;
  altText?: string | null;
  isPrimary: boolean;
  sortOrder?: number;
}

export interface ProductVariant {
  id: string;
  productId?: string;
  sku: string;
  name: string;
  size?: string | null;
  color?: string | null;
  material?: string | null;
  price?: number | string;
  additionalPrice?: number | string;
  isAvailable?: boolean;
}

export interface Inventory {
  id?: string;
  productId?: string;
  quantityOnHand: number;
  reservedQuantity?: number;
  lowStockThreshold?: number;
  isTracked?: boolean;
}

export interface Product {
  id: string;
  unitId: string;
  categoryId?: string | null;
  name: string;
  slug: string;
  sku: string;
  shortDescription?: string | null;
  description: string;
  basePrice: number | string;
  discountPrice?: number | string | null;
  isQuotationOnly: boolean;
  isAvailable?: boolean;
  isFeatured?: boolean;
  preparationTimeDays: number;
  customizationInstructions?: string | null;
  publicationStatus?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  unit: Unit;
  category?: Category | null;
  images: ProductImage[];
  variants: ProductVariant[];
  inventory?: Inventory | null;
  createdAt: string;
}

export interface CartItem {
  id: string;
  cartId?: string;
  productId: string;
  variantId?: string | null;
  quantity: number;
  unitPrice: number;
  subtotal?: number;
  totalPrice?: number;
  customizationNotes?: string | null;
  product?: Product;
  variant?: ProductVariant | null;
}

export interface Cart {
  id: string;
  userId?: string;
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  currency?: string;
}

export type CustomRequestStatus =
  | 'PENDING_REVIEW'
  | 'UNDER_REVIEW'
  | 'QUOTATION_ISSUED'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'CANCELLED'
  | string;

export interface CustomOrderRequest {
  id: string;
  referenceNumber?: string;
  reference?: string;
  customerId: string;
  unitId: string;
  requestType: string;
  title: string;
  description: string;
  quantity: number;
  specifications: Record<string, any>;
  preferredCompletionDate?: string | null;
  referenceImageUrls?: string[];
  status: CustomRequestStatus;
  staffNotes?: string | null;
  reviewedById?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  unit?: Unit;
  customer?: User;
  user?: User;
  quotations?: Quotation[];
}

export type QuotationStatus = 'DRAFT' | 'SENT' | 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED' | string;

export interface QuotationItem {
  id: string;
  quotationId?: string;
  description: string;
  quantity: number;
  unitPrice: number | string;
  subtotal?: number | string;
  totalPrice?: number | string;
}

export interface Quotation {
  id: string;
  quotationNumber: string;
  customRequestId?: string | null;
  customerId: string;
  unitId: string;
  preparedById?: string;
  subtotal?: number | string;
  subtotalAmount?: number | string;
  discountAmount?: number | string;
  deliveryFee?: number | string;
  totalAmount: number | string;
  validUntil: string;
  status: QuotationStatus;
  customerNote?: string | null;
  termsAndConditions?: string | null;
  rejectionReason?: string | null;
  acceptedAt?: string | null;
  createdAt: string;
  items: QuotationItem[];
  unit?: Unit;
  customer?: User;
  user?: User;
  order?: { id: string; orderNumber: string; status: OrderStatus } | null;
}

export type OrderStatus =
  | 'PENDING'
  | 'DRAFT'
  | 'SUBMITTED'
  | 'AWAITING_REVIEW'
  | 'QUOTATION_SENT'
  | 'AWAITING_PAYMENT'
  | 'PAYMENT_PENDING'
  | 'PAYMENT_SUBMITTED'
  | 'PAID'
  | 'PROCESSING'
  | 'IN_PRODUCTION'
  | 'AWAITING_CUSTOMER_INFORMATION'
  | 'AWAITING_DESIGN_APPROVAL'
  | 'READY_FOR_PICKUP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REFUND_PENDING'
  | 'REFUNDED'
  | 'DISPUTED'
  | string;

export type FulfillmentType =
  | 'PICKUP'
  | 'CAMPUS_DELIVERY'
  | 'HOME_DELIVERY'
  | 'STATEWIDE_DELIVERY'
  | 'NATIONWIDE_COURIER'
  | string;

export interface OrderItem {
  id: string;
  orderId: string;
  productId?: string | null;
  variantId?: string | null;
  productName?: string;
  variantName?: string | null;
  quantity: number;
  unitPrice: number | string;
  subtotal?: number | string;
  totalPrice?: number | string;
  customizationNotes?: string | null;
  customizationDetails?: Record<string, any> | null;
  product?: Product | null;
  variant?: ProductVariant | null;
}

export interface OrderStatusHistory {
  id: string;
  previousStatus?: OrderStatus | null;
  newStatus: OrderStatus;
  changedById?: string | null;
  changedBy?: { fullName: string } | null;
  reason?: string | null;
  customerMessage?: string | null;
  createdAt: string;
}

export interface ProductionUpdate {
  id: string;
  orderId: string;
  stage: string;
  description: string;
  progressPercentage: number;
  photoUrls?: string[];
  recordedById?: string;
  recordedBy?: { fullName: string };
  createdAt: string;
}

export interface DesignProof {
  id: string;
  orderId?: string | null;
  customRequestId?: string | null;
  proofNumber?: number;
  fileUrl: string;
  fileType: string;
  version: number;
  notes?: string | null;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED' | string;
  feedback?: string | null;
  uploadedBy?: { fullName: string };
  approvedAt?: string | null;
  createdAt: string;
}

export type PaymentMethod = 'PAYSTACK' | 'BANK_TRANSFER' | 'CASH_ON_PICKUP' | 'POS_ON_PICKUP' | string;
export type PaymentStatus = 'PENDING' | 'SUCCESSFUL' | 'FAILED' | 'REFUNDED' | 'DISPUTED' | string;

export interface Payment {
  id: string;
  orderId: string;
  paymentReference: string;
  paystackReference?: string | null;
  paymentMethod: string;
  amount: number | string;
  currency: string;
  status: string;
  channel?: string | null;
  paidAt?: string | null;
  verifiedAt?: string | null;
  bankTransferProofUrl?: string | null;
  bankTransferNotes?: string | null;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  unitId?: string | null;
  quotationId?: string | null;
  status: OrderStatus;
  fulfillmentType: FulfillmentType;
  subtotal?: number | string;
  subtotalAmount?: number | string;
  discountAmount?: number | string;
  deliveryFee?: number | string;
  totalAmount: number | string;
  deliveryAddress?: string | null;
  deliveryRecipientName?: string | null;
  deliveryRecipientPhone?: string | null;
  specialInstructions?: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  payments?: Payment[];
  statusHistory?: OrderStatusHistory[];
  productionUpdates?: ProductionUpdate[];
  designProofs?: DesignProof[];
  unit?: Unit | null;
  customer?: User;
  user?: User;
}

export interface Appointment {
  id: string;
  reference?: string;
  customerId?: string;
  unitId: string;
  serviceType: string;
  preferredDate?: string;
  preferredTimeSlot?: string;
  scheduledAt?: string;
  durationMinutes?: number;
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'RESCHEDULED' | 'NO_SHOW' | string;
  notes?: string | null;
  staffNotes?: string | null;
  unit?: Unit;
  customer?: User;
}

export interface SupportMessage {
  id: string;
  ticketId: string;
  senderId?: string;
  senderType?: 'CUSTOMER' | 'STAFF' | string;
  message: string;
  attachmentUrl?: string | null;
  isStaffReply?: boolean;
  createdAt: string;
  sender?: { fullName: string; role: UserRole };
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  customerId?: string;
  subject: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' | string;
  status: 'OPEN' | 'IN_PROGRESS' | 'WAITING_ON_CUSTOMER' | 'RESOLVED' | 'CLOSED' | string;
  category: string;
  createdAt: string;
  updatedAt: string;
  messages?: SupportMessage[];
  customer?: User;
  user?: User;
}

export interface AnalyticsOverview {
  totalRevenue: number;
  totalOrders: number;
  inProductionOrders: number;
  pendingCustomRequests: number;
  pendingOrders: number;
}

export interface UnitRevenue {
  unitId: string;
  unitCode: string;
  unitName: string;
  revenue: number;
  orderCount: number;
}

export interface OrderTrackingDetails {
  orderNumber: string;
  status: string;
  createdAt: string;
  totalAmount: number;
  fulfillmentType: string;
  itemsCount: number;
  productionUpdates?: ProductionUpdate[];
}

export interface PaymentInitializationResult {
  paymentReference: string;
  authorizationUrl: string;
  amount: number;
  currency: string;
}

export interface Refund {
  id: string;
  paymentId: string;
  amount: number;
  reason: string;
  status: string;
}

export interface UploadedFileResponse {
  url: string;
  storageKey: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
    [key: string]: any;
  };
  errors?: Array<{ field: string; message: string }>;
}
