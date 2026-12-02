/**
 * True while an input method editor (IME) is composing text. The Enter that
 * confirms a Chinese, Japanese or Korean candidate arrives as a keydown with
 * `isComposing` set (Safari reports keyCode 229 instead), so Enter-to-submit
 * handlers must ignore it or they submit half-typed text.
 */
export function isImeComposing(event: KeyboardEvent | { nativeEvent: KeyboardEvent }): boolean {
  const native = 'nativeEvent' in event ? event.nativeEvent : event;
  return native.isComposing || native.keyCode === 229;
}
