import ContactButton from './ContactButton';

// "Next step" call to action at the bottom of inner pages.
export default function EndCta({ dict, topic }) {
  return (
    <section className="page-end-cta">
      <div>
        <span className="kicker">{dict.endCta.kicker}</span>
        <h2>{dict.endCta.title}</h2>
        <p>{dict.endCta.text}</p>
      </div>
      <ContactButton whatsapp={dict.whatsapp} topic={topic} />
    </section>
  );
}
