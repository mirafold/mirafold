/** Native fixtures run in dedicated POSIX process groups. Killing only the
 * TypeScript worker leaves its engine alive after a timeout or assertion. */
export function stopNativeProcessGroup(pid: number | undefined): void {
  if (pid === undefined) return;
  try {
    process.kill(-pid, "SIGKILL");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ESRCH") throw error;
  }
}
