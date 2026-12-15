const FAQ_ITEMS = [
  {
    q: 'Do you work with very early companies?',
    a: 'Yes. Seedling projects start at naming and a core identity, and we build the rest when you need it. About a third of our clients come to us before they have a product on a shelf.',
  },
  {
    q: 'What does “fixed quote” actually mean?',
    a: 'After a 45-minute call we send one price for the whole scope. If we underestimated, that’s our problem. Changes you ask for mid-project are priced before we start them, never after.',
  },
  {
    q: 'Can you work alongside our in-house team?',
    a: 'Most of the time we do. We hand over source files, a working guideline and two training sessions, so your team can keep the brand golden long after we leave.',
  },
  {
    q: 'Who will we actually work with?',
    a: 'The same three to five people from the first call to launch: a strategist, a design lead, a writer and a producer. No hand-offs to a junior team after the pitch.',
  },
];

export function FaqSection() {
  return (
    <section className="sec faq" id="faq" aria-labelledby="faq-h">
      <div className="grid">
        <div>
          <span className="eyebrow">
            <i />
            Questions
          </span>
          <h2 className="h2 faq-h2" id="faq-h" data-words="">
            Asked{' '}
            <span className="dim">
              <em>often.</em>
            </span>
          </h2>
        </div>
        <div id="qas">
          {FAQ_ITEMS.map((item) => (
            <div className="qa" key={item.q}>
              <button type="button" aria-expanded="false">
                <span>{item.q}</span>
                <i className="pm" />
              </button>
              <div className="a">
                <p>{item.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
