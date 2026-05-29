export function shuffleArray<T>(items: readonly T[]): T[] {
  const result = [...items];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    const currentValue = result[index]!;
    result[index] = result[randomIndex]!;
    result[randomIndex] = currentValue;
  }

  return result;
}
