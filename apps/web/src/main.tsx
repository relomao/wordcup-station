import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  ChevronRight,
  MapPin,
  Play,
  Radio,
  Search,
  X,
} from 'lucide-react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, NavLink, useLocation, useNavigate } from 'react-router-dom';

import { RoutePage } from './components/RoutePage';
import { requestAiAnswer, requestJson } from './services/api';
import type { Data, HistoricalMatch, Match, NewsItem, Player, Standing, TeamIntelligence, Venue } from './types';
import './styles.css';

const demo: Data = {
  matches: [
    {
      id: 1,
      kickoff: '2026-06-11T03:00:00Z',
      home: { name: '阿根廷', code: 'ARG', flag: '🇦🇷' },
      away: { name: '法国', code: 'FRA', flag: '🇫🇷' },
      venue: '墨西哥城体育场',
      round: '小组赛 · A组',
      status: 'upcoming',
      homeScore: null,
      awayScore: null,
    },
    {
      id: 2,
      kickoff: '2026-06-12T18:00:00Z',
      home: { name: '巴西', code: 'BRA', flag: '🇧🇷' },
      away: { name: '西班牙', code: 'ESP', flag: '🇪🇸' },
      venue: '多伦多体育场',
      round: '小组赛 · B组',
      status: 'upcoming',
      homeScore: null,
      awayScore: null,
    },
    {
      id: 3,
      kickoff: '2026-06-10T18:00:00Z',
      home: { name: '德国', code: 'GER', flag: '🇩🇪' },
      away: { name: '日本', code: 'JPN', flag: '🇯🇵' },
      venue: '休斯敦体育场',
      round: '小组赛 · C组',
      status: 'finished',
      homeScore: 2,
      awayScore: 1,
    },
  ],
  standings: [
    {
      name: '阿根廷',
      code: 'ARG',
      flag: '🇦🇷',
      points: 7,
      played: 3,
      wins: 2,
      draws: 1,
      losses: 0,
      goalsFor: 6,
      goalsAgainst: 2,
    },
    {
      name: '法国',
      code: 'FRA',
      flag: '🇫🇷',
      points: 6,
      played: 3,
      wins: 2,
      draws: 0,
      losses: 1,
      goalsFor: 5,
      goalsAgainst: 2,
    },
    {
      name: '巴西',
      code: 'BRA',
      flag: '🇧🇷',
      points: 4,
      played: 3,
      wins: 1,
      draws: 1,
      losses: 1,
      goalsFor: 4,
      goalsAgainst: 3,
    },
    {
      name: '西班牙',
      code: 'ESP',
      flag: '🇪🇸',
      points: 3,
      played: 3,
      wins: 1,
      draws: 0,
      losses: 2,
      goalsFor: 3,
      goalsAgainst: 5,
    },
  ],
  news: [
    {
      title: '三座主办城市，三种完全不同的足球性格',
      summary:
        '从墨西哥城的高原节奏，到纽约的霓虹夜场，我们提前走进 2026 世界杯的主场。',
      category: '城市漫游',
      readTime: '6 min read',
    },
    {
      title: '为什么这支法国队依然是夺冠第一热门？',
      summary: '年轻天才、成熟中轴线，以及德尚留下的战术遗产。',
      category: '战术拆解',
      readTime: '9 min read',
    },
    {
      title: '球迷指南：第一次去现场看世界杯',
      summary: '从购票、交通到球场周边的每一个细节，这份指南请收好。',
      category: '观赛指南',
      readTime: '4 min read',
    },
  ],
  venues: [
    {
      id: 1,
      name: '阿兹台克体育场',
      city: '墨西哥城',
      capacity: 87523,
      image: 'azteca',
    },
    {
      id: 2,
      name: '大都会体育场',
      city: '纽约 / 新泽西',
      capacity: 82500,
      image: 'metlife',
    },
    {
      id: 3,
      name: 'BC Place',
      city: '温哥华',
      capacity: 54500,
      image: 'bcplace',
    },
  ],
  players: [
    { id: 1, name: '基利安·姆巴佩', country: '法国', flag: '🇫🇷', position: '前锋', club: '皇家马德里', rating: 92, pace: 97, shooting: 92, passing: 85, dribbling: 94, defending: 39, physical: 88 },
    { id: 2, name: '利昂内尔·梅西', country: '阿根廷', flag: '🇦🇷', position: '前锋', club: '迈阿密国际', rating: 91, pace: 85, shooting: 92, passing: 96, dribbling: 96, defending: 38, physical: 65 },
    { id: 3, name: '维尼修斯·儒尼奥尔', country: '巴西', flag: '🇧🇷', position: '边锋', club: '皇家马德里', rating: 90, pace: 95, shooting: 88, passing: 81, dribbling: 94, defending: 32, physical: 79 },
    { id: 4, name: '裘德·贝林厄姆', country: '英格兰', flag: '🏴', position: '中场', club: '皇家马德里', rating: 90, pace: 82, shooting: 87, passing: 89, dribbling: 88, defending: 78, physical: 85 },
    { id: 5, name: '罗德里', country: '西班牙', flag: '🇪🇸', position: '中场', club: '曼彻斯特城', rating: 89, pace: 65, shooting: 80, passing: 93, dribbling: 83, defending: 87, physical: 88 },
    { id: 6, name: '托尼·克罗斯', country: '德国', flag: '🇩🇪', position: '中场', club: '皇家马德里', rating: 88, pace: 54, shooting: 75, passing: 95, dribbling: 81, defending: 70, physical: 65 },
  ],
  teams: [],
  history: [],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const route = location.pathname;
  const [data, setData] = useState<Data>(demo);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [playerPosition, setPlayerPosition] = useState('全部');
  const [selectedTeam, setSelectedTeam] = useState<TeamIntelligence | null>(null);
  const [showTrailer, setShowTrailer] = useState(false);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const controller = new AbortController();

    const loadData = async (): Promise<void> => {
      try {
        const [matches, standings, news, venues, players, teams, history] = await Promise.all([
          requestJson<Match[]>('/api/matches', controller.signal),
          requestJson<Standing[]>('/api/standings', controller.signal),
          requestJson<NewsItem[]>('/api/news', controller.signal),
          requestJson<Venue[]>('/api/venues', controller.signal),
          requestJson<Player[]>('/api/players', controller.signal),
          requestJson<TeamIntelligence[]>('/api/team-intelligence', controller.signal),
          requestJson<HistoricalMatch[]>('/api/history', controller.signal),
        ]);

        setData({ matches, standings, news, venues, players, teams, history });
        setDataError(null);
      } catch {
        if (!controller.signal.aborted) {
          setDataError('信息服务暂时不可用，当前展示的是演示数据。');
        }
      } finally {
        if (!controller.signal.aborted) {
          setDataLoading(false);
        }
      }
    };

    void loadData();

    return () => controller.abort();
  }, []);

  const searchResults = searchQuery.trim()
    ? [
        ...data.matches
          .filter((match) =>
            `${match.home.name} ${match.away.name} ${match.venue}`
              .toLowerCase()
              .includes(searchQuery.toLowerCase()),
          )
          .map((match) => ({ type: '赛事', title: `${match.home.name} vs ${match.away.name}`, onClick: () => setSelectedMatch(match) })),
        ...data.news
          .filter((item) =>
            `${item.title} ${item.summary} ${item.category}`
              .toLowerCase()
              .includes(searchQuery.toLowerCase()),
          )
          .map((item) => ({ type: '文章', title: item.title, onClick: () => setSelectedNews(item) })),
        ...data.venues
          .filter((venue) => `${venue.name} ${venue.city}`.toLowerCase().includes(searchQuery.toLowerCase()))
          .map((venue) => ({ type: '球场', title: venue.name, onClick: () => setSelectedVenue(venue) })),
        ...data.players
          .filter((player) => `${player.name} ${player.club} ${player.country}`.toLowerCase().includes(searchQuery.toLowerCase()))
          .map((player) => ({ type: '球员', title: player.name, onClick: () => setSelectedPlayer(player) })),
        ...data.teams
          .filter((team) => `${team.name} ${team.headCoach || ''} ${team.tacticalLabel || ''}`.toLowerCase().includes(searchQuery.toLowerCase()))
          .map((team) => ({ type: '球队', title: team.name, onClick: () => setSelectedTeam(team) })),
      ]
    : [];

  const ask = async (event: FormEvent) => {
    event.preventDefault();

    if (!question.trim()) {
      return;
    }

    setLoading(true);
    setAnswer('');

    try {
      const responseBody = await requestAiAnswer(question.trim());

      const reader = responseBody.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });

        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const event of events) {
          const line = event
            .split('\n')
            .find((item) => item.startsWith('data: '));

          if (!line) {
            continue;
          }

          let payload: { text?: string; done?: boolean } | null;

          try {
            const parsed: unknown = JSON.parse(line.slice(6));
            if (!isRecord(parsed)) {
              continue;
            }

            payload = {
              text: typeof parsed.text === 'string' ? parsed.text : undefined,
              done: parsed.done === true ? true : undefined,
            };
          } catch {
            continue;
          }

          if (payload?.text) {
            setAnswer((current) => current + payload.text);
          }
        }

        if (done) {
          break;
        }
      }
    } catch {
      setAnswer('本地球探暂时离线，请启动 API 与 Ollama 后再试。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">⚽</span>
          <span>
            WORLD CUP
            <br />
            <b>STATION</b>
          </span>
        </div>
        <nav>
          <NavLink to="/" end>首页</NavLink>
          <NavLink to="/matches">赛程</NavLink>
          <NavLink to="/standings">积分榜</NavLink>
          <NavLink to="/players">球员</NavLink>
          <NavLink to="/venues">城市与球场</NavLink>
          <NavLink to="/community">球迷社区</NavLink>
        </nav>
        <button className="icon-btn" aria-label="搜索" onClick={() => setSearchOpen(true)}>
          <Search size={18} />
        </button>
      </header>

      {(dataLoading || dataError) && (
        <div className="data-status" role="status">
          {dataError || '正在加载世界杯信息…'}
        </div>
      )}

      {searchOpen && (
        <div className="search-panel" role="dialog" aria-label="搜索世界杯信息">
          <div className="search-box">
            <Search size={18} />
            <input
              autoFocus
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="搜索球队、赛事、文章或球场"
              onKeyDown={(event) => event.key === 'Escape' && setSearchOpen(false)}
            />
            <button aria-label="关闭搜索" onClick={() => setSearchOpen(false)}>
              <X size={18} />
            </button>
          </div>
          {searchQuery && (
            <div className="search-results">
              {searchResults.length ? searchResults.map((result) => (
                <button key={`${result.type}-${result.title}`} onClick={() => { result.onClick(); setSearchOpen(false); }}>
                  <span>{result.type}</span>
                  {result.title}
                </button>
              )) : <p>没有找到匹配内容。</p>}
            </div>
          )}
        </div>
      )}

      {route !== '/' && (
        <RoutePage
          route={route}
          data={data}
          playerPosition={playerPosition}
          setPlayerPosition={setPlayerPosition}
          setSelectedPlayer={setSelectedPlayer}
          setSelectedTeam={setSelectedTeam}
          question={question}
          setQuestion={setQuestion}
          answer={answer}
          loading={loading}
          ask={ask}
        />
      )}

      {route === '/' && <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="live-dot" />
              THE BEAUTIFUL GAME · 2026
            </div>
            <h1>
              所有比赛
              <br />
              <em>都值得</em>被记住。
            </h1>
            <p>
              从第一声哨响，到最后一次欢呼。
              <br />
              这里是属于全世界球迷的世界杯信息站。
            </p>
            <div className="hero-actions">
              <button className="primary" onClick={() => navigate('/matches')}>
                探索赛事 <ArrowUpRight size={17} />
              </button>
              <button className="text-btn" onClick={() => setShowTrailer(true)}>
                <Play size={15} fill="currentColor" /> 观看赛事预告
              </button>
            </div>
          </div>
          <div className="hero-orbit">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="ball">⚽</div>
            <span className="orbit-label">
              THE WORLD
              <br />
              <b>IS WATCHING</b>
            </span>
          </div>
          <div className="hero-foot">
            <span>01 — 32</span>
            <span>GROUP STAGE</span>
            <span>JUNE 11 — JULY 19, 2026</span>
          </div>
        </section>

        <section className="ticker">
          <div>
            <Radio size={16} /> 正在发生
          </div>
          <p>
            2026 世界杯 · 距离开幕还有 <strong>31</strong> 天 <span>—</span>{' '}
            三个国家，十六座城市，一场全新的足球盛宴。
          </p>
          <ChevronRight />
        </section>

        <section className="section-head news-head" id="news">
          <div>
            <span className="section-kicker">THE EDIT / 03</span>
            <h2>场外故事</h2>
          </div>
          <button className="outline-btn" onClick={() => scrollToSection('news-grid')}>
            阅读全部故事 <ArrowUpRight size={15} />
          </button>
        </section>

        <section className="news-grid" id="news-grid">
          {data.news.map((item, index) => (
            <article
              className="news-card"
              key={item.title}
              onClick={() => setSelectedNews(item)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setSelectedNews(item);
                }
              }}
              role="button"
              tabIndex={0}
            >
              <div className={`news-image image-${index}`}>
                <span>{index === 0 ? 'MX' : index === 1 ? 'TAC' : 'FAN'}</span>
              </div>
              <div className="news-content">
                <span className="category">{item.category}</span>
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
                <div>
                  <span>{item.readTime}</span>
                  <ArrowUpRight size={16} />
                </div>
              </div>
            </article>
          ))}
        </section>

      </main>}

      <footer>
        <div className="brand">
          <span className="brand-mark">⚽</span>
          <span>
            WORLD CUP <b>STATION</b>
          </span>
        </div>
        <span>BUILT FOR THE BEAUTIFUL GAME · 2026</span>
        <span>© 2026 WCSTN</span>
      </footer>

      {(selectedMatch || selectedNews || selectedVenue || selectedPlayer || selectedTeam || showTrailer) && (
        <div className="modal-backdrop" role="presentation" onClick={() => { setSelectedMatch(null); setSelectedNews(null); setSelectedVenue(null); setSelectedPlayer(null); setSelectedTeam(null); setShowTrailer(false); }}>
          <div className="detail-modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <button className="modal-close" aria-label="关闭详情" onClick={() => { setSelectedMatch(null); setSelectedNews(null); setSelectedVenue(null); setSelectedPlayer(null); setSelectedTeam(null); setShowTrailer(false); }}>
              <X size={19} />
            </button>
            {selectedMatch && (
              <>
                <span className="section-kicker">MATCH DETAIL</span>
                <h2>{selectedMatch.home.name} <em>vs</em> {selectedMatch.away.name}</h2>
                <p className="modal-lead">{new Date(selectedMatch.kickoff).toLocaleString('zh-CN')} · {selectedMatch.venue}</p>
                <div className="modal-score">
                  <span>{selectedMatch.home.flag} {selectedMatch.home.code}</span>
                  <strong>{selectedMatch.status === 'finished' ? `${selectedMatch.homeScore} — ${selectedMatch.awayScore}` : 'VS'}</strong>
                  <span>{selectedMatch.away.code} {selectedMatch.away.flag}</span>
                </div>
                <button className="primary" onClick={() => { setQuestion(`请介绍${selectedMatch.home.name}和${selectedMatch.away.name}的比赛看点`); setSelectedMatch(null); navigate('/community'); }}>问球探聊聊这场</button>
              </>
            )}
            {selectedNews && (
              <>
                <span className="section-kicker">THE EDIT</span>
                <h2>{selectedNews.title}</h2>
                <p className="modal-lead">{selectedNews.category} · {selectedNews.readTime}</p>
                <p className="modal-body">{selectedNews.summary}</p>
                <button className="primary" onClick={() => { setQuestion(`请展开讲讲：${selectedNews.title}`); setSelectedNews(null); navigate('/community'); }}>让球探继续解读</button>
              </>
            )}
            {selectedVenue && (
              <>
                <span className="section-kicker">HOST CITY</span>
                <h2>{selectedVenue.name}</h2>
                <p className="modal-lead"><MapPin size={15} /> {selectedVenue.city}</p>
                <p className="modal-body">可容纳 {selectedVenue.capacity.toLocaleString()} 名球迷，是 2026 世界杯的重要比赛场地。</p>
                <button className="primary" onClick={() => { setQuestion(`介绍一下${selectedVenue.name}所在的${selectedVenue.city}`); setSelectedVenue(null); navigate('/community'); }}>问球探了解球场</button>
              </>
            )}
            {selectedPlayer && (
              <>
                <div className="player-modal-heading">
                  <span className="player-avatar large">{selectedPlayer.flag}</span>
                  <div>
                    <span className="section-kicker">PLAYER PROFILE</span>
                    <h2>{selectedPlayer.name}</h2>
                    <p className="modal-lead">{selectedPlayer.country} · {selectedPlayer.position} · {selectedPlayer.club}</p>
                  </div>
                  <strong className="modal-rating">{selectedPlayer.rating}<small>OVR</small></strong>
                </div>
                <div className="ability-list">
                  {([['速度', selectedPlayer.pace], ['射门', selectedPlayer.shooting], ['传球', selectedPlayer.passing], ['盘带', selectedPlayer.dribbling], ['防守', selectedPlayer.defending], ['身体', selectedPlayer.physical]] as [string, number][]).map(([label, value]) => (
                    <div className="ability-row" key={label}>
                      <span>{label}</span>
                      <div><i style={{ width: `${value}%` }} /></div>
                      <b>{value}</b>
                    </div>
                  ))}
                </div>
                <button className="primary" onClick={() => { setQuestion(`请介绍${selectedPlayer.name}在${selectedPlayer.club}的特点`); setSelectedPlayer(null); navigate('/community'); }}>问球探分析这名球员</button>
              </>
            )}
            {selectedTeam && (
              <>
                <div className="team-modal-heading">
                  <span className="player-avatar large">{selectedTeam.flag}</span>
                  <div><span className="section-kicker">TEAM INTELLIGENCE</span><h2>{selectedTeam.name}</h2><p className="modal-lead">{selectedTeam.headCoach || '教练信息待补充'} · {selectedTeam._count.players} 名球员</p></div>
                </div>
                <div className="team-detail-grid">
                  <span><small>首选阵型</small><b>{selectedTeam.formationPrimary || '待补充'}</b></span>
                  <span><small>备选阵型</small><b>{selectedTeam.formationSecondary || '待补充'}</b></span>
                  <span><small>阵容状态</small><b>{selectedTeam.squadStatus || '待补充'}</b></span>
                </div>
                <p className="modal-body"><strong>{selectedTeam.tacticalLabel}</strong><br />{selectedTeam.tacticalDescription || '暂无战术描述。'}</p>
                <button className="primary" onClick={() => { setQuestion(`请分析${selectedTeam.name}的${selectedTeam.tacticalLabel || '战术特点'}`); setSelectedTeam(null); navigate('/community'); }}>问球探分析球队</button>
              </>
            )}
            {showTrailer && (
              <>
                <span className="section-kicker">MATCH TRAILER</span>
                <h2>THE WORLD IS WATCHING</h2>
                <div className="trailer-frame"><Play size={34} fill="currentColor" /></div>
                <p className="modal-body">三国、十六座城市、一个夏天。赛事预告片将在比赛日更新。</p>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById('root')!).render(<BrowserRouter><App /></BrowserRouter>);
