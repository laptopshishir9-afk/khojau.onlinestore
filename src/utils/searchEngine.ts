import { Product } from '../types/index.ts';

export interface SearchFilters {
  categories: string[];
  brands: string[];
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  minRating?: number;
}

export type SortOption = 'relevance' | 'price_asc' | 'price_desc' | 'newest' | 'rating';

export interface SearchResultItem {
  product: Product;
  score: number;
  matchedFields: string[];
}

export interface SearchEngineResult {
  items: SearchResultItem[];
  totalMatches: number;
  availableCategories: { name: string; count: number }[];
  availableBrands: { name: string; count: number }[];
  priceRange: { min: number; max: number };
  query: string;
  suggestedCorrection?: string;
}

// Common tech / brand terms recognized in Nepal e-commerce
const RECOGNIZED_BRANDS = [
  'JBL',
  'Xiaomi',
  'Redmi',
  'Amazfit',
  'boAt',
  'Nike',
  'Anker',
  'Baseus',
  'Logitech',
  'ESR',
  'UGREEN',
  'Apple',
  'Samsung',
  'Sony',
];

// Common typo corrections
const TYPO_MAP: Record<string, string> = {
  headfon: 'headphone',
  headfones: 'headphones',
  earfon: 'earphone',
  earfones: 'earphones',
  redme: 'redmi',
  redmee: 'redmi',
  radmi: 'redmi',
  cvr: 'cover',
  covr: 'cover',
  cove: 'cover',
  speker: 'speaker',
  spkr: 'speaker',
  watche: 'watch',
  wach: 'watch',
  chargr: 'charger',
  moblie: 'mobile',
  mobil: 'mobile',
  powebank: 'powerbank',
  nik: 'nike',
};

// Normalize text for token comparison
export function cleanTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 0 && !['for', 'the', 'and', 'in', 'with', 'of', 'to', 'a', 'an'].includes(t));
}

// Extract brand from product data
export function extractProductBrand(product: Product): string {
  const combined = `${product.name} ${product.sku} ${product.description}`;
  for (const brand of RECOGNIZED_BRANDS) {
    const reg = new RegExp(`\\b${brand}\\b`, 'i');
    if (reg.test(combined)) {
      return brand;
    }
  }
  return 'KHOJAU Choice';
}

// Compute relevance score for a product given query tokens
export function scoreProduct(product: Product, query: string, queryTokens: string[]): { score: number; matchedFields: string[] } {
  if (queryTokens.length === 0) {
    return { score: 1, matchedFields: [] };
  }

  const cleanName = product.name.toLowerCase();
  const cleanCat = product.category.toLowerCase();
  const cleanDesc = product.description.toLowerCase();
  const cleanSku = (product.sku || '').toLowerCase();
  const brand = extractProductBrand(product).toLowerCase();
  const lowerQuery = query.toLowerCase().trim();

  let score = 0;
  const matchedFields: string[] = [];

  // Exact full phrase match in name gets enormous boost
  if (cleanName.includes(lowerQuery)) {
    score += 180;
    matchedFields.push('name_exact');
  } else if (cleanDesc.includes(lowerQuery)) {
    score += 50;
    matchedFields.push('desc_exact');
  }

  // Token-by-token matching
  let matchedTokenCount = 0;

  for (const token of queryTokens) {
    let tokenMatched = false;

    // Direct token in name
    if (cleanName.includes(token)) {
      score += 45;
      tokenMatched = true;
      if (!matchedFields.includes('name')) matchedFields.push('name');
    }

    // Direct token in brand
    if (brand.includes(token)) {
      score += 40;
      tokenMatched = true;
      if (!matchedFields.includes('brand')) matchedFields.push('brand');
    }

    // Direct token in category
    if (cleanCat.includes(token)) {
      score += 30;
      tokenMatched = true;
      if (!matchedFields.includes('category')) matchedFields.push('category');
    }

    // Direct token in SKU (model codes like 510, a3, etc.)
    if (cleanSku.includes(token)) {
      score += 35;
      tokenMatched = true;
      if (!matchedFields.includes('sku')) matchedFields.push('sku');
    }

    // Direct token in description
    if (cleanDesc.includes(token)) {
      score += 15;
      tokenMatched = true;
      if (!matchedFields.includes('description')) matchedFields.push('description');
    }

    if (tokenMatched) {
      matchedTokenCount++;
    }
  }

  // Bonus if ALL tokens match
  if (matchedTokenCount === queryTokens.length && queryTokens.length > 1) {
    score += 60;
  }

  // Small tie-breaker boosts for high ratings & best-sellers
  if (score > 0) {
    score += (product.rating || 0) * 2;
    score += Math.min(10, (product.reviewCount || 0) * 0.05);
    if (product.isBestSeller) score += 5;
    if (product.stock > 0) score += 5;
  }

  return { score, matchedFields };
}

