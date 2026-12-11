import { HelpDialog } from '../components/Controls.jsx';

const iconPaths = {
  people: 'M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4m-6-6a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm4-4a4 4 0 0 1 0 8',
  swap: 'M3 8h17m-4-4 4 4-4 4m5 4H4m4-4-4 4 4 4',
  search: 'm16 16 5 5m-3-10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  radar: 'M12 12l7-7m-7 3a4 4 0 1 0 4 4m5-4a10 10 0 1 1-5-5',
  exit: 'M13 4H5v16h8m-3-8h11m-4-4 4 4-4 4',
  shield: 'M12 22c4-2 8-5 8-11V5l-8-3-8 3v6c0 6 4 9 8 11Zm-3-10 2 2 4-4',
};

function ArenaArt() {
  return (
    <svg className="event-hero__arena" viewBox="0 0 420 240" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <ellipse cx="222" cy="105" rx="170" ry="63" />
        <ellipse cx="222" cy="105" rx="136" ry="48" />
        <ellipse cx="222" cy="105" rx="101" ry="33" />
        <path d="M52 105v48c0 35 76 63 170 63s170-28 170-63v-48" />
        <path d="M52 129c0 35 76 63 170 63s170-28 170-63M88 146v46m40-33v46m46-39v48m48-47v49m48-50v48m46-55v46m40-59v46" />
        <path d="M187 93h70l19 24H168l19-24Zm35 0v24" />
      </g>
    </svg>
  );
}

export default function EventHome({ event, actions }) {
  return (
    <>
      <section className="hero event-hero" aria-labelledby="event-heading">
        <ArenaArt />
        <div className="event-hero__copy">
          <p className="eyebrow">Private event access</p>
          <h1 id="event-heading">{event.name}</h1>
          <p>{event.venue}</p>
        </div>
      </section>
      <section className="event-workflows" aria-labelledby="workflow-heading">
        <h2 id="workflow-heading">
          {event.principal_type === 'staff' ? 'Staff destinations' : 'Your game day'}
        </h2>
        {actions.length > 0 ? (
          <ol className="event-grid" role="list">
            {actions.map(({ path, label, icon }, index) => (
              <li key={path}>
                <a className="card event-card" href={path}>
                  <span className="event-card__top" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="24" height="24" focusable="false">
                      <path
                        d={iconPaths[icon]}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                  </span>
                  <span className="event-card__label">
                    {label}<span aria-hidden="true">→</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        ) : <p>No destinations are available for this account.</p>}
      </section>
      <section className="card guest-services" aria-labelledby="guest-services-heading">
        <div>
          <h2 id="guest-services-heading">Guest Services</h2>
          <p>Find help for your event.</p>
        </div>
        <HelpDialog title="Guest Services" triggerLabel="Get help">
          <p className="venue-help">{event.help || 'No event help instructions are available.'}</p>
        </HelpDialog>
      </section>
    </>
  );
}
