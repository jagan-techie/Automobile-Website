import mongoose from 'mongoose';
import { SiteSettings } from '../models/SiteSettings.js';
import { Order } from '../models/Order.js';
import { Quotation } from '../models/Quotation.js';
import { Enquiry } from '../models/Enquiry.js';
import { Notification } from '../models/Notification.js';
import { Product } from '../models/Product.js';
import { IUser } from '../models/User.js';
import { generateReference } from '../services/pricingService.js';
import {
  searchProducts,
  getProductDetails,
  checkVehicleCompatibility,
  getRelatedProducts,
} from './pandu.productSearch.js';
import { checkInventory, checkProductPrice } from './pandu.inventory.js';
import { searchKnowledgeBase } from './pandu.retrieval.js';

export interface PanduToolContext {
  user?: IUser | null;
  sessionId: string;
}

function normalizePhoneTail(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  return digits.length >= 6 ? digits.slice(-6) : digits;
}

// ==========================================
// LIVE BUSINESS PROFILE (SiteSettings)
// ==========================================

export async function getShopInfo() {
  const s = await SiteSettings.findOne({ key: 'primary' }).lean();
  const fullAddressParts = [s?.address, s?.city, s?.state, s?.postalCode, s?.country].filter(Boolean);
  return {
    businessName: s?.businessName || 'Royal Manoj Agencies',
    ownerName: s?.ownerName || 'B. Manoj',
    tagline: s?.tagline || 'Mahindra Bolero, Eicher & Heavy Commercial Vehicle Spare Parts',
    phone: s?.phone || '+91 9392887883',
    whatsappNumber: s?.whatsappNumber || '919392887883',
    whatsappCommunityUrl: s?.whatsappCommunityUrl || '',
    email: s?.email || 'manojagencies.9392@gmail.com',
    address: fullAddressParts.join(', ') || 'Not explicitly listed — use Google Maps pin below.',
    locationLabel: s?.locationLabel || 'Royal Manoj Agencies',
    coordinates:
      s?.latitude != null && s?.longitude != null
        ? `${s.latitude}, ${s.longitude}`
        : '14.6875583, 77.5839824',
    googleMapsUrl: s?.googleMapsUrl || 'https://maps.app.goo.gl/VkHfWBMWoMkRbAf89',
    workingHours: s?.workingHours || 'Not configured yet — please call or WhatsApp to confirm shop timings.',
  };
}

// ==========================================
// ORDER & QUOTATION TRACKING (Privacy Protected)
// ==========================================

export async function trackOrderOrQuotation(
  referenceNumber: string,
  contactVerifier: string,
  user?: IUser | null
) {
  const ref = (referenceNumber || '').trim().toUpperCase();
  if (!ref) {
    return { found: false, needsContact: false, message: 'Please provide your order or quotation reference number.' };
  }

  const order = await Order.findOne({ referenceNumber: ref }).lean();
  if (order) {
    const ownerMatch = Boolean(user && order.user && String(order.user) === String(user._id));
    const isAdmin = Boolean(user && user.role === 'admin');
    const cleanContact = (contactVerifier || '').trim().toLowerCase();
    const emailMatch = Boolean(cleanContact && order.customerInfo?.email?.toLowerCase() === cleanContact);
    const phoneTailInput = normalizePhoneTail(cleanContact);
    const phoneMatch = Boolean(
      phoneTailInput.length >= 6 && normalizePhoneTail(order.customerInfo?.phone || '') === phoneTailInput
    );

    if (!ownerMatch && !isAdmin && !emailMatch && !phoneMatch) {
      return {
        found: true,
        needsContact: true,
        referenceNumber: ref,
        message:
          'For your privacy, please confirm the email address or phone number used when placing this order so I can share its status.',
      };
    }

    return {
      found: true,
      type: 'order',
      referenceNumber: order.referenceNumber,
      status: order.orderStatus,
      paymentStatus: order.paymentStatus,
      itemCount: order.items?.length || 0,
      items: (order.items || []).map((i) => ({
        name: i.name,
        partNumber: i.partNumber,
        qty: i.qty,
      })),
      total: order.total,
      hasQuoteItems: order.hasQuoteItems,
      updatedAt: order.updatedAt?.toISOString(),
    };
  }

  const quote = await Quotation.findOne({ referenceNumber: ref }).lean();
  if (quote) {
    const ownerMatch = Boolean(user && quote.user && String(quote.user) === String(user._id));
    const isAdmin = Boolean(user && user.role === 'admin');
    const cleanContact = (contactVerifier || '').trim().toLowerCase();
    const emailMatch = Boolean(cleanContact && quote.email?.toLowerCase() === cleanContact);
    const phoneTailInput = normalizePhoneTail(cleanContact);
    const phoneMatch = Boolean(
      phoneTailInput.length >= 6 && normalizePhoneTail(quote.phone || '') === phoneTailInput
    );

    if (!ownerMatch && !isAdmin && !emailMatch && !phoneMatch) {
      return {
        found: true,
        needsContact: true,
        referenceNumber: ref,
        message:
          'For your privacy, please confirm the email address or phone number used for this quotation so I can share its status.',
      };
    }

    return {
      found: true,
      type: 'quotation',
      referenceNumber: quote.referenceNumber,
      status: quote.status,
      itemCount: quote.items?.length || 0,
      items: (quote.items || []).map((i) => ({
        name: i.name,
        partNumber: i.partNumber || '',
        qty: i.requestedQty,
        quotedUnitPrice: i.quotedUnitPrice,
      })),
      updatedAt: quote.updatedAt?.toISOString(),
    };
  }

  return {
    found: false,
    referenceNumber: ref,
    message: `No order or quotation was found matching reference **${ref}**. Please double-check the number or contact Royal Manoj Agencies directly.`,
  };
}

