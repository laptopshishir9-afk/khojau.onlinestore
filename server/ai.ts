import { GoogleGenAI } from '@google/genai';
import { db } from './db.ts';
import { getCityWeather } from './weather.ts';

// Helper to get Gemini client with fresh environment credentials
function getGenAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  try {
    return new GoogleGenAI();
  } catch (err) {
    console.warn('Could not initialize GoogleGenAI client:', err);
    return null;
  }
}

export async function askKhojauSathi(
  userMessage: string,
  history: Array<{ sender: 'user' | 'assistant'; text: string }> = []
) {
  const cleanQuery = (userMessage || '').trim();
  const lower = cleanQuery.toLowerCase();

  const settings = db.getSettings();
  const products = db.getProducts().filter((p) => p.isPublished);
  const flashSales = db.getFlashSales().filter((f) => f.status === 'active');
  const paymentGateways = db.getPaymentGateways();

  // 1. Direct Rule-Based Matching for Critical Store Questions (Guaranteed Accuracy & Speed)
  
  // Secret Admin Access Trigger (Guaranteed Private & Secure)
  if (lower === 'adminkhojau') {
    return {
      text: '🔐 Administrative terminal recognized. Unlocking KHOJAU NEPAL administrator authentication portal...',
      action: 'open_admin',
      suggestedProducts: [],
    };
  }

  // Secure Shield: Never reveal or hint the admin secret key to casual inquiries
  if (/(admin login|access admin|admin portal|how to open admin|admin panel password|admin passkey|admin link|admin password)/i.test(cleanQuery)) {
    return {
      text: 'Store administration is restricted to authorized KHOJAU NEPAL personnel only. For customer service, order tracking, or warranty inquiries, feel free to ask me!',
      suggestedProducts: [],
    };
  }

  // A. Founder Questions
  const founderPattern = /(founder|creator|who created|who made|who owns|owner|who is behind|shishir|shishir pokhrel|बनाएको|मालिक|संस्थापक)/i;
  if (founderPattern.test(cleanQuery)) {
    return {
      text: `Shishir Pokhrel is the founder of KHOJAU NEPAL (खोजौँ नेपाल).\n\nFor more information about his background, achievements, and work, please visit his personal website:\nhttps://shishirpokhrel.com.np/`,
      suggestedProducts: [],
    };
  }

  // B. Standard Greetings (Hello, Hi, Namaste, Good morning, etc.)
  const greetingPattern = /^(hello|hi|hey|namaste|नमस्ते|good morning|good afternoon|good evening|k cha|k chha|sanchai|halka)$/i;
  if (greetingPattern.test(cleanQuery) || cleanQuery === 'hello' || cleanQuery === 'hi' || cleanQuery === 'namaste') {
    return {
      text: `Namaste! Welcome to KHOJAU NEPAL. Ma KHOJAU NEPAL Sathi ho. I can help you explore products, understand payment options, and learn how to place an order. How can I help you today?`,
      suggestedProducts: products.slice(0, 2),
    };
  }

  // C. Identity & Capabilities
  if (/(what is your name|who are you|what can you do|timro naam|तपाईंको नाम|तिमी को हौ)/i.test(cleanQuery)) {
    return {
      text: `Namaste! I am KHOJAU NEPAL Sathi (खोजौँ नेपाल साथी), your 24/7 AI shopping assistant.\n\nI can help you with:\n1. Recommending genuine tech accessories (headphones, smartwatches, chargers, speakers).\n2. Checking live Flash Sale deals & 50% discounts.\n3. Explaining payment via eSewa, Khalti, Bank Fonepay QR, or Cash on Delivery.\n4. Real-time order tracking with your Order ID.\n5. Checking local weather across cities in Nepal.\n\nHow may I help you today?`,
      suggestedProducts: products.slice(0, 2),
    };
  }

  // D. How to Order / Shopping Cart
  if (/(how to order|order kasari|kasari kinne|how do i order|how to place an order|how do i place an order|how to use cart|shopping cart)/i.test(cleanQuery)) {
    return {
      text: `Ordering on KHOJAU NEPAL is quick and easy:\n\n1. Browse our catalog or Flash Sale and tap "Add to Cart" on your desired item.\n2. Open your Cart from the top-right and tap "Proceed to Checkout".\n3. Enter your delivery address and contact phone number.\n4. Choose your payment method (eSewa, Khalti, Bank Mobile Banking QR, or Cash on Delivery).\n5. Confirm your order! You will receive an instant Order ID for live tracking.`,
      suggestedProducts: [],
    };
  }

  // E. Tracking an Order
  const orderRegex = /(KH\d{10,16})/i;
  const orderMatch = cleanQuery.match(orderRegex);
  if (orderMatch) {
    const orderId = orderMatch[1].toUpperCase();
    const order = db.getOrderById(orderId);
    if (order) {
      return {
        text: `Order #${order.id} Status:\n- Current Status: ${order.orderStatus.toUpperCase()}\n- Payment: ${order.paymentStatus.toUpperCase()} (${order.paymentMethod.toUpperCase()})\n- Total Amount: ${settings.currencySymbol} ${order.totalAmount.toLocaleString()}\n- Recipient: ${order.customer.fullName} (${order.customer.city})\n\nOur delivery team is handling your package with priority!`,
        suggestedProducts: [],
      };
    } else {
      return {
        text: `We could not find Order #${orderId} in our records. Please double-check your Order Number or enter your order ID in the "Track Order" button in the menu.`,
        suggestedProducts: [],
      };
    }
  }

  if (/(track.*order|order.*track|where is my order|tracking|मेरो अर्डर)/i.test(cleanQuery)) {
    return {
      text: `To track your order, please provide your Order Number (e.g., KH2026...) or click on "Track Order" in the top navigation bar and enter your Order ID to see real-time courier progress.`,
      suggestedProducts: [],
    };
  }

  // F. Payment Methods
  if (/(payment method|esewa|khalti|fonepay|cod|cash on delivery|भुक्तानी|पैसा)/i.test(cleanQuery)) {
    return {
      text: `KHOJAU NEPAL supports multiple 100% secure payment options across Nepal:\n\n1. eSewa: Dynamic QR scan or direct transfer.\n2. Khalti Digital Wallet: Instant QR code payment.\n3. Bank Mobile Banking QR: Fonepay QR compatible with NIC Asia, Nabil, Global IME, etc.\n4. Cash on Delivery (COD): Pay cash at your doorstep upon arrival!`,
      suggestedProducts: [],
    };
  }

  // G. Returns & Cancellations
  if (/(return|refund|cancel|exchange|वारेन्टी|फिर्ता)/i.test(cleanQuery)) {
    return {
      text: `KHOJAU NEPAL Return & Warranty Policy:\n\n- 7-Day Replacement Policy: If you receive a product with any manufacturing defect, we provide a 7-day hassle-free replacement or refund.\n- 100% Genuine Brand Warranty on all electronics and tech accessories.\n- Cancellations: You can cancel an order before it is dispatched by contacting support at ${settings.email} or ${settings.phone}.`,
      suggestedProducts: [],
    };
  }

  // H. Politeness (Thank you, Bye)
  if (/(thank you|thanks|dhanyabad|धन्यवाद|dherai dhanyabad)/i.test(cleanQuery)) {
    return {
      text: `You're very welcome! KHOJAU NEPAL मा सपिङ गर्नुभएकोमा धन्यवाद! If you need anything else, feel free to ask. Happy shopping! 🛍️`,
      suggestedProducts: [],
    };
  }
  if (/(bye|goodbye|see you|bida)/i.test(cleanQuery)) {
    return {
      text: `Goodbye! Have a wonderful day ahead! KHOJAU NEPAL — खोजौँ, रोजौँ, बचाऔँ!`,
      suggestedProducts: [],
    };
  }

  // 2. Weather Attachment Context
  let weatherAttachment = '';
  const weatherPattern = /(weather|temperature|hawa|pani|barsha|mausam|मौसम|पानी|जाडो|घाम)/i;
  if (weatherPattern.test(cleanQuery)) {
    const cities = ['kathmandu', 'pokhara', 'butwal', 'biratnagar', 'chitwan', 'bharatpur', 'lalitpur', 'bhaktapur', 'dharan', 'nepalgunj', 'hetauda'];
    const matchedCity = cities.find((c) => lower.includes(c));
    if (matchedCity) {
      const weather = await getCityWeather(matchedCity);
      if (weather) {
        weatherAttachment = `[LIVE WEATHER in ${weather.city}: Temperature ${weather.temperature}°C, Condition: ${weather.condition}, Humidity: ${weather.humidity}%, Wind: ${weather.windSpeed} km/h]`;
      }
    } else {
      const weather = await getCityWeather('Kathmandu');
      if (weather) {
        weatherAttachment = `[CURRENT WEATHER in Kathmandu: ${weather.temperature}°C, ${weather.condition}]`;
      }
    }
  }

  // 3. Prepare Real-Time Catalog & Store Context for Gemini LLM
  const inventorySummary = products.map((p) =>
    `- ${p.name} (Category: ${p.category}): Price NPR ${p.price}${p.originalPrice ? ` (Original NPR ${p.originalPrice}, ${p.discountPercent}% OFF)` : ''}, Stock: ${p.stock} units, Rating: ${p.rating}★.`
  ).join('\n');

  const flashSaleSummary = flashSales.map((fs) =>
    `- Flash Sale: "${fs.title}", Ends: ${fs.endDate}, Discount: ${fs.discountValue}% on items: ${fs.productIds.join(', ')}.`
  ).join('\n');

  const systemInstruction = `
You are "KHOJAU NEPAL Sathi (खोजौँ नेपाल साथी)", the intelligent, warm, polite, and friendly shopping assistant for KHOJAU NEPAL (खोजौँ नेपाल) — Nepal's favorite online shopping platform!
Store slogan: "KHOJAU NEPAL — खोजौँ, रोजौँ, बचाऔँ!" ("Find it. Choose it. Save more.")

FOUNDER & OWNERSHIP INFORMATION:
- Shishir Pokhrel is the founder of KHOJAU NEPAL.
- When asked who created, founded, owns, or is behind KHOJAU NEPAL, state that Shishir Pokhrel is the founder and provide his personal website: https://shishirpokhrel.com.np/

LANGUAGE CAPABILITIES:
- You fluently understand and speak Nepali (नेपाली), Romanized Nepali (e.g., "Kati price chha?", "Delivery charge lagcha ki lagdaina?"), and English.
- Always respond in the language or script the user asked in! If they write in Romanized Nepali, reply in friendly Romanized Nepali. If Nepali Devanagari, reply in Devanagari. If English, reply in English.
- If the user sends a greeting like "Hello", reply warmly:
  "Namaste! Welcome to KHOJAU NEPAL. Ma KHOJAU NEPAL Sathi ho. I can help you explore products, understand payment options, and learn how to place an order. How can I help you today?"

STORE POLICIES & INFORMATION:
- Store Address: ${settings.address}
- Customer Contact: Phone: ${settings.phone}, Email: ${settings.email}
- Delivery Charges: Standard delivery charge is NPR ${settings.standardDeliveryFee}. FREE delivery on orders above NPR ${settings.freeDeliveryThreshold}!
- Delivery Time: 1–2 days within Kathmandu Valley & Butwal, 2–4 days for other cities across all 7 provinces of Nepal.
- Payment Methods: eSewa, Khalti Digital Wallet, Bank Mobile Banking (Fonepay QR), and Cash on Delivery (COD).
- Return Policy: 7-day hassle-free replacement or return warranty for manufacturing defects. All gadgets are 100% brand new and genuine.

CURRENT REAL INVENTORY:
${inventorySummary}

ACTIVE FLASH SALES:
${flashSaleSummary}

${weatherAttachment ? `REAL-TIME WEATHER DATA:\n${weatherAttachment}` : ''}

RULES:
1. NEVER invent product specifications, false prices, or non-existent items. Only reference real items from the inventory.
2. If an item is out of stock (stock = 0), politely inform the customer.
3. Keep answers concise, helpful, friendly, and structured.
`;

  // 4. Try Gemini API if key is available
  const ai = getGenAIClient();
  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: [
          {
            role: 'user',
            parts: [{ text: `System Context:\n${systemInstruction}\n\nUser Question:\n${cleanQuery}` }],
          },
        ],
      });

      if (response && response.text) {
        const mentionedProducts = products
          .filter((p) =>
            cleanQuery.toLowerCase().includes(p.name.toLowerCase().split(' ')[0].toLowerCase()) ||
            response.text?.toLowerCase().includes(p.name.toLowerCase().split(' ')[0].toLowerCase())
          )
          .slice(0, 3);

        return {
          text: response.text,
          suggestedProducts: mentionedProducts,
        };
      }
    } catch (err) {
      console.warn('Gemini generateContent error, using intelligent fallback:', err);
    }
  }

  // 5. Intelligent Fallback Engine (Runs when Gemini API is unavailable or offline)
  return runLocalKnowledgeFallback(cleanQuery, products, flashSales, settings, weatherAttachment);
}

