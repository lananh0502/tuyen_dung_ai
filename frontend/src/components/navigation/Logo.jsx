import { Link } from "react-router-dom";

// wordmark: hien them chu "AT Careers" canh logo (dung o thanh dieu huong cong khai)
export default function Logo({ wordmark = false }) {
  return (
    <Link
      to="/"
      className={wordmark ? "logo ck-logo" : "logo"}
      aria-label="AT — Trang chủ"
    >
      <img src="/at-logo.svg" alt="AT" width="42" height="42" />
      {wordmark && (
        <span className="ck-wordmark" aria-hidden="true">
          AT <span>Careers</span>
        </span>
      )}
    </Link>
  );
}