// ==========================================
// WHOLESALE QUOTATION CREATION (Confirmed Only)
// ==========================================

export async function createQuotationRequest(
  input: {
    customerName: string;
    phone: string;
    email: string;
    companyName?: string;
    vehicleDetails?: string;
    deliveryInfo?: string;
    items: { productId: string; qty: number }[];
    confirmed: boolean;
  },
  ctx: PanduToolContext
) {
  if (!input.confirmed) {
    return {
      created: false,
      reason: 'confirmation_required',
      message: 'Please ask the customer to explicitly confirm the products, quantities, and contact details before creating a quotation request.',
    };
  }

  const name = (input.customerName || '').trim();
  const phone = (input.phone || '').trim();
  const email = (input.email || '').trim().toLowerCase();

  if (!name || name.length < 2) {
    return { created: false, reason: 'missing_name', message: 'Customer name is required to create a quotation request.' };
  }
  if (!phone || phone.replace(/\D/g, '').length < 8) {
    return { created: false, reason: 'missing_phone', message: 'A valid phone/WhatsApp number is required.' };
  }
  const safeEmail = email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? email
    : `${phone.replace(/\D/g, '')}@enquiry.pandu.local`;

  const resolvedItems = [];
  for (const row of input.items || []) {
    if (!mongoose.isValidObjectId(row.productId)) continue;
    const prod = await Product.findById(row.productId).select('name partNumber isActive').lean();
    if (!prod || !prod.isActive) continue;
    const qty = Math.max(1, Math.min(100000, Math.floor(Number(row.qty) || 1)));
    resolvedItems.push({
      product: prod._id,
      name: prod.name,
      partNumber: prod.partNumber,
      requestedQty: qty,
      quotedUnitPrice: null,
      lineTotal: null,
    });
  }

  if (resolvedItems.length === 0) {
    return { created: false, reason: 'no_valid_products', message: 'At least one valid catalog product is required.' };
  }

  const ref = generateReference('QT');
  const noteParts = [
    'Submitted via PANDU AI Assistant.',
    input.vehicleDetails ? `Vehicle: ${input.vehicleDetails}.` : '',
    input.deliveryInfo ? `Delivery info: ${input.deliveryInfo}.` : '',
    email ? '' : 'Customer did not provide email (WhatsApp/Phone follow-up requested).',
  ].filter(Boolean);

  const quotation = await Quotation.create({
    referenceNumber: ref,
    user: ctx.user?._id,
    customerName: name.slice(0, 120),
    companyName: (input.companyName || '').trim().slice(0, 160),
    email: safeEmail,
    phone: phone.slice(0, 40),
    items: resolvedItems,
    status: 'pending',
    customerNotes: noteParts.join(' '),
    statusHistory: [{ status: 'pending', note: 'Created via PANDU assistant after customer confirmation', at: new Date() }],
  });

  await Notification.create({
    recipientRole: 'admin',
    type: 'quotation',
    title: `New PANDU Quotation Request (${ref})`,
    message: `${name} requested ${resolvedItems.map((i) => `${i.requestedQty}× ${i.name}`).join(', ')}.`,
    link: '/admin',
  }).catch(() => {});

  return {
    created: true,
    referenceNumber: quotation.referenceNumber,
    status: quotation.status,
    itemCount: resolvedItems.length,
    items: resolvedItems.map((i) => ({ productName: i.name, partNumber: i.partNumber, qty: i.requestedQty })),
    timestamp: quotation.createdAt?.toISOString(),
  };
}

