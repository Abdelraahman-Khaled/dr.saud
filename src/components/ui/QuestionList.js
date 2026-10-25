// Expandable question/answer list built on native <details> elements.
export default function QuestionList({ items }) {
  return (
    <div className="page-questions">
      {items.map(([question, answer]) => (
        <details key={question}>
          <summary>
            {question}
            <span>+</span>
          </summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  );
}
