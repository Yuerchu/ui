/**
 * 把异步任务排成一队：后一个等前一个结束（成功或失败都算结束）再开始，一次只跑一个。
 * 给不能同时运行的东西用，比如 axe-core：上一次扫描没跑完就开始新的，会立刻抛 "Axe is already running"。
 */
export function createSerialQueue() {
  let tail: Promise<unknown> = Promise.resolve();
  return <T>(task: () => Promise<T>): Promise<T> => {
    const run = tail.then(task);
    // 前一个失败（比如超时）不能挡住后面的：队尾只关心它什么时候结束
    tail = run.catch(() => undefined);
    return run;
  };
}
