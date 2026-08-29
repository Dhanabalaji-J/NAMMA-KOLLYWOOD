import { useState } from 'react';

const songs = [
  { title: 'Most liked Tamil songs', note: 'Popular picks will appear here' },
  { title: 'Latest Tamil hits', note: 'Music collection coming next' },
  { title: 'Evergreen classics', note: 'A curated Tamil playlist' },
  { title: '90s favourites', note: 'Nostalgic Tamil tracks' },
  { title: '2000s favourites', note: 'Fan-favourite soundtracks' },
];

const trailers = [
  { title: 'Popular Tamil trailers', note: 'Featured trailers' },
  { title: 'Latest trailers', note: 'New releases' },
  { title: 'Most watched trailers', note: 'Community favourites' },
  { title: 'Classic trailers', note: 'Tamil cinema memories' },
  { title: 'Upcoming movies', note: 'What to watch next' },
];

function SidebarSection({ title, icon, items, expanded, onToggle }) {
  const visible = expanded ? items : items.slice(0, 4);
  return (
    <section className="sidebar-section">
      <div className="sidebar-section-title">
        <h3>{icon} {title}</h3>
        <button type="button" onClick={onToggle}>{expanded ? 'Less' : 'View all'}</button>
      </div>
      <div className="sidebar-list">
        {visible.map((item, index) => (
          <div className="sidebar-list-item" key={item.title}>
            <span className="sidebar-rank">{index + 1}</span>
            <div>
              <strong>{item.title}</strong>
              <small>{item.note}</small>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function HomeSide() {
  const [songsExpanded, setSongsExpanded] = useState(false);
  const [trailersExpanded, setTrailersExpanded] = useState(false);

  return (
    <aside className="hide-on-mobile home-sidebar-new">
      <SidebarSection title="Most Liked Songs" icon="🎵" items={songs} expanded={songsExpanded} onToggle={() => setSongsExpanded(v => !v)} />
      <SidebarSection title="Popular Trailers" icon="🎬" items={trailers} expanded={trailersExpanded} onToggle={() => setTrailersExpanded(v => !v)} />
    </aside>
  );
}
