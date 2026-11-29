// PTD-050(実機検証)の一部を肩代わりするスクリプト。
//
// このリポジトリを実装したworker-roomセッションはネットワークegressポリシーにより
// export.arxiv.org・hn.algolia.com・各社ブログドメインへ直接アクセスできない(README「既知の制約」
// 参照)。一方GitHub Actionsのランナーは通常のインターネットアクセスを持つため、このスクリプトを
// ワークフロー内で実行することで、少なくとも「情報源URLが実際に200を返すか・レスポンス形式が
// 想定通りか」をこのリポジトリ側から自動検証できる。
//
// ただし、これはあくまで“情報源URL自体の生存確認"であり、PTD-050が本来求めている
// 「ServiceNow PDI上でscheduled_job_ai_research_fetch.jsを実行し、u_ai_research_itemに
// 正しく行が入るか」まではカバーしない(ServiceNow内部のGlideRecord/XMLDocument2の挙動は
// ServiceNow上で動かさない限り検証できない)。そちらは引き続きREADME「4. 動作確認」の
// 手動実行が必要。
//
// setup_rest_messages.mjsのREST_MESSAGES定義と値を合わせること(値を変えたら両方直す)。
//
// 2026-08-29: Anthropic Blog RSS(https://www.anthropic.com/rss.xml)はこのチェックで実際に
// HTTP 404(Next.jsアプリのエラーページ)を検出し、Anthropicが公式RSSフィードを提供していない
// ことが判明したため、情報源から除外した(ユーザー承認済み)。

