/**
 * Format currency amount to Indian Rupees
 * @param amount - Number to format (can be number or string)
 * @returns Formatted string with ₹ symbol and proper formatting
 */
export const formatCurrency = (amount: number | string | undefined): string => {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : (amount || 0);
  
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(numAmount);
};

/**
 * Format currency amount with optional fallback
 * @param amount - Number to format (can be null/undefined/string)
 * @returns Formatted string or placeholder if amount is invalid
 */
export const formatCurrencyOptional = (amount: number | string | null | undefined): string => {
  if (amount === null || amount === undefined || amount === '') {
    return '₹--';
  }
  
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  if (isNaN(numAmount) || numAmount <= 0) {
    return '₹--';
  }
  
  return formatCurrency(numAmount);
};