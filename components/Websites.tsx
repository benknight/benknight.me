import Image from 'next/image';
import Link from 'next/link';
import data from '../data/websites.json';

interface Website {
  name: string;
  /** The address as shown on the page. */
  url: string;
  /** Year it was built or launched. */
  year: number;
  /** Last year, for a site that ran over several. */
  until?: number;
  /** Where the address links to. Only for sites that are still online as Ben built them. */
  link?: string;
  /** Page on this site that shows an old copy. */
  archive?: string;
  /** Screenshot in public/websites. */
  image?: string;
}

const websites: Website[] = data.websites;

function Screenshot({ website }: { website: Website }) {
  const shape =
    'block w-full aspect-[16/10] m-0 rounded-xs ring-1 ring-black/10 dark:ring-white/10';
  if (!website.image) {
    return <span className={`bg-stone-200 dark:bg-stone-700 ${shape}`} />;
  }
  const src = `/websites/${website.image}`;
  return (
    <a href={src}>
      <Image
        src={src}
        width={1280}
        height={800}
        sizes="(min-width: 640px) 330px, 100vw"
        alt={`Screenshot of ${website.name}`}
        className={`object-cover object-top ${shape}`}
      />
    </a>
  );
}

export default function Websites() {
  return (
    <ul className="list-none pl-0 grid sm:grid-cols-2 gap-x-6 gap-y-8">
      {websites.map(website => (
        <li key={website.url} className="min-w-0 m-0 pl-0">
          <Screenshot website={website} />
          <div className="mt-2 leading-snug">
            <strong>{website.name}</strong>, {website.year}
            {website.until && `–${website.until}`}
          </div>
          <div className="text-base break-words">
            {website.link ? <a href={website.link}>{website.url}</a> : website.url}
            {website.archive && (
              <>
                {' '}
                (<Link href={website.archive}>old copy</Link>)
              </>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
