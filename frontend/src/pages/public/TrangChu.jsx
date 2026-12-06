export default function TrangChu({ searchForm, children }) {
  return (
    <div className="container home">
      <section className="hero job-search-hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <h1 id="home-title">Tìm công việc <em>phù hợp</em> với bạn</h1>
          <p>Khám phá cơ hội nghề nghiệp tại AT, gửi hồ sơ và theo dõi tiến độ ứng tuyển.</p>
        </div>
        {searchForm}
        <div className="home-portrait" aria-hidden="true">
          <img src="/at-careers.webp" alt="" width="640" height="800" fetchPriority="high" />
        </div>
      </section>
      {children}
    </div>
  );
}
