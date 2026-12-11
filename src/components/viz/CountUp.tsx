import { CountUpText } from "./CountUpText";

/**
 * Counts up to `value` once when scrolled into view. The final text is
 * formatted here, on the server, and handed to the browser as a string, so the
 * figure a reader ends on is exactly the one that was rendered and the browser
 * never has to build a number formatter while the page loads.
 */
export function CountUp({ value, decimals = 0, className = "" }: { value: number; decimals?: number; className?: string }) {
  const text = value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return <CountUpText value={value} decimals={decimals} text={text} className={className} />;
}