const SOURCES = [
  {
    label: "arXiv API",
    url: "http://export.arxiv.org/api/query?search_query=cat:cs.AI+OR+cat:cs.CL+OR+cat:cs.LG&max_results=10&sortBy=submittedDate&sortOrder=descending",
    expect: (body) => body.includes("<entry>") || body.includes("<feed"),
    expectDesc: '<entry> または <feed> を含むAtom XML',
  },
  {
    label: "Hacker News API",
    url: "http://hn.algolia.com/api/v1/search_by_date?query=AI&tags=story&hitsPerPage=20",
    expect: (body) => {
      try {
        const j = JSON.parse(body);
        return Array.isArray(j.hits);
      } catch {
        return false;
      }
    },
    expectDesc: "hits配列を含むJSON",
  },
  {
    // 2026-09-18追加: category 6(世の中のニーズ・困りごと)用。setup_rest_messages.mjsの
    // askhnメソッドと値を揃えること。
    label: "Hacker News API (Ask HN)",
    url: "http://hn.algolia.com/api/v1/search_by_date?tags=ask_hn&hitsPerPage=20",
    expect: (body) => {
      try {
        const j = JSON.parse(body);
        return Array.isArray(j.hits);
      } catch {
        return false;
      }
    },
    expectDesc: "hits配列を含むJSON",
  },
  {
    label: "OpenAI Blog RSS",
    url: "https://openai.com/blog/rss.xml",
    expect: (body) => body.includes("<item") || body.includes("<entry"),
    expectDesc: "<item> または <entry> を含むRSS/Atom XML",
  },
  {
    label: "Hugging Face Blog RSS",
    url: "https://huggingface.co/blog/feed.xml",
    expect: (body) => body.includes("<item") || body.includes("<entry"),
    expectDesc: "<item> または <entry> を含むRSS/Atom XML",
  },
  {
    label: "MIT Technology Review AI (topic feed)",
    url: "https://www.technologyreview.com/topic/artificial-intelligence/feed/",
    expect: (body) => body.includes("<item") || body.includes("<entry"),
    expectDesc: "<item> または <entry> を含むRSS/Atom XML",
  },
  {
    label: "MarkTechPost",
    url: "https://www.marktechpost.com/feed/",
    expect: (body) => body.includes("<item") || body.includes("<entry"),
    expectDesc: "<item> または <entry> を含むRSS/Atom XML",
  },
  {
    label: "ByteByteGo",
    url: "https://blog.bytebytego.com/feed",
    expect: (body) => body.includes("<item") || body.includes("<entry"),
    expectDesc: "<item> または <entry> を含むRSS/Atom XML",
  },
  {
    label: "InfoQ (AI/ML/Data Eng)",
    url: "https://feed.infoq.com/ai-ml-data-eng/",
    expect: (body) => body.includes("<item") || body.includes("<entry"),
    expectDesc: "<item> または <entry> を含むRSS/Atom XML",
  },
  {
    label: "Martin Fowler blog",
    url: "https://martinfowler.com/feed.atom",
    expect: (body) => body.includes("<item") || body.includes("<entry"),
    expectDesc: "<item> または <entry> を含むRSS/Atom XML",
  },
  {
    label: "Architecture Weekly",
    url: "https://www.architecture-weekly.com/feed",
    expect: (body) => body.includes("<item") || body.includes("<entry"),
    expectDesc: "<item> または <entry> を含むRSS/Atom XML",
  },
  {
    label: "Google DeepMind Blog (Gemini)",
    url: "https://deepmind.google/blog/rss.xml",
    expect: (body) => body.includes("<item") || body.includes("<entry"),
    expectDesc: "<item> または <entry> を含むRSS/Atom XML",
  },
  {
    label: "Anthropic (claude-code releases via GitHub, Atom)",
    url: "https://github.com/anthropics/claude-code/releases.atom",
    expect: (body) => body.includes("<entry"),
    expectDesc: "<entry> を含むAtom XML(GitHub標準のReleasesフィード)",
  },
  // 2026-09-06(実機検証済み): 当初はNext.jsのクライアントサイドレンダリングにより生HTMLに記事一覧が
  // 含まれない懸念があったが、tmp_inspect_anthropic_news.mjsでの実地確認によりサーバーサイドで
  // 記事一覧(PublicationList領域)を含むHTMLが返ることを確認した。scheduled_job_ai_research_fetch.js
  // のfetchAnthropicNewsHtml()が依存する構造(PublicationList-module-scss-module__<hash>__listItem)が
  // 実際に存在するかを、このチェックでも同じ条件で継続監視する(サイト再デプロイでクラス名の
  // ハッシュ部分が変わっても、接頭辞・接尾辞が変わらない限りは検出できる設計)。
  // 2026-11-29: サイトの作り直しでPublicationListのクラスが無くなり取得0件になったため、
  // fetchAnthropicNewsHtml()と同じく、クラス名に頼らず<li>/<article>・見出し・<time>で判定する形に変更。
  {
    label: "Anthropic News page (raw HTML)",
    url: "https://www.anthropic.com/news",
    expect: (body) => /<(li|article)\b[^>]*>[\s\S]*?<a\b[^>]*href="\/news\/[^"]+"[^>]*>(?:\s*<(?!\/a)[^>]+>)*\s*<h[23]\b/.test(body) && /<time\b[^>]*>[^<]+<\/time>/.test(body),
    expectDesc: '<li>/<article>内に、見出し(<h2>/<h3>)を囲む/news/へのリンクと<time>を含むHTML(2026-11-29、クラス名に頼らない判定へ変更)',
  },
  {
    // 2026-09-29追加(PTD-065、category 7): setup_rest_messages.mjsのhackathonsメソッドと
    // 値を揃えること。ユーザーがブラウザで直接アクセスし、有効なJSON(hackathons配列・
    // meta.total_count等)が返ることを確認済み。
    label: "Devpost hackathons API",
    url: "https://devpost.com/api/hackathons?page=1",
    expect: (body) => {
      try {
        const j = JSON.parse(body);
        return Array.isArray(j.hackathons);
      } catch {
        return false;
      }
    },
    expectDesc: "hackathons配列を含むJSON",
  },
  // 2026-10-10追加(category 8: 世の中の動向・SEO/マーケティング業界)。setup_rest_messages.mjsの
  // searchenginejournal/mozblogメソッドと値を揃えること。
  {
    label: "Search Engine Journal RSS",
    url: "https://www.searchenginejournal.com/feed/",
    expect: (body) => body.includes("<item") || body.includes("<entry"),
    expectDesc: "<item> または <entry> を含むRSS/Atom XML",
  },
  {
    // moz.com/blog/feedのリダイレクト先(plain http版だと環境によって名前解決に失敗するため、
    // https版を直接検証する。setup_rest_messages.mjsのmozblogメソッドと値を揃えること)。
    label: "Moz Blog RSS (feedpress.me)",
    url: "https://feedpress.me/mozblog",
    expect: (body) => body.includes("<item") || body.includes("<entry"),
    expectDesc: "<item> または <entry> を含むRSS/Atom XML",
  },
  // 2026-10-10追加(category 9: 働き方の動向)。setup_rest_messages.mjsの
  // fastcompanyworklife/allworkspace/guardianwork/epiメソッドと値を揃えること。
  {
    label: "Fast Company (Work Life) RSS",
    url: "https://www.fastcompany.com/work-life/rss",
    expect: (body) => body.includes("<item") || body.includes("<entry"),
    expectDesc: "<item> または <entry> を含むRSS/Atom XML",
  },
  {
    label: "Allwork.Space RSS",
    url: "https://allwork.space/feed/",
    expect: (body) => body.includes("<item") || body.includes("<entry"),
    expectDesc: "<item> または <entry> を含むRSS/Atom XML",
  },
  {
    label: "The Guardian (Work & Careers) RSS",
    url: "https://www.theguardian.com/money/work-and-careers/rss",
    expect: (body) => body.includes("<item") || body.includes("<entry"),
    expectDesc: "<item> または <entry> を含むRSS/Atom XML",
  },
  {
    label: "Economic Policy Institute RSS",
    url: "https://www.epi.org/feed/",
    expect: (body) => body.includes("<item") || body.includes("<entry"),
    expectDesc: "<item> または <entry> を含むRSS/Atom XML",
  },
  // 2026-11-08追加候補(category 11: 開発の失敗談・よくあるエラー、要件定義〜実装〜テスト)。
  // manager-roomでの相談「要件定義・実装・テスト含めて、開発時の失敗談やよくあるエラーを
  // 収集しておいたほうが良い」への対応。実地検証前の候補のため、まずこのチェックで
  // HTTP 200・想定形式かを確認してから、setup_rest_messages.mjs・scheduled_job側へ反映する。
  {
    label: "Qiita タグ「ポエム」RSS (候補, category 11)",
    url: "https://qiita.com/tags/%E3%83%9D%E3%82%A8%E3%83%A0/feed.atom",
    expect: (body) => body.includes("<entry"),
    expectDesc: "<entry> を含むAtom XML",
  },
  {
    label: "Qiita タグ「アンチパターン」RSS (候補, category 11)",
    url: "https://qiita.com/tags/%E3%82%A2%E3%83%B3%E3%83%81%E3%83%91%E3%82%BF%E3%83%BC%E3%83%B3/feed.atom",
    expect: (body) => body.includes("<entry"),
    expectDesc: "<entry> を含むAtom XML",
  },
  {
    label: "Zenn トピック「postmortem」RSS (候補, category 11)",
    url: "https://zenn.dev/topics/postmortem/feed",
    expect: (body) => body.includes("<item") || body.includes("<entry"),
    expectDesc: "<item> または <entry> を含むRSS/Atom XML",
  },
  {
    label: "dev.to タグ「postmortem」RSS (候補, category 11)",
    url: "https://dev.to/feed/tag/postmortem",
    expect: (body) => body.includes("<item") || body.includes("<entry"),
    expectDesc: "<item> または <entry> を含むRSS/Atom XML",
  },
  {
    label: "dev.to タグ「debugging」RSS (候補, category 11)",
    url: "https://dev.to/feed/tag/debugging",
    expect: (body) => body.includes("<item") || body.includes("<entry"),
    expectDesc: "<item> または <entry> を含むRSS/Atom XML",
  },
];

