import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import data from '../data/websites.json';

interface Design {
  /** Screenshot in public/websites. */
  image: string;
  /** When the design was used, or which version it is. Needed when a site has several. */
  label?: string;
  /** The one the page opens on. Otherwise that's the last. */
  main?: boolean;
}

interface Website {
  name: string;
  /** The address as shown on the page. */
  url: string;
  /** Year it was built or launched. */
  year: number;
  /** Last year, for a site that ran over several. */
  until?: number;
  /** What Ben did: "Design and code", "Design" or "Code". Left out until he confirms it. */
  role?: string;
  /** Which parts Ben worked on, when he didn't build the whole site. */
  note?: string;
  /** Where the address links to. Only for sites that are still online as Ben built them. */
  link?: string;
  /** Page on this site that shows an old copy. */
  archive?: string;
  /** Oldest first. */
  designs: Design[];
}

const websites: Website[] = data.websites;

function Screenshots({ website }: { website: Website }) {
  const { designs, name } = website;
  const [current, setCurrent] = useState(() => {
    const main = designs.findIndex(design => design.main);
    return main < 0 ? designs.length - 1 : main;
  });
  const { image, label } = designs[current];
  const src = `/websites/${image}`;
  return (
    <>
      <a href={src}>
        <Image
          src={src}
          width={1280}
          height={800}
          sizes="(min-width: 640px) 330px, 100vw"
          alt={`Screenshot of ${name}${label ? `, ${label}` : ''}`}
          className="block w-full aspect-[16/10] m-0 object-cover object-top rounded-xs ring-1 ring-black/10 dark:ring-white/10"
        />
      </a>
      {designs.length > 1 && (
        <div className="mt-2 grid grid-cols-5 gap-2">
          {designs.map((design, i) => (
            <button
              key={design.image}
              type="button"
              aria-label={`${name}, ${design.label}`}
              aria-pressed={i === current}
              title={design.label}
              onClick={() => setCurrent(i)}
              className={`cursor-pointer rounded-xs ring-1 ${
                i === current
                  ? 'ring-2 ring-stone-500 dark:ring-stone-300'
                  : 'ring-black/10 dark:ring-white/10 opacity-60 hover:opacity-100'
              }`}>
              <Image
                src={`/websites/${design.image}`}
                width={1280}
                height={800}
                sizes="64px"
                alt=""
                className="block w-full aspect-[16/10] m-0 object-cover object-top rounded-xs"
              />
            </button>
          ))}
        </div>
      )}
      {designs.length > 1 && (
        <div className="mt-1 text-sm text-stone-500 dark:text-stone-400">{label}</div>
      )}
    </>
  );
}

export default function Websites() {
  return (
    <ul className="list-none pl-0 grid sm:grid-cols-2 gap-x-6 gap-y-8">
      {websites.map(website => (
        <li key={website.url} className="min-w-0 m-0 pl-0">
          <Screenshots website={website} />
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
          {website.note && (
            <div className="text-base text-stone-500 dark:text-stone-400">
              {website.note}
            </div>
          )}
          {website.role && (
            <div className="text-base text-stone-500 dark:text-stone-400">
              {website.role}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