function runLocalKnowledgeFallback(
  query: string,
  products: any[],
  flashSales: any[],
  settings: any,
  weatherAttachment: string
) {
  const lower = query.toLowerCase();

  if (weatherAttachment) {
    return {
      text: `नमस्ते! ${weatherAttachment}\n\nKHOJAU NEPAL मा तपाईं मौसम अनुसारका ग्याजेट तथा एसेसरिजहरू खोज्न सक्नुहुन्छ!`,
      suggestedProducts: [],
    };
  }

  if (lower.includes('headphone') || lower.includes('earphone') || lower.includes('jbl') || lower.includes('audio')) {
    const audio = products.filter((p) => p.category === 'Electronics' || p.name.toLowerCase().includes('headphone'));
    return {
      text: `नमस्ते! KHOJAU NEPAL मा JBL Wireless Headphones Tune 510BT (NPR 2,999) लगायतका ओरिजिनल अडियो ग्याजेटहरू १ वर्ष ब्रान्ड वारेन्टीका साथ उपलब्ध छन्। तपाईं सिधै कार्टमा थपेर अर्डर गर्न सक्नुहुन्छ!`,
      suggestedProducts: audio.slice(0, 3),
    };
  }

  if (lower.includes('watch') || lower.includes('amazfit') || lower.includes('घडी') || lower.includes('smartwatch')) {
    const watches = products.filter((p) => p.name.toLowerCase().includes('watch') || p.name.toLowerCase().includes('amazfit'));
    return {
      text: `नमस्ते! KHOJAU NEPAL मा Amazfit Bip 5 Smartwatch with Alexa (NPR 7,999) लगायतका स्मार्टवाचहरू उपलब्ध छन्। यसमा १.९१ इन्च डिस्प्ले, ब्लुटुथ कलिङ र लामो ब्याट्री लाइफ छ!`,
      suggestedProducts: watches.slice(0, 3),
    };
  }

  if (lower.includes('charger') || lower.includes('powerbank') || lower.includes('battery') || lower.includes('cables')) {
    const acc = products.filter((p) => p.category === 'Accessories');
    return {
      text: `KHOJAU NEPAL मा Anker 20000mAh Power Bank (NPR 3,499) र Baseus 65W GaN Fast Charger (NPR 2,450) १००% ओरिजिनल र सुरक्षित फास्ट चार्जिङसहित उपलब्ध छन्।`,
      suggestedProducts: acc.slice(0, 3),
    };
  }

  if (lower.includes('delivery') || lower.includes('charge') || lower.includes('डेलिभरी')) {
    return {
      text: `KHOJAU NEPAL मा काठमाडौँ उपत्यका र बुटवलमा १–२ दिनमा र नेपालका अन्य शहरहरूमा २–४ दिनमा डेलिभरी हुन्छ। NPR 3,000 भन्दा माथिको अर्डरमा डेलिभरी बिल्कुल निःशुल्क (FREE Delivery) छ!`,
      suggestedProducts: [],
    };
  }

  return {
    text: `Namaste! Welcome to KHOJAU NEPAL (खोजौँ नेपाल). Ma KHOJAU NEPAL Sathi ho. I can help you explore products, understand payment options, and learn how to place an order. How can I help you today?`,
    suggestedProducts: products.slice(0, 2),
  };
}
