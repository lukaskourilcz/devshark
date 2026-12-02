/**
 * Native attributes for fields that take a code rather than words (match
 * codes, vouchers). Phones otherwise autocorrect, capitalise or suggest
 * saved text into them. Astryx TextInput passes unknown props through to the
 * <input> but does not type them, hence the plain object to spread.
 */
export const codeInputHints: object = {
  autoComplete: 'off',
  autoCapitalize: 'characters',
  autoCorrect: 'off',
  spellCheck: false,
};
