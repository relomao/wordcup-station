import { ArrowUpRight, MapPin, MessageCircle, Send } from 'lucide-react';
import type { FormEvent } from 'react';
import { NavLink } from 'react-router-dom';

import type { Data, Player, TeamIntelligence } from '../types';

interface RoutePageProps {
  route: string;
  data: Data;
  playerPosition: string;
  setPlayerPosition: (value: string) => void;
  setSelectedPlayer: (player: Player) => void;
  setSelectedTeam: (team: TeamIntelligence) => void;
  question: string;
  setQuestion: (value: string) => void;
  answer: string;
  loading: boolean;
  ask: (event: FormEvent) => Promise<void>;
}

export function RoutePage({
  route,
  data,
  playerPosition,
  setPlayerPosition,
  setSelectedPlayer,
  setSelectedTeam,
  question,
  setQuestion,
  answer,
  loading,
  ask,
}: RoutePageProps): JSX.Element {
  const groupedPlayers = data.players
    .filter((player) => playerPosition === '全部' || player.position === playerPosition)
    .reduce<Record<string, Player[]>>((groups, player) => {
      (groups[player.country] ||= []).push(player);
      return groups;
    }, {});

  const titleByRoute: Record<string, string> = {
    '/matches': '赛程中心',
    '/standings': '积分榜',
    '/players': '球员档案',
    '/venues': '城市与球场',
    '/community': '球迷社区',
  };
  const title = titleByRoute[route] || '页面未找到';

  return (
    <main className="route-page">
      <section className="route-hero">
        <span className="section-kicker">WORLD CUP STATION / {route.slice(1).toUpperCase()}</span>
        <h1>{title}</h1>
        <p>2026 世界杯信息，按主题整理，方便查找和比较。</p>
      </section>

      {route === '/matches' && <section className="route-content match-grid route-match-grid">{data.matches.map((match) => <article className="match-card" key={match.id}><div className="match-meta"><span>{match.status === 'finished' ? '已结束' : '即将开始'}</span><span>{new Date(match.kickoff).toLocaleDateString('zh-CN')}</span></div><div className="teams"><div><span className="flag">{match.home.flag}</span><b>{match.home.name}</b></div><strong>{match.status === 'finished' ? `${match.homeScore} — ${match.awayScore}` : 'VS'}</strong><div><span className="flag">{match.away.flag}</span><b>{match.away.name}</b></div></div><div className="match-footer"><span>{match.round}</span><span>{match.venue}</span></div></article>)}</section>}

      {route === '/standings' && <section className="route-content table route-table"><div className="table-row table-head"><span>#</span><span>球队</span><span>赛</span><span>胜</span><span>平</span><span>负</span><span>积分</span></div>{data.standings.map((team, index) => <div className="table-row" key={team.code}><span className="rank hot">{String(index + 1).padStart(2, '0')}</span><span className="team-name"><span>{team.flag}</span>{team.name}</span><span>{team.played}</span><span>{team.wins}</span><span>{team.draws}</span><span>{team.losses}</span><strong>{team.points}</strong></div>)}</section>}

      {route === '/players' && <section className="route-content"><div className="position-tabs route-tabs">{['全部', '门将', '后卫', '前锋', '边锋', '中场'].map((position) => <button className={playerPosition === position ? 'selected' : ''} key={position} onClick={() => setPlayerPosition(position)}>{position}</button>)}</div><div className="player-country-groups">{Object.entries(groupedPlayers).sort(([a], [b]) => a.localeCompare(b, 'zh-CN')).map(([country, players]) => <section className="country-group" key={country}><header><span className="country-flag"><img src={`https://flagcdn.com/w40/${(players[0].countryCode || '').toLowerCase()}.png`} alt="" onError={(event) => { event.currentTarget.style.display = 'none'; }} />{players[0].flag}</span><h2>{country}</h2><small>{players.length} 名球员</small></header><div className="player-grid">{players.map((player) => <button className="player-card" key={player.id} onClick={() => setSelectedPlayer(player)}><span className="player-avatar"><img src={player.avatarUrl || undefined} alt="" onError={(event) => { event.currentTarget.style.display = 'none'; }} />{player.name.slice(0, 1)}</span><span className="player-card-main"><strong>{player.name}</strong><small>{player.position} · {player.club}</small></span><span className="player-rating"><b>{player.rating}</b><small>OVR</small></span></button>)}</div></section>)}</div></section>}

      {route === '/venues' && <section className="route-content venue-grid">{data.venues.map((venue) => <article className="venue-card" key={venue.id}><span className={`venue-image venue-${venue.image}`}><MapPin size={20} /></span><span className="venue-copy"><strong>{venue.name}</strong><small>{venue.city} · {venue.capacity.toLocaleString()} 个座位</small></span><ArrowUpRight size={16} /></article>)}</section>}

      {route === '/community' && <section className="route-content community-layout"><div className="community-intro"><span className="ai-orb"><MessageCircle size={20} /></span><h2>问问球探</h2><p>关于赛程、球队、球员和城市，和本地 AI 球探聊聊。</p></div><form className="community-form" onSubmit={ask}><input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="比如：哪支球队的中场最强？" aria-label="球迷社区问题" required /><button className="primary" type="submit" disabled={loading}>{loading ? '回答中' : '发送问题'} <Send size={16} /></button></form>{answer && <div className="community-answer" aria-live="polite">{answer}</div>}<div className="community-links"><NavLink to="/players">浏览球员档案 <ArrowUpRight size={15} /></NavLink><NavLink to="/matches">查看完整赛程 <ArrowUpRight size={15} /></NavLink><NavLink to="/standings">查看积分榜 <ArrowUpRight size={15} /></NavLink></div></section>}
    </main>
  );
}
