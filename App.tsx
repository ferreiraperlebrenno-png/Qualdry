import { useEffect, useState } from "react";
import { Activity, ArrowUpRight, Bot, Boxes, CreditCard, LayoutDashboard, LogOut, Menu, ShieldCheck, Users, Zap } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";
type Summary = { user_name: string; organizations: number; active_subscriptions: number; plans: {organization_id:number;plan:string;status:string}[]; modules: string[] };

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("qualdry_token") || "");
  const [summary, setSummary] = useState<Summary | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [org, setOrg] = useState("");
  const [mode, setMode] = useState<"login"|"register">("register");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function request(path: string, body?: unknown, auth = false) {
    const response = await fetch(`${API}${path}`, {
      method: body ? "POST" : "GET",
      headers: {"Content-Type":"application/json", ...(auth ? {Authorization:`Bearer ${token}`} : {})},
      ...(body ? {body: JSON.stringify(body)} : {})
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "Não foi possível concluir a solicitação");
    return data;
  }

  useEffect(() => {
    if (!token) return;
    request("/dashboard/summary", undefined, true).then(setSummary).catch(() => {
      localStorage.removeItem("qualdry_token"); setToken(""); setSummary(null);
    });
  }, [token]);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError("");
    try {
      const data = await request(mode === "register" ? "/auth/register" : "/auth/login",
        mode === "register" ? {name,email,password,organization_name:org} : {email,password});
      localStorage.setItem("qualdry_token", data.access_token); setToken(data.access_token);
    } catch (err) { setError(err instanceof Error ? err.message : "Erro inesperado"); }
    finally { setLoading(false); }
  }

  function logout() { localStorage.removeItem("qualdry_token"); setToken(""); setSummary(null); }

  if (!token || !summary) return <main className="auth-shell">
    <section className="auth-card">
      <div className="brand"><span className="brand-mark">Q</span><span>qualdry</span></div>
      <p className="eyebrow">WORKSPACE PLATFORM</p>
      <h1>{mode === "register" ? "Seu espaço começa aqui." : "Bom ter você de volta."}</h1>
      <p className="muted">Uma plataforma. Suas ferramentas. Seu ritmo.</p>
      <form onSubmit={submit}>
        {mode === "register" && <><label>Seu nome</label><input value={name} onChange={e=>setName(e.target.value)} required minLength={2} placeholder="Nome completo"/><label>Nome da organização</label><input value={org} onChange={e=>setOrg(e.target.value)} required minLength={2} placeholder="Minha empresa"/></>}
        <label>E-mail</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="voce@exemplo.com"/>
        <label>Senha <span className="hint">mínimo de 10 caracteres</span></label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={mode==="register"?10:1} placeholder="••••••••••"/>
        {error && <div className="error">{error}</div>}
        <button className="primary" disabled={loading}>{loading ? "Aguarde..." : mode === "register" ? "Criar conta" : "Entrar"}</button>
      </form>
      <p className="switch">{mode==="register"?"Já tem uma conta?":"Ainda não tem conta?"} <button onClick={()=>{setMode(mode==="register"?"login":"register");setError("")}}>{mode==="register"?"Entrar":"Criar conta"}</button></p>
      <p className="tiny">Ambiente inicial de desenvolvimento. Não use dados reais até concluir a configuração de produção.</p>
    </section>
  </main>;

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">Q</span><span>qualdry</span></div>
      <div className="workspace"><span className="workspace-dot"/> Workspace principal <span className="chevron">⌄</span></div>
      <p className="nav-label">WORKSPACE</p>
      <a className="nav-item active"><LayoutDashboard size={18}/> Visão geral</a>
      <a className="nav-item"><Users size={18}/> Organizações</a>
      <a className="nav-item"><Boxes size={18}/> Aplicativos</a>
      <a className="nav-item"><Bot size={18}/> Inteligência artificial</a>
      <p className="nav-label">GERENCIAMENTO</p>
      <a className="nav-item"><CreditCard size={18}/> Assinatura</a>
      <a className="nav-item"><ShieldCheck size={18}/> Segurança</a>
      <div className="sidebar-bottom"><div className="avatar">{summary.user_name.slice(0,1).toUpperCase()}</div><div className="user-mini"><b>{summary.user_name}</b><span>Administrador</span></div><button className="icon-btn" onClick={logout} title="Sair"><LogOut size={17}/></button></div>
    </aside>
    <main className="main">
      <header className="topbar"><button className="mobile-menu"><Menu/></button><div><span className="muted">Workspace / </span><b>Visão geral</b></div><div className="top-right"><span className="status"><i/> Todos os sistemas operacionais</span><div className="avatar">{summary.user_name.slice(0,1).toUpperCase()}</div></div></header>
      <section className="content">
        <div className="welcome"><div><p className="eyebrow">SEU CENTRO DE CONTROLE</p><h1>Olá, {summary.user_name.split(" ")[0]} 👋</h1><p className="muted">Aqui está o resumo do seu workspace Qualdry.</p></div><button className="outline"><Zap size={16}/> Central de novidades</button></div>
        <div className="metrics">
          <article className="metric"><div className="metric-head">Organizações <Users/></div><strong>{summary.organizations}</strong><span className="metric-note">Espaços vinculados à conta</span></article>
          <article className="metric"><div className="metric-head">Assinaturas ativas <CreditCard/></div><strong>{summary.active_subscriptions}</strong><span className="metric-note">Planos em situação ativa</span></article>
          <article className="metric"><div className="metric-head">Plano atual <Activity/></div><strong>{summary.plans[0]?.plan || "Free"}</strong><span className="metric-note">Plano inicial do workspace</span></article>
        </div>
        <div className="section-title"><div><h2>Seus módulos</h2><p className="muted">Uma base pronta para evoluir.</p></div><span className="pill"> {summary.modules.length} módulos</span></div>
        <div className="modules">
          {summary.modules.map((m,i)=><article className="module" key={m}><div className="module-icon">{[<Users/>,<CreditCard/>,<Boxes/>,<Bot/>][i]}</div><div><h3>{m}</h3><p>{["Gerencie espaços e membros da sua plataforma.","Consulte planos e situação das assinaturas.","Construa integrações com a API Qualdry.","Prepare recursos inteligentes e automações."][i]}</p></div><ArrowUpRight className="module-arrow"/></article>)}
        </div>
        <div className="callout"><div className="callout-icon"><ShieldCheck/></div><div><b>Próxima etapa: preparar para produção</b><p>Configure migrações, testes automatizados, recuperação de senha, provedor de pagamento, e-mail transacional e observabilidade antes de abrir o acesso ao público.</p></div></div>
        <footer>QUALDRY · Plataforma em construção <span>v0.1.0</span></footer>
      </section>
    </main>
  </div>;
}
