import crypto from 'crypto';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { IUser } from '../models/User.js';
import {
  PanduConfig,
  PanduConversation,
  PanduUnanswered,
  IPanduConversation,
  IPanduMessage,
  IPanduProductCard,
  PanduDetectedLanguage,
} from '../models/Pandu.js';
import {
  DEFAULT_PANDU_SYSTEM_PROMPT,
  PANDU_WELCOME_MESSAGE,
  detectPromptInjection,
  detectLanguage,
  normalizeAutomotiveQuery,
  extractPartNumberCandidates,
} from './pandu.prompts.js';
import {
  searchProducts,
  getProductDetails,
  checkVehicleCompatibility,
  getRelatedProducts,
} from './pandu.productSearch.js';
import { checkInventory, checkProductPrice, formatINR } from './pandu.inventory.js';
import { searchKnowledgeBase } from './pandu.retrieval.js';
import {
  PANDU_OPENAI_TOOLS,
  executePanduTool,
  getShopInfo,
  trackOrderOrQuotation,
  createQuotationRequest,
  createSupportEnquiry,
} from './pandu.tools.js';

export interface PanduChatInput {
  sessionId: string;
  message: string;
  user?: IUser | null;
  attachment?: { url: string; fileName: string };
}

export interface PanduChatOutput {
  sessionId: string;
  conversationId: string;
  message: IPanduMessage;
  aiMode: 'openai' | 'grounded_local';
  handoffSuggested: boolean;
}

export async function getOrCreatePanduConfig() {
  let cfg = await PanduConfig.findOne({ key: 'primary' });
  if (!cfg) {
    cfg = await PanduConfig.create({
      key: 'primary',
      enabled: true,
      modelName: env.openai.model || 'gpt-4o-mini',
      systemPrompt: DEFAULT_PANDU_SYSTEM_PROMPT,
      defaultLanguage: 'auto',
      confidenceThreshold: 0.35,
      maxTokens: 700,
    });
  }
  return cfg;
}

async function getOrCreateConversation(
  sessionId: string,
  user?: IUser | null
): Promise<IPanduConversation> {
  const safeSession = sessionId.trim().slice(0, 120);
  let conv = await PanduConversation.findOne({
    sessionId: safeSession,
    ...(user ? { $or: [{ user: user._id }, { user: null }] } : { user: null }),
  }).sort({ lastMessageAt: -1 });

  if (!conv) {
    conv = await PanduConversation.create({
      sessionId: safeSession,
      user: user?._id || null,
      status: 'active',
      language: 'en',
      context: {},
      messages: [
        {
          id: `msg-${crypto.randomBytes(6).toString('hex')}`,
          role: 'assistant',
          content: PANDU_WELCOME_MESSAGE,
          timestamp: new Date(),
          quickReplies: [
            'Find Spare Parts',
            'Check Availability',
            'Wholesale Enquiry',
            'Track My Order',
            'Contact Shop',
          ],
        },
      ],
      lastMessageAt: new Date(),
    });
  } else if (user && !conv.user) {
    conv.user = user._id as mongoose.Types.ObjectId;
    await conv.save();
  }
  return conv;
}

