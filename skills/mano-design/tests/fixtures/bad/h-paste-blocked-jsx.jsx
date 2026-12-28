export function Code() {
  return (
    <form>
      <label htmlFor="code">验证码</label>
      <input id="code" name="code" onPaste={(e) => e.preventDefault()} />
      <button type="submit">验证</button>
    </form>
  );
}