// Check typo corrections
export function getTypoSuggestion(rawQuery: string): string | undefined {
  const words = rawQuery.toLowerCase().split(/\s+/);
  let changed = false;
  const corrected = words.map((w) => {
    if (TYPO_MAP[w]) {
      changed = true;
      return TYPO_MAP[w];
    }
    return w;
  });
  return changed ? corrected.join(' ') : undefined;
}

// Main Search & Filter execution engine
export function executeSearch(
  products: Product[],
  rawQuery: string,
  filters: SearchFilters,
  sortBy: SortOption = 'relevance'
): SearchEngineResult {
  const query = rawQuery.trim();
  const queryTokens = cleanTokens(query);
  const suggestedCorrection = getTypoSuggestion(query);

  // 1. Calculate relevance scores for all products
  let scoredItems: SearchResultItem[] = products.map((product) => {
    const { score, matchedFields } = scoreProduct(product, query, queryTokens);
    return { product, score, matchedFields };
  });

  // If a search query is provided, retain items that actually matched (score > 0)
  if (queryTokens.length > 0) {
    scoredItems = scoredItems.filter((item) => item.score > 0);
  }

  // 2. Compute available categories and brands from matching pool (before user filters)
  const categoryCountMap = new Map<string, number>();
  const brandCountMap = new Map<string, number>();
  let minFoundPrice = Infinity;
  let maxFoundPrice = 0;

  for (const item of scoredItems) {
    const cat = item.product.category;
    categoryCountMap.set(cat, (categoryCountMap.get(cat) || 0) + 1);

    const b = extractProductBrand(item.product);
    brandCountMap.set(b, (brandCountMap.get(b) || 0) + 1);

    if (item.product.price < minFoundPrice) minFoundPrice = item.product.price;
    if (item.product.price > maxFoundPrice) maxFoundPrice = item.product.price;
  }

  const availableCategories = Array.from(categoryCountMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const availableBrands = Array.from(brandCountMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  // 3. Apply active filters
  let filteredItems = scoredItems.filter((item) => {
    const p = item.product;

    // Category filter
    if (filters.categories && filters.categories.length > 0) {
      if (!filters.categories.includes(p.category)) {
        return false;
      }
    }

    // Brand filter
    if (filters.brands && filters.brands.length > 0) {
      const pBrand = extractProductBrand(p);
      if (!filters.brands.includes(pBrand)) {
        return false;
      }
    }

    // Price range filter
    if (filters.minPrice !== undefined && p.price < filters.minPrice) {
      return false;
    }
    if (filters.maxPrice !== undefined && p.price > filters.maxPrice) {
      return false;
    }

    // In-stock only
    if (filters.inStockOnly && p.stock <= 0) {
      return false;
    }

    // Rating filter
    if (filters.minRating !== undefined && (p.rating || 0) < filters.minRating) {
      return false;
    }

    return true;
  });

  // 4. Sort results
  filteredItems.sort((a, b) => {
    switch (sortBy) {
      case 'relevance':
        return b.score - a.score;
      case 'price_asc':
        return a.product.price - b.product.price;
      case 'price_desc':
        return b.product.price - a.product.price;
      case 'newest':
        return new Date(b.product.createdAt || 0).getTime() - new Date(a.product.createdAt || 0).getTime();
      case 'rating':
        return (b.product.rating || 0) - (a.product.rating || 0);
      default:
        return b.score - a.score;
    }
  });

  return {
    items: filteredItems,
    totalMatches: filteredItems.length,
    availableCategories,
    availableBrands,
    priceRange: {
      min: minFoundPrice === Infinity ? 0 : minFoundPrice,
      max: maxFoundPrice === 0 ? 15000 : maxFoundPrice,
    },
    query,
    suggestedCorrection,
  };
}