function makeMsgId(): string {
  return `msg-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
}

function localizedPrefix(lang: PanduDetectedLanguage, en: string, tinglish: string, te: string, hi: string): string {
  if (lang === 'te') return te;
  if (lang === 'tinglish') return tinglish;
  if (lang === 'hi') return hi;
  return en;
}

function extractQuantity(text: string): number | null {
  const m = text.match(/\b(\d{1,5})\s*(?:pcs?|pieces?|units?|nos?|sets?|kits?|filters?|plates?|drums?|springs?|boxes?|number|quantity|qty)?\b/i);
  if (!m) return null;
  const val = Number(m[1]);
  // Avoid mistaking vehicle numbers like 2049, 2059, 3015 or phone numbers for qty
  if (val <= 0 || val > 50000) return null;
  if ([2049, 2059, 3015, 11, 10, 6, 12, 14].includes(val) && /pro\s*\d+|wheeler|\.\d+/i.test(text)) {
    return null;
  }
  if (/^\d{10,}$/.test(m[1])) return null;
  return val;
}

function extractPhone(text: string): string | null {
  const m = text.match(/(?:\+?91[\s-]?)?([6-9]\d{9})\b/);
  return m ? m[0].replace(/\s+/g, '') : null;
}

function extractEmail(text: string): string | null {
  const m = text.match(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i);
  return m ? m[0].toLowerCase() : null;
}

function extractReferenceNumber(text: string): string | null {
  const m = text.match(/\b(?:ORD|QT|ENQ)-[A-Z0-9-]{4,20}\b/i);
  return m ? m[0].toUpperCase() : null;
}

function extractCustomerName(text: string): string | null {
  const m = text.match(/(?:my name is|i am|name[:\s]+)\s*([a-zA-Z][a-zA-Z.\s]{1,40}?)(?:,|\.|phone|ph|mobile|number|email|$)/i);
  if (m && m[1]) return m[1].trim();
  return null;
}

function isConfirmationMessage(text: string): boolean {
  return /^(yes|yes please|confirm|confirmed|ok confirm|go ahead|submit|proceed|haan|ha|avunu|okay confirm|submit quote|confirm quotation)\b/i.test(
    text.trim()
  );
}

function isCancellationMessage(text: string): boolean {
  return /^(no|cancel|stop|don'?t|never mind|voddu|vaddu|nahi)\b/i.test(text.trim());
}

async function logUnanswered(
  conv: IPanduConversation,
  question: string,
  language: PanduDetectedLanguage,
  reason: string
) {
  const { cleaned } = normalizeAutomotiveQuery(question);
  await PanduUnanswered.create({
    conversationId: conv._id,
    sessionId: conv.sessionId,
    question: question.slice(0, 1000),
    normalizedQuestion: (cleaned || question.toLowerCase()).slice(0, 500),
    language,
    reason,
    status: 'open',
  }).catch(() => {});
}

// ==========================================
// MODE A: OPENAI TOOL-CALLING ORCHESTRATOR
// ==========================================

async function runOpenAiAgent(
  conv: IPanduConversation,
  userMessage: string,
  systemPrompt: string,
  modelName: string,
  maxTokens: number,
  user?: IUser | null,
  attachment?: { url: string; fileName: string }
): Promise<{
  text: string;
  toolsUsed: string[];
  cards: IPanduProductCard[];
  tokensUsed: number;
} | null> {
  if (!env.openai.apiKey) return null;

  const recent = conv.messages.slice(-10).map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const contextSummary =
    conv.context && Object.keys(conv.context).length > 0
      ? `\nActive conversation context JSON: ${JSON.stringify({
          vehicleModel: conv.context.vehicleModel,
          variant: conv.context.variant,
          activeProductId: conv.context.activeProductId,
          activeProductName: conv.context.activeProductName,
          activePartNumber: conv.context.activePartNumber,
        })}`
      : '';

  const messages: Record<string, unknown>[] = [
    { role: 'system', content: `${systemPrompt}${contextSummary}` },
    ...recent,
    {
      role: 'user',
      content: attachment
        ? `${userMessage}\n[Customer attached product image: ${attachment.fileName}]`
        : userMessage,
    },
  ];

  const toolsUsed: string[] = [];
  const cards: IPanduProductCard[] = [];
  let tokensUsed = 0;

  for (let step = 0; step < 4; step++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), env.openai.timeoutMs);
    let data: {
      choices?: {
        message?: {
          content?: string | null;
          tool_calls?: { id: string; function: { name: string; arguments: string } }[];
        };
      }[];
      usage?: { total_tokens?: number };
    };

    try {
      const res = await fetch(`${env.openai.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.openai.apiKey}`,
        },
        body: JSON.stringify({
          model: modelName || env.openai.model,
          messages,
          tools: PANDU_OPENAI_TOOLS,
          tool_choice: 'auto',
          temperature: 0.25,
          max_tokens: maxTokens,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        logger.warn('OpenAI chat completion returned non-OK', { status: res.status });
        return null;
      }
      data = (await res.json()) as typeof data;
    } catch (err) {
      logger.warn('OpenAI chat completion error; falling back to grounded local engine', {
        error: (err as Error).message,
      });
      return null;
    } finally {
      clearTimeout(timer);
    }

    tokensUsed += data.usage?.total_tokens || 0;
    const msg = data.choices?.[0]?.message;
    if (!msg) return null;

    if (!msg.tool_calls || msg.tool_calls.length === 0) {
      return {
        text: (msg.content || '').trim(),
        toolsUsed,
        cards,
        tokensUsed,
      };
    }

    messages.push({
      role: 'assistant',
      content: msg.content || null,
      tool_calls: msg.tool_calls,
    });

    for (const tc of msg.tool_calls) {
      const toolName = tc.function.name;
      toolsUsed.push(toolName);
      let args: Record<string, unknown> = {};
      try {
        args = JSON.parse(tc.function.arguments || '{}');
      } catch {
        args = {};
      }
      try {
        const result = await executePanduTool(toolName, args, {
          user,
          sessionId: conv.sessionId,
        });
        if (
          toolName === 'searchProducts' &&
          result &&
          typeof result === 'object' &&
          Array.isArray((result as { cards?: IPanduProductCard[] }).cards)
        ) {
          for (const c of (result as { cards: IPanduProductCard[] }).cards.slice(0, 3)) {
            if (!cards.some((existing) => existing.productId === c.productId)) {
              cards.push(c);
            }
          }
        }
        messages.push({
          role: 'tool',
          tool_call_id: tc.id,
          content: JSON.stringify(result).slice(0, 8000),
        });
      } catch (err) {
        messages.push({
          role: 'tool',
          tool_call_id: tc.id,
          content: JSON.stringify({ error: (err as Error).message }),
        });
      }
    }
  }

  return null;
}

// ==========================================
// MODE B: GROUNDED DETERMINISTIC ORCHESTRATOR
// ==========================================

async function runGroundedLocalAgent(
  conv: IPanduConversation,
  rawText: string,
  lang: PanduDetectedLanguage,
  fallbackMessage: string,
  user?: IUser | null,
  attachment?: { url: string; fileName: string }
): Promise<{
  text: string;
  toolsUsed: string[];
  cards: IPanduProductCard[];
  quickReplies: string[];
  confidence: number;
  handoffSuggested: boolean;
}> {
  const lower = rawText.toLowerCase().trim();
  const normalized = normalizeAutomotiveQuery(rawText);
  const toolsUsed: string[] = [];
  const cards: IPanduProductCard[] = [];
  const ctx = conv.context || {};

  // 1. Handle attached image acknowledgement cleanly
  if (attachment && rawText.trim().length < 5) {
    return {
      text: `Thanks for sharing **${attachment.fileName}**! In the current local mode I cannot visually identify parts from photos automatically, so please share the **part name**, **OEM number**, or **vehicle model** — or send this photo directly to Royal Manoj Agencies on WhatsApp for instant visual confirmation.`,
      toolsUsed: ['attachment_received'],
      cards: [],
      quickReplies: ['Contact Shop', 'Find Spare Parts'],
      confidence: 0.75,
      handoffSuggested: true,
    };
  }

  // 2. Greetings
  if (/^(hi|hello|hey|namaste|namaskaram|good morning|good afternoon|good evening|hlo|vanakkam)\b[!. ]*$/i.test(rawText.trim())) {
    return {
      text: localizedPrefix(
        lang,
        "Hello! I'm **PANDU**, your smart spare-parts assistant at Royal Manoj Agencies. Tell me your vehicle (Bolero, Eicher, or heavy lorry) and the part or OEM number you need.",
        'Namaskaram! Nenu **PANDU** — Royal Manoj Agencies smart spare-parts assistant. Meeru Bolero, Eicher, leda lorry lo ye part kavali cheppandi!',
        'నమస్కారం! నేను **PANDU** — Royal Manoj Agencies స్పేర్ పార్ట్స్ అసిస్టెంట్. మీకు బొలెరో, ఐషర్ లేదా లారీలో ఏ పార్ట్ కావాలో చెప్పండి!',
        'नमस्ते! मैं **PANDU** हूँ — Royal Manoj Agencies का स्पेयर पार्ट्स असिस्टेंट। बताइए, आपको बोलेरो, आयशर या लॉरी के लिए कौन-सा पार्ट चाहिए?'
      ),
      toolsUsed: [],
      cards: [],
      quickReplies: ['Find Spare Parts', 'Check Availability', 'Wholesale Enquiry', 'Contact Shop'],
      confidence: 0.95,
      handoffSuggested: false,
    };
  }

  // 3. Pending quotation multi-turn flow
  if (ctx.pendingQuotation) {
    const pq = ctx.pendingQuotation;

    if (isCancellationMessage(rawText)) {
      ctx.pendingQuotation = null;
      conv.context = ctx;
      conv.markModified('context');
      return {
        text: 'No problem — I cancelled that quotation draft. Let me know whenever you need help with another spare part or enquiry.',
        toolsUsed: [],
        cards: [],
        quickReplies: ['Find Spare Parts', 'Contact Shop'],
        confidence: 0.95,
        handoffSuggested: false,
      };
    }

    const foundPhone = extractPhone(rawText);
    const foundEmail = extractEmail(rawText);
    const foundName = extractCustomerName(rawText);
    const foundQty = extractQuantity(rawText);

    if (foundPhone) pq.phone = foundPhone;
    if (foundEmail) pq.email = foundEmail;
    if (foundName) pq.customerName = foundName;
    if (pq.awaitingField === 'qty' && foundQty && pq.items[0]) {
      pq.items[0].qty = foundQty;
    }
    if (!pq.vehicleModel && normalized.vehicleHint) {
      pq.vehicleModel = normalized.variantHint || normalized.vehicleHint;
    }
    if (pq.awaitingField === 'customerName' && !pq.customerName && rawText.trim().length >= 2 && !foundPhone && !isConfirmationMessage(rawText)) {
      pq.customerName = rawText.trim().slice(0, 80);
    }

    // If user is logged in, prefill missing identity
    if (!pq.customerName && user?.name) pq.customerName = user.name;
    if (!pq.phone && user?.phone) pq.phone = user.phone;
    if (!pq.email && user?.email) pq.email = user.email;

    if (isConfirmationMessage(rawText) && pq.customerName && pq.phone && pq.items.length > 0 && pq.items[0].qty >= 1) {
      toolsUsed.push('createQuotationRequest');
      const created = await createQuotationRequest(
        {
          customerName: pq.customerName,
          phone: pq.phone,
          email: pq.email || '',
          companyName: pq.companyName,
          vehicleDetails: pq.vehicleModel,
          deliveryInfo: pq.deliveryInfo,
          items: pq.items.map((i) => ({ productId: i.productId, qty: i.qty })),
          confirmed: true,
        },
        { user, sessionId: conv.sessionId }
      );

      ctx.pendingQuotation = null;
      conv.context = ctx;
      conv.markModified('context');

      if (created.created) {
        return {
          text: `Your wholesale quotation request has been submitted!\n\n- **Reference Number:** \`${created.referenceNumber}\`\n- **Status:** Pending Review\n- **Items:** ${pq.items.map((i) => `${i.qty}× ${i.productName} (${i.partNumber})`).join(', ')}\n\nOur team at Royal Manoj Agencies will review current availability and wholesale pricing and contact you. You can track this anytime using \`${created.referenceNumber}\`.`,
          toolsUsed,
          cards: [],
          quickReplies: ['Track My Order', 'Find Spare Parts', 'Contact Shop'],
          confidence: 0.98,
          handoffSuggested: false,
        };
      }
      return {
        text: created.message || 'Could not submit quotation request. Please check your details and try again.',
        toolsUsed,
        cards: [],
        quickReplies: ['Contact Shop'],
        confidence: 0.6,
        handoffSuggested: true,
      };
    }

    // Ask for remaining missing detail
    if (!pq.items[0]?.qty) {
      pq.awaitingField = 'qty';
      conv.context = ctx;
      conv.markModified('context');
      return {
        text: `How many units of **${pq.items[0]?.productName}** do you need for the quotation?`,
        toolsUsed,
        cards: [],
        quickReplies: ['10 units', '25 units', '100 units', 'Cancel'],
        confidence: 0.9,
        handoffSuggested: false,
      };
    }
    if (!pq.customerName) {
      pq.awaitingField = 'customerName';
      conv.context = ctx;
      conv.markModified('context');
      return {
        text: `Got it — **${pq.items[0].qty}× ${pq.items[0].productName}**. Please share your **name** (and optional workshop/company name) for the quotation.`,
        toolsUsed,
        cards: [],
        quickReplies: ['Cancel'],
        confidence: 0.9,
        handoffSuggested: false,
      };
    }
    if (!pq.phone) {
      pq.awaitingField = 'contact';
      conv.context = ctx;
      conv.markModified('context');
      return {
        text: `Thanks, ${pq.customerName}. Please share your **phone / WhatsApp number** (and optional email) so our team can send your quotation.`,
        toolsUsed,
        cards: [],
        quickReplies: ['Cancel'],
        confidence: 0.9,
        handoffSuggested: false,
      };
    }

    pq.awaitingField = 'confirm';
    conv.context = ctx;
    conv.markModified('context');
    return {
      text: `Please confirm these wholesale quotation details before I submit:\n\n- **Customer:** ${pq.customerName}\n- **Phone:** ${pq.phone}${pq.email ? `\n- **Email:** ${pq.email}` : ''}${pq.vehicleModel ? `\n- **Vehicle:** ${pq.vehicleModel}` : ''}\n- **Items:** ${pq.items.map((i) => `${i.qty}× ${i.productName} (${i.partNumber})`).join(', ')}\n\nReply **Confirm** to submit your quotation request, or **Cancel** to abort.`,
      toolsUsed,
      cards: [],
      quickReplies: ['Confirm', 'Cancel'],
      confidence: 0.95,
      handoffSuggested: false,
    };
  }

  // 4. Pending handoff contact collection
  if (ctx.awaitingClarification === 'handoff_contact') {
    if (isCancellationMessage(rawText)) {
      ctx.awaitingClarification = null;
      conv.context = ctx;
      conv.markModified('context');
      return {
        text: 'Okay, I cancelled the callback request. Feel free to ask another question anytime.',
        toolsUsed: [],
        cards: [],
        quickReplies: ['Find Spare Parts', 'Contact Shop'],
        confidence: 0.9,
        handoffSuggested: false,
      };
    }
    const phone = extractPhone(rawText);
    const name = extractCustomerName(rawText) || user?.name || '';
    if (phone && name) {
      toolsUsed.push('createSupportEnquiry');
      const res = await createSupportEnquiry(
        {
          customerName: name,
          phone,
          email: extractEmail(rawText) || user?.email,
          message: `Callback requested via PANDU. Last part discussed: ${ctx.activeProductName || 'General enquiry'}.`,
          partNumber: ctx.activePartNumber,
        },
        { user, sessionId: conv.sessionId }
      );
      ctx.awaitingClarification = null;
      conv.handoffRequested = true;
      conv.status = 'needs_human';
      conv.context = ctx;
      conv.markModified('context');
      if (res.created) {
        return {
          text: `Done! I raised a human support request (**\`${res.referenceNumber}\`**) for **${name}** (${phone}). Our team at Royal Manoj Agencies will follow up shortly.`,
          toolsUsed,
          cards: [],
          quickReplies: ['Find Spare Parts', 'Contact Shop'],
          confidence: 0.95,
          handoffSuggested: false,
        };
      }
    }
    const shop = await getShopInfo();
    return {
      text: `To raise a callback request, please share your **name and 10-digit phone number** (e.g. \`My name is Ramesh, 9876543210\`), or reach us directly at **${shop.phone}**.`,
      toolsUsed: ['getShopInfo'],
      cards: [],
      quickReplies: ['Cancel'],
      confidence: 0.85,
      handoffSuggested: true,
    };
  }

  // 5. Pending order/quotation tracking verification
  if (ctx.awaitingClarification === 'tracking_contact' && ctx.pendingTrackingRef) {
    const email = extractEmail(rawText);
    const phone = extractPhone(rawText);
    const verifier = email || phone || rawText.trim();
    toolsUsed.push('trackOrderOrQuotation');
    const tracked = await trackOrderOrQuotation(ctx.pendingTrackingRef, verifier, user);
    if (!tracked.needsContact) {
      ctx.awaitingClarification = null;
      ctx.pendingTrackingRef = undefined;
      conv.context = ctx;
      conv.markModified('context');
    }
    return formatTrackingReply(tracked, toolsUsed);
  }

  // 6. Explicit human support / handoff intent
  if (/(talk to (a )?human|real person|speak to (owner|staff|someone|manoj|agent)|call me back|human support|support enquiry|customer care|callback)/i.test(lower)) {
    toolsUsed.push('getShopInfo');
    const shop = await getShopInfo();
    conv.handoffRequested = true;
    conv.status = 'needs_human';
    ctx.awaitingClarification = 'handoff_contact';
    conv.context = ctx;
    conv.markModified('context');
    return {
      text: `Of course! You can reach **${shop.ownerName}** at **${shop.businessName}** directly:\n\n- **Phone / WhatsApp:** ${shop.phone}\n- **Email:** ${shop.email}\n- **Location:** [Open Google Maps](${shop.googleMapsUrl})\n\nOr reply with your **name and phone number** and I'll log a support callback request for our team right away.`,
      toolsUsed,
      cards: [],
      quickReplies: ['Cancel'],
      confidence: 0.95,
      handoffSuggested: true,
    };
  }

  // 7. Quick action / Order tracking intent
  const refInText = extractReferenceNumber(rawText);
  if (refInText || /(track\s+(my\s+)?order|order\s+status|quotation\s+status|track\s+quote|order\s+ekkada|my\s+order)/i.test(lower)) {
    if (!refInText) {
      return {
        text: 'Sure! Please share your **order or quotation reference number** (for example `ORD-...` or `QT-...`) along with your phone number or email so I can check the live status.',
        toolsUsed: [],
        cards: [],
        quickReplies: ['Contact Shop', 'Find Spare Parts'],
        confidence: 0.9,
        handoffSuggested: false,
      };
    }
    const verifier = extractEmail(rawText) || extractPhone(rawText) || '';
    toolsUsed.push('trackOrderOrQuotation');
    const tracked = await trackOrderOrQuotation(refInText, verifier, user);
    if (tracked.needsContact) {
      ctx.awaitingClarification = 'tracking_contact';
      ctx.pendingTrackingRef = refInText;
      conv.context = ctx;
      conv.markModified('context');
    }
    return formatTrackingReply(tracked, toolsUsed);
  }

  // 8. Shop info / contact / hours / location / return / payment / delivery policies
  const isShopQuery =
    /(contact\s+shop|shop\s+(info|details|location|address|timing|hours|open|closed|holiday)|where\s+is\s+(the\s+|your\s+)?shop|phone\s+number|whatsapp|email\s+address|map\s+link|google\s+map|owner|proprietor|manoj|return\s+policy|refund|delivery\s+(available|time|charges|timeline)|payment\s+(option|method|mode|upi|cod)|ekkada|ekada|dukaan|number\s+ivvandi|opening\s+hours|working\s+hours)/i.test(
      lower
    );
  if (isShopQuery && extractPartNumberCandidates(rawText).length === 0) {
    toolsUsed.push('getShopInfo');
    const shop = await getShopInfo();

    // Check KB for specific policies like returns/holidays/delivery/payment
    if (/(return|refund|holiday|delivery|payment|upi|cod|discount|timing|hours|open)/i.test(lower)) {
      toolsUsed.push('searchKnowledgeBase');
      const kbHits = await searchKnowledgeBase(rawText, { limit: 2 });
      const kbSnippet = kbHits.length > 0 ? `\n\n**From our knowledge base:**\n${kbHits[0].content}` : '';
      return {
        text: `Here is what is verified for **${shop.businessName}**:\n\n- **Opening Hours:** ${shop.workingHours}\n- **Phone / WhatsApp:** ${shop.phone}\n- **Email:** ${shop.email}\n- **Map:** [Open Location](${shop.googleMapsUrl}) (${shop.coordinates})${kbSnippet}\n\nNote: For holidays, exact delivery timelines, payment modes, or return terms not explicitly configured here, please confirm directly with our team so we never give inaccurate promises.`,
        toolsUsed,
        cards: [],
        quickReplies: ['Talk to Human', 'Find Spare Parts', 'Wholesale Enquiry'],
        confidence: 0.88,
        handoffSuggested: false,
      };
    }

    return {
      text: `**${shop.businessName}** (Proprietor: **${shop.ownerName}**)\n\n- **Phone / WhatsApp:** ${shop.phone}\n- **Email:** ${shop.email}\n- **Location Pin:** [Open Google Maps](${shop.googleMapsUrl})\n- **Coordinates:** \`${shop.coordinates}\`\n- **Hours:** ${shop.workingHours}\n\nWe supply Mahindra Bolero/Pickup, Eicher commercial trucks, heavy trucks, and lorry spare parts (wholesale & retail).`,
      toolsUsed,
      cards: [],
      quickReplies: ['Find Spare Parts', 'Wholesale Enquiry', 'Talk to Human'],
      confidence: 0.96,
      handoffSuggested: false,
    };
  }

  // 9. Quick action helper prompts
  if (lower === 'find spare parts') {
    return {
      text: 'Tell me the **part name or OEM number** and your **vehicle model** — for example:\n- "Bolero Pickup clutch plate"\n- "Eicher oil filter"\n- "Heavy lorry brake drum"\n- "ENG-ASM-001"',
      toolsUsed: [],
      cards: [],
      quickReplies: ['Bolero Pickup clutch plate', 'Eicher oil filter', 'Brake drum price'],
      confidence: 0.95,
      handoffSuggested: false,
    };
  }
  if (lower === 'check availability') {
    return {
      text: 'Which spare part would you like me to check live stock for? Share the **part name** or **part number** (e.g. `GBX-CLT-005` or "Bolero brake shoe").',
      toolsUsed: [],
      cards: [],
      quickReplies: ['GBX-CLT-005', 'FLT-SRV-009', 'BRK-DRM-003'],
      confidence: 0.95,
      handoffSuggested: false,
    };
  }
  if (lower === 'wholesale enquiry') {
    toolsUsed.push('searchKnowledgeBase');
    return {
      text: 'I can raise a wholesale quotation request right here! Tell me:\n1. **Part name or number** (e.g., Eicher oil filter)\n2. **Required quantity** (e.g., 100 units)\n\nFor example: *"I need 100 Eicher oil filters"*.',
      toolsUsed,
      cards: [],
      quickReplies: ['I need 50 Eicher oil filters', '20 Bolero clutch plates', 'Contact Shop'],
      confidence: 0.95,
      handoffSuggested: false,
    };
  }

  // 10. Context follow-up: e.g. user said "Pickup" or "MaxiTruck" or "Yes check price" or "Related parts"
  let effectiveQuery = rawText;
  let vehicleModelFilter = normalized.vehicleHint || ctx.vehicleModel;
  let variantFilter = normalized.variantHint || ctx.variant;

  const isShortVariantFollowup =
    ctx.awaitingClarification === 'vehicle_variant' &&
    rawText.trim().split(/\s+/).length <= 4 &&
    (Boolean(normalized.variantHint) || /pickup|maxitruck|camper|2049|2059|3015|tipper|6.?wheel|10.?wheel|12.?wheel|14.?wheel|fb|city/i.test(lower));

  if (isShortVariantFollowup && ctx.activeQuery) {
    variantFilter = normalized.variantHint || rawText.trim();
    effectiveQuery = `${ctx.activeQuery} ${rawText}`;
    ctx.variant = variantFilter;
    ctx.awaitingClarification = null;
  }

  // Follow-up about the active product (e.g. "price?", "stock?", "is it compatible with Eicher?", "related parts?")
  if (ctx.activeProductId) {
    if (/^(what is (its|the) |check )?(related|similar|other compatible|alternative)/i.test(lower)) {
      toolsUsed.push('getRelatedProducts');
      const rel = await getRelatedProducts(ctx.activeProductId, 4);
      if (rel.related.length > 0) {
        for (const r of rel.related.slice(0, 3)) {
          cards.push({
            productId: r.productId,
            slug: r.slug,
            name: r.name,
            partNumber: r.partNumber,
            brand: r.brand,
            priceText: r.priceText,
            stockStatus: r.stockStatus,
            stockLabel: r.stockLabel,
            stockQty: r.stockQty,
            imageUrl: r.imageUrl,
            minOrderQty: r.minOrderQty,
          });
        }
        return {
          text: `Here are verified related parts connected to **${ctx.activeProductName}** in our catalog:`,
          toolsUsed,
          cards,
          quickReplies: ['Wholesale Enquiry', 'Contact Shop'],
          confidence: 0.88,
          handoffSuggested: false,
        };
      }
    }

    const isCompatFollowup =
      /(fit|compatible|compatibility|suitable|work with|support).*(bolero|eicher|lorry|truck|pickup|camper|maxitruck|2049|2059|3015|tipper)/i.test(
        lower
      ) && !extractPartNumberCandidates(rawText).length;

    if (isCompatFollowup && normalized.vehicleHint) {
      toolsUsed.push('checkVehicleCompatibility');
      const compat = await checkVehicleCompatibility(
        ctx.activeProductId,
        normalized.vehicleHint,
        normalized.variantHint
      );
      return {
        text: compat.message,
        toolsUsed,
        cards: [],
        quickReplies: ['Check Availability', 'Wholesale Enquiry', 'Contact Shop'],
        confidence: compat.verified ? 0.9 : 0.65,
        handoffSuggested: !compat.verified || compat.compatible === false,
      };
    }

    const isPriceOnlyFollowup =
      /^(price|rate|cost|dhara|entha|price entha|how much|kitna|wholesale price)\??$/i.test(lower);
    const isStockOnlyFollowup =
      /^(stock|availability|available|is it available|stock unda|undi|in stock|check stock)\??$/i.test(lower);

    if (isPriceOnlyFollowup || isStockOnlyFollowup) {
      toolsUsed.push('checkInventory', 'checkProductPrice');
      const [inv, price] = await Promise.all([
        checkInventory(ctx.activeProductId),
        checkProductPrice(ctx.activeProductId, 1, user),
      ]);
      return {
        text: `Live check for **${ctx.activeProductName}** (\`${ctx.activePartNumber}\`):\n\n- **Price:** ${price.displayText}\n- **Availability:** ${inv.availabilityMessage}${inv.lastUpdatedAt ? `\n- **Last updated:** ${new Date(inv.lastUpdatedAt).toLocaleDateString('en-IN')}` : ''}\n\nWould you like a wholesale quotation for this part?`,
        toolsUsed,
        cards: [],
        quickReplies: ['Wholesale Enquiry', 'Related parts', 'Contact Shop'],
        confidence: 0.94,
        handoffSuggested: false,
      };
    }
  }

  // 11. Detect obvious unrelated questions (weather, cricket, recipes, coding, jokes, etc.)
  const isClearlyUnrelated =
    /\b(weather|cricket|score|movie|song|recipe|cook|biryani|joke|poem|essay|homework|math|bitcoin|stock market|president|prime minister|football|game|capital of|write python|write code|javascript tutorial)\b/i.test(
      lower
    ) && !/(bolero|eicher|lorry|truck|clutch|brake|filter|engine|spare|part|oil|radiator|wheel)/i.test(lower);

  if (isClearlyUnrelated) {
    return {
      text: "I'm **PANDU**, specialized only in commercial automobile spare parts for Mahindra Bolero, Eicher trucks, and heavy lorries at Royal Manoj Agencies. I can't help with unrelated topics — ask me about spare parts, OEM numbers, availability, compatibility, or wholesale quotations!",
      toolsUsed: [],
      cards: [],
      quickReplies: ['Find Spare Parts', 'Check Availability', 'Contact Shop'],
      confidence: 0.92,
      handoffSuggested: false,
    };
  }

  // 12. Wholesale bulk intent check (e.g. "I need 100 Eicher oil filters")
  const qty = extractQuantity(rawText);
  const isWholesaleIntent =
    /(wholesale|bulk|quotation|quote|rfq|order\s+\d+|i need\s+\d+|kavali\s+\d+|\d+\s+pcs|\d+\s+units|\d+\s+nos|\d+\s+eicher|\d+\s+bolero)/i.test(
      lower
    ) && qty !== null && qty >= 5;

  // 13. Run live catalog search + inventory + pricing
  const explicitPartNumbers = extractPartNumberCandidates(rawText);
  const isCompatibilityQuestion =
    /(compatible|compatibility|fit|fits|suit|suitable|support|work with)/i.test(lower) &&
    Boolean(normalized.vehicleHint);

  const hasPartOrVehicleSignal =
    normalized.tokens.length > 0 ||
    Boolean(normalized.vehicleHint) ||
    explicitPartNumbers.length > 0;

  if (hasPartOrVehicleSignal) {
    toolsUsed.push('searchProducts');
    // For explicit compatibility checks naming a part number (e.g. "Is FLT-SRV-009 compatible with Bolero?"),
    // locate the part first WITHOUT filtering by the queried vehicle so we can accurately report incompatibility!
    const searchRes = await searchProducts(effectiveQuery, {
      vehicleModel: isCompatibilityQuestion && explicitPartNumbers.length > 0 ? undefined : vehicleModelFilter,
      skipAutoVehicleFilter: isCompatibilityQuestion && explicitPartNumbers.length > 0,
      sessionId: conv.sessionId,
      user,
      limit: 5,
    });

    if (searchRes.count > 0) {
      const top = searchRes.matches[0];
      ctx.vehicleModel = vehicleModelFilter || ctx.vehicleModel;
      ctx.activeQuery = effectiveQuery;
      ctx.activeProductId = top.productId;
      ctx.activeProductName = top.name;
      ctx.activePartNumber = top.partNumber;
      ctx.lastMatchedProductIds = searchRes.matches.map((m) => m.productId);

      // Compatibility explicit query?
      if (/(compatible|fit|suit|suitable|support)/i.test(lower) && normalized.vehicleHint) {
        toolsUsed.push('checkVehicleCompatibility');
        const compat = await checkVehicleCompatibility(
          top.productId,
          normalized.vehicleHint,
          variantFilter
        );
        conv.context = ctx;
        conv.markModified('context');
        return {
          text: `${compat.message}\n\n- **Price:** ${top.priceText}\n- **Availability:** ${top.stockLabel}`,
          toolsUsed,
          cards: searchRes.cards.slice(0, 1),
          quickReplies: ['Wholesale Enquiry', 'Check Availability', 'Contact Shop'],
          confidence: 0.9,
          handoffSuggested: compat.compatible === false,
        };
      }

      // Wholesale RFQ initiation
      if (isWholesaleIntent && qty) {
        toolsUsed.push('checkInventory', 'checkProductPrice');
        const [inv, price] = await Promise.all([
          checkInventory(top.productId),
          checkProductPrice(top.productId, qty, user),
        ]);

        ctx.pendingQuotation = {
          items: [
            {
              productId: top.productId,
              productName: top.name,
              partNumber: top.partNumber,
              qty,
            },
          ],
          vehicleModel: vehicleModelFilter || top.compatibleVehicles[0] || '',
          customerName: user?.name || undefined,
          phone: user?.phone || undefined,
          email: user?.email || undefined,
          awaitingField: user?.name && user?.phone ? 'confirm' : user?.name ? 'contact' : 'customerName',
        };
        conv.context = ctx;
        conv.markModified('context');

        const nextPrompt =
          ctx.pendingQuotation.awaitingField === 'confirm'
            ? `Reply **Confirm** to submit this wholesale quotation request right now, or **Cancel** to edit.`
            : ctx.pendingQuotation.awaitingField === 'contact'
              ? `Please share your **phone / WhatsApp number** (and optional email) to prepare the quotation request.`
              : `Please share your **name** (and optional workshop/company name) so I can prepare the quotation request for **${qty} units**.`;

        return {
          text: `Great — I matched **${top.name}** (\`${top.partNumber}\`) for your bulk enquiry of **${qty} units**:\n\n- **Live Pricing:** ${price.displayText}\n- **Live Stock:** ${inv.availabilityMessage}\n\n${nextPrompt}`,
          toolsUsed,
          cards: [searchRes.cards[0]],
          quickReplies:
            ctx.pendingQuotation.awaitingField === 'confirm' ? ['Confirm', 'Cancel'] : ['Cancel'],
          confidence: 0.92,
          handoffSuggested: false,
        };
      }

      // Ambiguous multi-match handling when user gave a broad part query without vehicle/variant
      const isGenericPartQuery =
        !normalized.vehicleHint &&
        searchRes.count > 1 &&
        extractPartNumberCandidates(rawText).length === 0 &&
        searchRes.matches[0].matchScore - searchRes.matches[1].matchScore <= 12;

      if (isGenericPartQuery) {
        ctx.awaitingClarification = 'vehicle_variant';
        conv.context = ctx;
        conv.markModified('context');
        return {
          text: localizedPrefix(
            lang,
            `I found **${searchRes.count} matching items** in our catalog. Which vehicle model/variant do you need (Bolero Pickup, Eicher truck, or heavy lorry) so I can confirm the exact fit?`,
            `Catalog lo **${searchRes.count} matching parts** dorikayi. Exact fit kosam mee vehicle model (Bolero Pickup, Eicher, leda heavy lorry) cheppandi?`,
            `మన కేటలాగ్‌లో **${searchRes.count} మ్యాచింగ్ పార్ట్స్** ఉన్నాయి. ఖచ్చితమైన ఫిట్ కోసం మీ వాహన మోడల్ (బొలెరో పికప్, ఐషర్ లేదా హెవీ లారీ) చెప్పగలరా?`,
            `कैटलॉग में **${searchRes.count} मैचिंग पार्ट्स** मिले हैं। सही फिटिंग के लिए आपका वाहन मॉडल (बोलेरो पिकअप, आयशर या हेवी लॉरी) बताइए।`
          ),
          toolsUsed,
          cards: searchRes.cards.slice(0, 3),
          quickReplies: ['Bolero Pickup', 'Eicher Pro 2059XP', 'Heavy Lorry'],
          confidence: 0.82,
          handoffSuggested: false,
        };
      }

      // Single strong match — fetch fresh full details + inventory + price
      toolsUsed.push('getProductDetails', 'checkInventory', 'checkProductPrice');
      const [details, inv, price] = await Promise.all([
        getProductDetails(top.productId, user),
        checkInventory(top.productId),
        checkProductPrice(top.productId, qty || 1, user),
      ]);

      // Ask variant clarification when user asked e.g. "Bolero clutch plate" without specifying variant
      const askedForVariantClarification =
        Boolean(normalized.vehicleHint) && !variantFilter && !extractPartNumberCandidates(rawText).length && /(bolero|eicher|lorry|truck)/i.test(rawText);

      if (askedForVariantClarification) {
        ctx.awaitingClarification = 'vehicle_variant';
      } else {
        ctx.awaitingClarification = null;
      }
      conv.context = ctx;
      conv.markModified('context');

      const compatLine =
        details.found && details.compatibility && details.compatibility.length > 0
          ? details.compatibility.map((c) => c.vehicleName).join(', ')
          : 'Not mapped yet — verify with VIN/sample';

      const stockNote =
        inv.stockStatus === 'out_of_stock'
          ? `**Out of Stock (0 units)** — ask us for restock timeline.`
          : inv.stockStatus === 'on_request'
            ? `**Availability on Request** (exact live stock qty not configured yet).`
            : `**${inv.stockLabel}**`;

      const heading = localizedPrefix(
        lang,
        `I found a matching spare part:`,
        `Meeku saripoye spare part dorikindi:`,
        `మీకు సరిపోయే స్పేర్ పార్ట్ దొరికింది:`,
        `मुझे मिलता-जुलता स्पेयर पार्ट मिला है:`
      );

      const variantAsk = askedForVariantClarification
        ? `\n\n*Which exact variant is your vehicle (for example ${normalized.vehicleHint === 'bolero' ? 'Bolero Pik-Up FB / MaxiTruck / Camper' : normalized.vehicleHint === 'eicher' ? 'Pro 2049 / 2059XP / 3015' : '6-Wheeler / 10-Wheeler Tipper / 12-Wheeler'})? Share it to confirm fitment.*`
        : `\n\nWould you like to enquire about wholesale pricing or bulk quotation?`;

      return {
        text: `${heading}\n\n- **Product:** ${top.name}\n- **Part Number:** \`${top.partNumber}\`${top.oemReference ? `\n- **OEM Ref:** \`${top.oemReference}\`` : ''}\n- **Brand:** ${top.brand}\n- **Price:** ${price.displayText}\n- **Availability:** ${stockNote}\n- **Mapped Vehicles:** ${compatLine}\n- **MOQ:** ${top.minOrderQty} unit(s)${variantAsk}`,
        toolsUsed,
        cards: searchRes.cards.slice(0, searchRes.count > 1 ? 3 : 1),
        quickReplies: askedForVariantClarification
          ? normalized.vehicleHint === 'bolero'
            ? ['Pickup', 'MaxiTruck Plus', 'Camper', 'Wholesale Enquiry']
            : normalized.vehicleHint === 'eicher'
              ? ['Pro 2049', 'Pro 2059XP', 'Pro 3015', 'Wholesale Enquiry']
              : ['6-Wheeler Cargo', '10-Wheeler Tipper', 'Wholesale Enquiry']
          : ['Wholesale Enquiry', 'Related parts', 'Contact Shop'],
        confidence: 0.9,
        handoffSuggested: false,
      };
    }
  }

  // 14. Search Knowledge Base (FAQs, technical guide, admin-uploaded docs)
  toolsUsed.push('searchKnowledgeBase');
  const kbHits = await searchKnowledgeBase(rawText, {
    vehicleModel: vehicleModelFilter,
    limit: 2,
  });
  if (kbHits.length > 0 && kbHits[0].score >= 0.35) {
    return {
      text: `${kbHits[0].content}\n\n*Source: ${kbHits[0].documentName}*`,
      toolsUsed,
      cards: [],
      quickReplies: ['Find Spare Parts', 'Wholesale Enquiry', 'Contact Shop'],
      confidence: kbHits[0].score,
      handoffSuggested: false,
    };
  }

  // 15. Unanswered / Unavailable — admit honestly, never fabricate!
  await logUnanswered(conv, rawText, lang, 'no_catalog_or_kb_match');
  const shop = await getShopInfo();
  return {
    text: `${fallbackMessage}\n\n- **Call / WhatsApp:** ${shop.phone}\n- **Email:** ${shop.email}\n\nIf you share the exact **OEM part number** or **vehicle model/variant**, I can search again — or reply **Talk to Human** for a callback.`,
    toolsUsed,
    cards: [],
    quickReplies: ['Talk to Human', 'Find Spare Parts', 'Contact Shop'],
    confidence: 0.2,
    handoffSuggested: true,
  };
}

function formatTrackingReply(
  tracked: Awaited<ReturnType<typeof trackOrderOrQuotation>>,
  toolsUsed: string[]
) {
  if (!tracked.found) {
    return {
      text: tracked.message || 'Reference number not found.',
      toolsUsed,
      cards: [],
      quickReplies: ['Contact Shop', 'Track My Order'],
      confidence: 0.65,
      handoffSuggested: true,
    };
  }
  if (tracked.needsContact) {
    return {
      text: tracked.message || 'Please verify your email or phone number.',
      toolsUsed,
      cards: [],
      quickReplies: ['Contact Shop'],
      confidence: 0.85,
      handoffSuggested: false,
    };
  }
  if (tracked.type === 'order') {
    const itemsText = (tracked.items || [])
      .map((i) => `${i.qty}× ${i.name} (\`${i.partNumber}\`)`)
      .join(', ');
    return {
      text: `Live status for Order **\`${tracked.referenceNumber}\`**:\n\n- **Order Status:** ${String(tracked.status).toUpperCase()}\n- **Payment Status:** ${String(tracked.paymentStatus).toUpperCase()}\n- **Items:** ${itemsText || tracked.itemCount}\n- **Total:** ${tracked.hasQuoteItems ? 'Includes custom quote items' : formatINR(tracked.total)}`,
      toolsUsed,
      cards: [],
      quickReplies: ['Contact Shop', 'Find Spare Parts'],
      confidence: 0.96,
      handoffSuggested: false,
    };
  }
  const qItemsText = (tracked.items || [])
    .map((i) => `${i.qty}× ${i.name} (\`${i.partNumber}\`)`)
    .join(', ');
  return {
    text: `Live status for Quotation **\`${tracked.referenceNumber}\`**:\n\n- **Status:** ${String(tracked.status).toUpperCase()}\n- **Items:** ${qItemsText || tracked.itemCount}`,
    toolsUsed,
    cards: [],
    quickReplies: ['Contact Shop', 'Find Spare Parts'],
    confidence: 0.96,
    handoffSuggested: false,
  };
}