async function checkOne(source) {
  try {
    const res = await fetch(source.url, { redirect: "follow" });
    const body = await res.text();
    const ok = res.ok && source.expect(body);
    const status = ok ? "OK" : "NG";
    console.log(`[${status}] ${source.label}: HTTP ${res.status}, ${body.length} bytes, url=${res.url}`);
    if (!ok) {
      console.log(`  期待した形式: ${source.expectDesc}`);
      console.log(`  本文先頭300文字: ${body.slice(0, 300).replace(/\s+/g, " ")}`);
    }
    return ok;
  } catch (e) {
    console.log(`[NG] ${source.label}: 例外 ${e.message} (url=${source.url})`);
    return false;
  }
}

async function main() {
  let allOk = true;
  for (const source of SOURCES) {
    const ok = await checkOne(source);
    allOk = allOk && ok;
  }
  if (!allOk) {
    console.log(
      "\n一部の情報源URLが想定通りではありません。README.mdの該当エンドポイントと、servicenow/scripts/setup_rest_messages.mjs・servicenow/scheduled_job_ai_research_fetch.jsの両方を実際のURLに合わせて修正してください。"
    );
    process.exitCode = 1;
  } else {
    console.log("\n全情報源URLが想定通りのレスポンスを返しました。");
  }
}

main();
