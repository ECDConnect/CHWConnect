type ClassNameTypes = string | undefined;

export const classNames = (...classNames: ClassNameTypes[]): string => {
  if (!classNames || classNames.length === 0) return '';
  return classNames.join(' ');
};

// Base (unprefixed) Tailwind utilities that set the same CSS property.
export const utilityGroups = {
  fontSize: /^text-(xs|sm|base|lg|[2-9]?xl|\d+)$/,
  fontWeight:
    /^font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/,
  fontFamily: /^font-(body|h1|sans|serif|mono)$/,
  borderWidth: /^border(-\d+)?$/,
};

/**
 * Drop a component's default classes for each utility group the caller's
 * className also sets.
 *
 * When two classes set the same property, the one later in the stylesheet
 * wins, whatever their order in the class attribute. Tailwind 3 sorts a
 * utility's values alphabetically (so `font-normal` beats `font-bold`), which
 * differs from Tailwind 2's theme order. Removing the conflict avoids relying
 * on that order.
 */
export const withoutOverriddenBy = (
  styles: string,
  className: string | undefined,
  groups: RegExp[]
) => {
  if (!className) return styles;
  const callerClasses = className.split(/\s+/);
  const overridden = groups.filter((group) =>
    callerClasses.some((c) => group.test(c))
  );
  if (!overridden.length) return styles;
  return styles
    .split(/\s+/)
    .filter((c) => c && !overridden.some((group) => group.test(c)))
    .join(' ');
};
