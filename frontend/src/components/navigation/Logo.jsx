import { Link } from "react-router-dom";

export default function Logo() {
  return (
    <Link to="/" className="logo" aria-label="AT — Trang chủ">
      <img src="/at-logo.svg" alt="AT" width="42" height="42" />
    </Link>
  );
}
