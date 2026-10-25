export default function PageHeading({ eyebrow, title, description }) {
  return (
    <section className="inner-page-heading container">
      <span className="kicker">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </section>
  );
}
