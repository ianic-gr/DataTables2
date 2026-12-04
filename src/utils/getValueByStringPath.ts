export function getValueByStringPath(
  obj: object,
  path: string,
): unknown {
  return path.split(".").reduce<unknown>((acc, part: string) => {
    const arrayMatch = part.match(/^(\w+)\[(\d+)\]$/);
    if (arrayMatch) {
      const arrayName = arrayMatch[1]!;
      const index = Number.parseInt(arrayMatch[2]!, 10);
      const list = (acc as Record<string, unknown> | undefined)?.[arrayName];
      return (list as Record<number, unknown> | undefined)?.[index];
    }
    return (acc as Record<string, unknown> | undefined)?.[part];
  }, obj);
}
