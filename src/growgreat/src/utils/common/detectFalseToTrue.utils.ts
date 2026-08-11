import { UpdateHealthCareWorkerTabsInputModelInput } from '@ecdlink/graphql';

export function detectFalseToTrueTabs(
  prev: UpdateHealthCareWorkerTabsInputModelInput,
  next: UpdateHealthCareWorkerTabsInputModelInput
): {
  changed: boolean;
  changedKeys: (keyof UpdateHealthCareWorkerTabsInputModelInput)[];
} {
  const changedKeys = (
    Object.keys(next) as (keyof UpdateHealthCareWorkerTabsInputModelInput)[]
  ).filter((key) => prev[key] === false && next[key] === true);

  return {
    changed: changedKeys.length > 0,
    changedKeys,
  };
}
