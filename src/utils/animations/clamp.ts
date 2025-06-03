const clamp = (
  value: number,
  lowerBound: number,
  upperBound: number,
): number => Math.min(Math.max(lowerBound, value), upperBound)

export default clamp
