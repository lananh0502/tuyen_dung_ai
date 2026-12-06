export function Loading({ text = "Đang tải dữ liệu…" }) {
  return (
    <div className="loading" role="status">
      <span className="spinner" />
      {text}
    </div>
  );
}
export function ErrorBox({ message, retry }) {
  return (
    <div className="error-box" role="alert">
      <p>{message}</p>
      {retry && (
        <button className="btn outline" onClick={retry}>
          Thử lại
        </button>
      )}
    </div>
  );
}
export function Empty({ title = "Chưa có dữ liệu", text }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      {text && <p>{text}</p>}
    </div>
  );
}