// ==========================================
// HUMAN SUPPORT ENQUIRY
// ==========================================

export async function createSupportEnquiry(
  input: {
    customerName: string;
    phone: string;
    email?: string;
    message: string;
    partNumber?: string;
  },
  ctx: PanduToolContext
) {
  const name = (input.customerName || ctx.user?.name || '').trim();
  const phone = (input.phone || ctx.user?.phone || '').trim();
  const email = (input.email || ctx.user?.email || '').trim().toLowerCase();

  if (!name || !phone || phone.replace(/\D/g, '').length < 8) {
    return {
      created: false,
      message: 'Please provide your name and phone number so our team can reach back to you.',
    };
  }

  const ref = generateReference('ENQ');
  const safeEmail = email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? email
    : `${phone.replace(/\D/g, '')}@support.pandu.local`;

  const enquiry = await Enquiry.create({
    referenceNumber: ref,
    user: ctx.user?._id,
    enquiryType: 'general',
    customerType: ctx.user?.wholesaleStatus === 'approved' ? 'wholesale' : 'retail',
    customerName: name.slice(0, 120),
    email: safeEmail,
    phone: phone.slice(0, 40),
    partNumber: input.partNumber?.slice(0, 80),
    message: `[PANDU Handoff] ${(input.message || 'Customer requested human support.').slice(0, 2500)}`,
    status: 'new',
    source: 'website',
  });

  await Notification.create({
    recipientRole: 'admin',
    type: 'enquiry',
    title: `PANDU Human Support Request (${ref})`,
    message: `${name} (${phone}) requested callback via PANDU.`,
    link: '/admin',
  }).catch(() => {});

  return {
    created: true,
    referenceNumber: enquiry.referenceNumber,
    status: enquiry.status,
  };
}

// ==========================================
// OPENAI FUNCTION TOOL SCHEMAS (ALLOWLIST ONLY)
// ==========================================

