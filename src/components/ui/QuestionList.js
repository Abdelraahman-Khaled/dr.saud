// Expandable question/answer list built on native <details> elements.
// Items are either [question, answer] text pairs (procedure pages) or { id, question, answer }
// objects whose answer is HTML from the dashboard editor (FAQ page).
export default function QuestionList({ items }) {
  return (
    <div className="page-questions">
      {items.map((item) =>
        Array.isArray(item) ? (
          <details key={item[0]}>
            <summary>
              {item[0]}
              <span>+</span>
            </summary>
            <p>{item[1]}</p>
          </details>
        ) : (
          <details key={item.id}>
            <summary>
              {item.question}
              <span>+</span>
            </summary>
            <div className="rich-content" dangerouslySetInnerHTML={{ __html: item.answer }} />
          </details>
        ),
      )}
    </div>
  );
}
