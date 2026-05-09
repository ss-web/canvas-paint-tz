export function debounce<T extends (...args: any[]) => any>(
  func: T,
  timeout = 200,
): (...args: Parameters<T>) => void {
  let timer: NodeJS.Timeout;
  return function (this: void, ...args: Parameters<T>) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      func.apply(this, args);
    }, timeout);
  };
}