export const PANDU_OPENAI_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'searchProducts',
      description: 'Search the live spare-parts product catalog by part name, part number, OEM number, vehicle model, or category.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Part name, keyword, or exact part/OEM number.' },
          vehicleModel: { type: 'string', description: 'Optional vehicle filter: bolero, eicher, heavy-lorry, or model name.' },
          category: { type: 'string', description: 'Optional category name or slug.' },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getProductDetails',
      description: 'Retrieve full product specs, compatibility, pricing, and live inventory for a specific productId.',
      parameters: {
        type: 'object',
        properties: { productId: { type: 'string' } },
        required: ['productId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'checkInventory',
      description: 'Check real-time stock status and quantity for a productId from MongoDB.',
      parameters: {
        type: 'object',
        properties: { productId: { type: 'string' } },
        required: ['productId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'checkProductPrice',
      description: 'Check live configured retail/wholesale/tier price for a productId and quantity.',
      parameters: {
        type: 'object',
        properties: {
          productId: { type: 'string' },
          qty: { type: 'number', description: 'Requested quantity (default 1).' },
        },
        required: ['productId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'checkVehicleCompatibility',
      description: 'Verify compatibility between a productId and a vehicle model/variant using the VehicleCompatibility collection.',
      parameters: {
        type: 'object',
        properties: {
          productId: { type: 'string' },
          vehicleModel: { type: 'string' },
          variant: { type: 'string' },
        },
        required: ['productId', 'vehicleModel'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getRelatedProducts',
      description: 'Get verified related/compatible products from the catalog.',
      parameters: {
        type: 'object',
        properties: { productId: { type: 'string' } },
        required: ['productId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'searchKnowledgeBase',
      description: 'Retrieve shop policies, FAQs, technical guides, and uploaded business knowledge documents.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string' },
          category: { type: 'string' },
          vehicleModel: { type: 'string' },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getShopInfo',
      description: 'Fetch live administrator-configured business contact details, owner, phone, WhatsApp, email, and map link.',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function',
    function: {
      name: 'trackOrderOrQuotation',
      description: 'Look up status of an order or quotation reference number. Requires matching email/phone unless logged in as the owner.',
      parameters: {
        type: 'object',
        properties: {
          referenceNumber: { type: 'string' },
          contactVerifier: { type: 'string', description: 'Customer email or phone number used on the order/quote.' },
        },
        required: ['referenceNumber'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'createQuotationRequest',
      description: 'Submit a wholesale quotation request ONLY after the customer explicitly confirms products, quantities, name, and phone.',
      parameters: {
        type: 'object',
        properties: {
          customerName: { type: 'string' },
          phone: { type: 'string' },
          email: { type: 'string' },
          companyName: { type: 'string' },
          vehicleDetails: { type: 'string' },
          deliveryInfo: { type: 'string' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                productId: { type: 'string' },
                qty: { type: 'number' },
              },
              required: ['productId', 'qty'],
            },
          },
          confirmed: { type: 'boolean' },
        },
        required: ['customerName', 'phone', 'items', 'confirmed'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'createSupportEnquiry',
      description: 'Create a human support callback enquiry when the customer asks for staff assistance.',
      parameters: {
        type: 'object',
        properties: {
          customerName: { type: 'string' },
          phone: { type: 'string' },
          email: { type: 'string' },
          message: { type: 'string' },
          partNumber: { type: 'string' },
        },
        required: ['customerName', 'phone', 'message'],
      },
    },
  },
] as const;

export async function executePanduTool(
  toolName: string,
  args: Record<string, unknown>,
  ctx: PanduToolContext
): Promise<unknown> {
  switch (toolName) {
    case 'searchProducts':
      return searchProducts(String(args.query || ''), {
        vehicleModel: args.vehicleModel ? String(args.vehicleModel) : undefined,
        category: args.category ? String(args.category) : undefined,
        sessionId: ctx.sessionId,
        user: ctx.user,
      });
    case 'getProductDetails':
      return getProductDetails(String(args.productId || ''), ctx.user);
    case 'checkInventory':
      return checkInventory(String(args.productId || ''));
    case 'checkProductPrice':
      return checkProductPrice(String(args.productId || ''), Number(args.qty || 1), ctx.user);
    case 'checkVehicleCompatibility':
      return checkVehicleCompatibility(
        String(args.productId || ''),
        String(args.vehicleModel || ''),
        args.variant ? String(args.variant) : undefined
      );
    case 'getRelatedProducts':
      return getRelatedProducts(String(args.productId || ''));
    case 'searchKnowledgeBase':
      return searchKnowledgeBase(String(args.query || ''), {
        category: args.category ? String(args.category) : undefined,
        vehicleModel: args.vehicleModel ? String(args.vehicleModel) : undefined,
      });
    case 'getShopInfo':
      return getShopInfo();
    case 'trackOrderOrQuotation':
      return trackOrderOrQuotation(
        String(args.referenceNumber || ''),
        String(args.contactVerifier || ''),
        ctx.user
      );
    case 'createQuotationRequest':
      return createQuotationRequest(
        {
          customerName: String(args.customerName || ''),
          phone: String(args.phone || ''),
          email: String(args.email || ''),
          companyName: args.companyName ? String(args.companyName) : undefined,
          vehicleDetails: args.vehicleDetails ? String(args.vehicleDetails) : undefined,
          deliveryInfo: args.deliveryInfo ? String(args.deliveryInfo) : undefined,
          items: Array.isArray(args.items)
            ? args.items.map((i: Record<string, unknown>) => ({
                productId: String(i.productId || ''),
                qty: Number(i.qty || 1),
              }))
            : [],
          confirmed: Boolean(args.confirmed),
        },
        ctx
      );
    case 'createSupportEnquiry':
      return createSupportEnquiry(
        {
          customerName: String(args.customerName || ''),
          phone: String(args.phone || ''),
          email: args.email ? String(args.email) : undefined,
          message: String(args.message || ''),
          partNumber: args.partNumber ? String(args.partNumber) : undefined,
        },
        ctx
      );
    default:
      throw new Error(`Unauthorized tool call rejected: ${toolName}`);
  }
}
