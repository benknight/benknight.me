import { Highlight } from '../lib/highlights';

export default function HighlightQuote({ highlight }: { highlight: Highlight }) {
  return (
    <figure>
      <blockquote>
        {highlight.text.split(/\n+/).map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </blockquote>
    </figure>
  );
}
