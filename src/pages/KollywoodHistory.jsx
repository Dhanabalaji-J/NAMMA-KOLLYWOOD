import Header from '../components/Header';
import HomeDownside from '../components/HomeDownside';

const chapters = [
  ['01', 'The Beginning', 'How Tamil motion pictures emerged and the foundations of Tamil cinema were established.'],
  ['02', 'The Talkie Era', 'The transition from silent films to sound transformed storytelling, music and performance.'],
  ['03', 'Studio & Golden Years', 'Major studios, stars, writers, composers and directors shaped a recognizable Tamil film culture.'],
  ['04', 'The New Wave', 'New filmmakers, realistic storytelling and changing social themes broadened Tamil cinema.'],
  ['05', 'The 1990s', 'The decade brought major changes in technology, music, stars, commercial cinema and international visibility.'],
  ['06', 'The 2000s', 'Digital workflows, new genres and a new generation of filmmakers and performers reshaped the industry.'],
  ['07', 'Modern Kollywood', 'Contemporary Tamil cinema combines theatrical spectacle, independent voices, global audiences and streaming.'],
  ['08', 'Kollywood Today', 'A living industry whose history continues to grow through films, people, music and audiences.'],
];

export default function KollywoodHistory() {
  return <><Header /><main className="history-page"><span className="eyebrow">THE STORY OF TAMIL CINEMA</span><h1>Kollywood History</h1><p className="history-intro">Read the story of Tamil cinema — from its early foundations to the modern Kollywood era.</p><div className="history-timeline">{chapters.map(([no, title, text]) => <article className="history-card" key={no}><span>{no}</span><div><h2>{title}</h2><p>{text}</p></div></article>)}</div><div className="history-note"><strong>Our goal</strong><p>This section will be expanded into a detailed, year-by-year history with major films, pioneers, studios, directors, actors, music, technology and milestones.</p></div></main><HomeDownside /></>;
}
