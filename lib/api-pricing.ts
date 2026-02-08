/**
 * API Pricing Configuration and Cost Calculation Utilities
 * Based on Abacus.AI RouteLLM published rates
 */

export interface ModelPricing {
  model: string;
  inputPricePerMillion: number;  // Price per million input tokens
  outputPricePerMillion: number; // Price per million output tokens
}

/**
 * API pricing for all supported models (as of 2026)
 * Prices are in USD per million tokens
 * 
 * RouteLLM: Abacus.AI published rates
 * OpenAI: Official OpenAI API pricing
 * Gemini: Official Google Gemini API pricing
 */
export const MODEL_PRICING: Record<string, ModelPricing> = {
  // RouteLLM Models (via Abacus.AI)
  'gpt-5-mini': {
    model: 'gpt-5-mini',
    inputPricePerMillion: 0.150,
    outputPricePerMillion: 0.600,
  },
  'gemini-3-flash-preview': {
    model: 'gemini-3-flash-preview',
    inputPricePerMillion: 0.075,
    outputPricePerMillion: 0.300,
  },
  
  // OpenAI Direct API
  'gpt-4o-mini': {
    model: 'gpt-4o-mini',
    inputPricePerMillion: 0.150,    // $0.15 per 1M input tokens
    outputPricePerMillion: 0.600,   // $0.60 per 1M output tokens
  },
  
  // Google Gemini Direct API
  'gemini-2.0-flash-exp': {
    model: 'gemini-2.0-flash-exp',
    inputPricePerMillion: 0.0,      // Free during preview
    outputPricePerMillion: 0.0,     // Free during preview
  },
};

export interface CostCalculation {
  inputCost: number;
  outputCost: number;
  totalCost: number;
}

/**
 * Calculate the cost of an API request based on token usage
 * @param model - The model used (e.g., 'gpt-5-mini')
 * @param inputTokens - Number of input tokens
 * @param outputTokens - Number of output tokens
 * @returns Cost breakdown in USD
 */
export function calculateCost(
  model: string,
  inputTokens: number,
  outputTokens: number
): CostCalculation {
  const pricing = MODEL_PRICING[model];
  
  if (!pricing) {
    console.warn(`Unknown model pricing: ${model}, using gpt-5-mini as fallback`);
    const fallback = MODEL_PRICING['gpt-5-mini'];
    return {
      inputCost: (inputTokens / 1_000_000) * fallback.inputPricePerMillion,
      outputCost: (outputTokens / 1_000_000) * fallback.outputPricePerMillion,
      totalCost: ((inputTokens / 1_000_000) * fallback.inputPricePerMillion) + 
                 ((outputTokens / 1_000_000) * fallback.outputPricePerMillion),
    };
  }
  
  const inputCost = (inputTokens / 1_000_000) * pricing.inputPricePerMillion;
  const outputCost = (outputTokens / 1_000_000) * pricing.outputPricePerMillion;
  
  return {
    inputCost,
    outputCost,
    totalCost: inputCost + outputCost,
  };
}

/**
 * Format cost as a readable string
 * @param cost - Cost in USD
 * @returns Formatted string (e.g., "$0.0012" or "$0.00" for very small amounts)
 */
export function formatCost(cost: number): string {
  if (cost < 0.0001) {
    return '$0.00';
  }
  if (cost < 0.01) {
    return `$${cost.toFixed(4)}`;
  }
  return `$${cost.toFixed(2)}`;
}
