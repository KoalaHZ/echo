/** Android back button: close the top overlay (word sheet, whole-text reading) before anything else. */
const stack: (() => void)[] = [];

export function onBack(close: () => void): () => void {
  stack.push(close);
  return () => {
    const i = stack.lastIndexOf(close);
    if (i >= 0) stack.splice(i, 1);
  };
}

/** Returns true when an overlay handled the back press. */
export function handleBack(): boolean {
  const top = stack.pop();
  if (!top) return false;
  top();
  return true;
}

/** Ask the practice screen to open whole-text reading for the current text (from the texts screen). */
export const pending: {readAll:boolean; courseGroup?:import("./lessonOrder").LessonGroup} = { readAll:false };