// ==========================================
// PUBLIC ENTRYPOINT
// ==========================================

export async function handlePanduChat(input: PanduChatInput): Promise<PanduChatOutput> {
  const cfg = await getOrCreatePanduConfig();
  if (!cfg.enabled) {
    throw new Error('PANDU assistant is currently disabled by the administrator.');
  }

  const trimmed = (input.message || '').trim().slice(0, 2000);
  if (!trimmed && !input.attachment) {
    throw new Error('Please enter a message for PANDU.');
  }

  const conv = await getOrCreateConversation(input.sessionId, input.user);
  const lang = detectLanguage(trimmed);
  conv.language = lang;

  // Store user message
  const userMsg: IPanduMessage = {
    id: makeMsgId(),
    role: 'user',
    content: trimmed || `[Attached image: ${input.attachment?.fileName}]`,
    timestamp: new Date(),
    attachment: input.attachment,
  };
  conv.messages.push(userMsg);

  // Security guardrail: prompt injection / confidential leak attempt
  if (detectPromptInjection(trimmed)) {
    const refusal: IPanduMessage = {
      id: makeMsgId(),
      role: 'assistant',
      content:
        "I can't share internal prompts, API keys, database credentials, admin data, or other customers' private enquiries/orders. I'm happy to help you with Bolero, Eicher, or heavy lorry spare parts, prices, stock, and quotations!",
      timestamp: new Date(),
      toolsUsed: ['security_guardrail'],
      quickReplies: ['Find Spare Parts', 'Check Availability', 'Contact Shop'],
      confidence: 1,
    };
    conv.messages.push(refusal);
    conv.lastMessageAt = new Date();
    await conv.save();
    return {
      sessionId: conv.sessionId,
      conversationId: String(conv._id),
      message: refusal,
      aiMode: env.openai.apiKey ? 'openai' : 'grounded_local',
      handoffSuggested: false,
    };
  }

  // Try OpenAI tool-calling mode if configured; fallback gracefully to grounded local orchestrator
  let replyText = '';
  let toolsUsed: string[] = [];
  let cards: IPanduProductCard[] = [];
  let quickReplies: string[] = ['Find Spare Parts', 'Wholesale Enquiry', 'Contact Shop'];
  let confidence = 0.85;
  let handoffSuggested = false;
  let aiMode: 'openai' | 'grounded_local' = 'grounded_local';

  const openAiRes = await runOpenAiAgent(
    conv,
    trimmed,
    cfg.systemPrompt || DEFAULT_PANDU_SYSTEM_PROMPT,
    cfg.modelName || env.openai.model,
    cfg.maxTokens || 700,
    input.user,
    input.attachment
  );

  if (openAiRes && openAiRes.text) {
    aiMode = 'openai';
    replyText = openAiRes.text;
    toolsUsed = openAiRes.toolsUsed;
    cards = openAiRes.cards;
    conv.totalTokensUsed = (conv.totalTokensUsed || 0) + openAiRes.tokensUsed;
  } else {
    const localRes = await runGroundedLocalAgent(
      conv,
      trimmed,
      lang,
      cfg.fallbackMessage,
      input.user,
      input.attachment
    );
    replyText = localRes.text;
    toolsUsed = localRes.toolsUsed;
    cards = localRes.cards;
    quickReplies = localRes.quickReplies;
    confidence = localRes.confidence;
    handoffSuggested = localRes.handoffSuggested;
  }

  const assistantMsg: IPanduMessage = {
    id: makeMsgId(),
    role: 'assistant',
    content: replyText,
    timestamp: new Date(),
    toolsUsed,
    cards,
    quickReplies,
    confidence,
  };

  conv.messages.push(assistantMsg);
  // Keep latest 80 messages per session doc to stay well below MongoDB doc limits
  if (conv.messages.length > 80) {
    conv.messages = conv.messages.slice(-80);
  }
  conv.lastMessageAt = new Date();
  await conv.save();

  return {
    sessionId: conv.sessionId,
    conversationId: String(conv._id),
    message: assistantMsg,
    aiMode,
    handoffSuggested,
  };
}
