# servicenow-sub-agent

ServiceNow PDI(Personal Developer Instance、`dev395932.service-now.com`)上で、AI・アプリ開発・個人のキャリア実績作りに関わる11の観点を無料の外部情報源から定期的に自動収集し、1つのテーブルに蓄積するリサーチパイプライン。進捗・実装ナレッジは`gurii-gabreh/progress-tracker-dashboard`の`data/tasks.json`(タスクID: **PTD-046**、ハッカソン関連は**PTD-065**、SEO/働き方動向関連は**PTD-071**、YouTube関連は**PTD-089**)で一元管理している。

## 対象の11観点

| category値 | 観点 |
|---|---|
| 1 | アプリ作成時に活かせる技術、アーキテクチャ的要素やデータ構造、データのやり取り |
| 2 | 最新のAI技術でできること、今後できると思われる技術の動向 |
| 3 | 今ある技術を組み合わせるとできる新しいこと |
| 4 | AIが使われている分野や、使われやすいシチュエーション |
| 5 | AIの流行 |
| 6 | 世の中のニーズ・困りごと(2026-09-18追加。従来の1〜5は「AI/技術の供給側」の情報だったが、それと組み合わせて使える「需要側」の情報として追加した) |
| 7 | ハッカソン情報(2026-09-29追加、PTD-065。マネージャールームでの「次のハッカソン準備」相談から。1〜6が記事・トレンドという「読み物」なのに対し、これは「今応募できる案件」という性質の異なる情報。詳細は下記「ハッカソン情報(category 7)」参照) |
| 8 | 世の中の動向(SEO・マーケティング業界の視点から、2026-10-10追加。詳細は下記「SEO/働き方の動向(category 8/9)」参照) |
| 9 | 働き方の動向(最先端/一般的/近未来的、2026-10-10追加。詳細は下記「SEO/働き方の動向(category 8/9)」参照) |
| 10 | 世の中の話題・トレンド(YouTube再生回数ベース、ジャンル問わず。2026-10-18追加、PTD-089。詳細は下記「YouTube Data API v3(category 2/5/10)」参照) |
| 11 | 開発の失敗談・よくあるエラー(要件定義〜実装〜テスト、2026-11-08追加。詳細は下記「開発の失敗談・よくあるエラー(category 11)」参照) |

## 情報源(YouTube以外は全て無料・認証不要の公開API/RSS。YouTubeのみAPIキーが必要)

| 情報源 | 種別 | エンドポイント |
|---|---|---|
| arXiv | API(Atom XML) | `http://export.arxiv.org/api/query` |
| Hacker News | API(JSON、Algolia) | `http://hn.algolia.com/api/v1/search_by_date` |
| Hacker News (Ask HN) | API(JSON、Algolia) | `http://hn.algolia.com/api/v1/search_by_date?tags=ask_hn` (2026-09-18追加、category 6用。既存のHacker News REST Messageに`askhn`メソッドを追加しただけで新規の情報源登録は不要。AIキーワードで絞らずAsk HN投稿を幅広く拾い、生のニーズ・悩み(`story_text`)をsummaryに使う。実地検証はまだ) |
| OpenAI Blog | RSS | `https://openai.com/blog/rss.xml` (実機検証済み、2026-08-29) |
| Hugging Face Blog | RSS | `https://huggingface.co/blog/feed.xml` (実機検証済み、2026-08-29) |
| MIT Technology Review AI | RSS | `https://www.technologyreview.com/topic/artificial-intelligence/feed/` (実機検証済み、2026-08-30。全体feedではなくAI特化のtopic feedを採用) |
| MarkTechPost | RSS | `https://www.marktechpost.com/feed/` (実機検証済み、2026-08-30) |
| ByteByteGo | RSS | `https://blog.bytebytego.com/feed` (実機検証済み、2026-08-30) |
| InfoQ (AI/ML/Data Eng) | RSS | `https://feed.infoq.com/ai-ml-data-eng/` (実機検証済み、2026-08-30) |
| Martin Fowler blog | Atom | `https://martinfowler.com/feed.atom` (実機検証済み、2026-08-30) |
| Architecture Weekly | RSS | `https://www.architecture-weekly.com/feed` (実機検証済み、2026-08-31) |
| Google DeepMind Blog (Gemini) | RSS | `https://deepmind.google/blog/rss.xml` (実機検証済み、2026-08-31。Geminiモデルの発表を含むAI研究ニュース) |
| Anthropic (claude-code releases) | Atom(GitHub標準機能) | `https://github.com/anthropics/claude-code/releases.atom` (実機検証済み、2026-09-06。認証不要・GET。ブログ記事ではなくclaude-codeのバージョンリリース情報) |
| Anthropic News | 生HTML(RSSではない) | `https://www.anthropic.com/news` (実機検証済み、2026-09-06。認証不要・GET。2026-11-29にサイトの作り直しへ対応し、クラス名に頼らず`<li>`/`<article>`内の見出し・リンク・`<time>`で記事一覧をパース。詳細は下記) |
| Devpost | API(JSON) | `https://devpost.com/api/hackathons?page=1` (実機検証済み、2026-09-29。category 7用。詳細は下記「ハッカソン情報(category 7)」参照) |
| Search Engine Journal | RSS | `https://www.searchenginejournal.com/feed/` (実機検証済み、2026-10-10。category 8用) |
| Moz Blog | RSS | `https://moz.com/feeds/blog.rss` (2026-11-29に差し替え。旧`https://feedpress.me/mozblog`は2021-09-17で更新停止していた。実地確認で最新記事2026-11-28を確認。category 8用) |
| Fast Company (Work Life) | RSS | `https://www.fastcompany.com/work-life/rss` (実機検証済み、2026-10-10。category 9用・最先端の働き方) |
| Allwork.Space | RSS | `https://allwork.space/feed/` (実機検証済み、2026-10-10。category 9用・最先端の働き方) |
| The Guardian (Work & Careers) | RSS | `https://www.theguardian.com/money/work-and-careers/rss` (実機検証済み、2026-10-10。category 9用・一般的な働き方) |
| YouTube Data API v3 | API(JSON) | `https://www.googleapis.com/youtube/v3/search` ・ `https://www.googleapis.com/youtube/v3/videos` (実機検証済み、2026-10-18追加・同日中に方式修正。category 2/5/10用。**唯一APIキー認証が必要**。詳細は下記「YouTube Data API v3(category 2/5/10)」参照) |
| AIBL(AI Business Labo) | MCP(JSON-RPC・POST) | `https://aibl-portal.com/api/mcp` の`list_news`(2026-11-21追加、category 2。無料会員のAPIキーでBearer認証。キーはGitHub Actions SecretsのAIBL_API_KEY→`servicenow/scripts/setup_aibl_api_key.mjs`がシステムプロパティ`aibl.api_key`(password2)へ設定し、ジョブが実行時にAuthorizationヘッダーへ付与。利用規約第6条(無断複製・転載の禁止)に配慮し、**タイトル・URL・公開日・AIBLカテゴリのみ保存し要約文は保存しない**。2026-11-21時点でMCPの最新記事が11/06までしか返らない事象あり(原因未確認)のため取得範囲は直近30日) |
| Qiita (タグ: ポエム) | Atom | `https://qiita.com/tags/ポエム/feed.atom` (実機検証済み、2026-11-08。category 11用。個人の開発経験談・振り返り記事が多く投稿されるタグ) |
| Qiita (タグ: アンチパターン) | Atom | `https://qiita.com/tags/アンチパターン/feed.atom` (実機検証済み、2026-11-08。category 11用) |
| Zenn (トピック: postmortem) | RSS | `https://zenn.dev/topics/postmortem/feed` (実機検証済み、2026-11-08。category 11用) |
| dev.to (タグ: postmortem) | RSS | `https://dev.to/feed/tag/postmortem` (実機検証済み、2026-11-08。category 11用・英語圏) |
| dev.to (タグ: debugging) | RSS | `https://dev.to/feed/tag/debugging` (実機検証済み、2026-11-08。category 11用・英語圏) |

**2026-08-31、ユーザー依頼(Claude/Gemini/ChatGPTの公式サイトを追加)への対応**: 無料のRSS/Atomフィードのみで統一する方針(有料の開発者APIは使わない)で調査した結果は以下の通り。
- **Gemini**: Google単体の公式Geminiブログ専用RSSは見当たらなかったが、Google DeepMind Blog(Geminiモデルの発表を含む)の公式RSS(`https://deepmind.google/blog/rss.xml`)を実地検証(HTTP 200・RSS 2.0)の上で採用した。
- **Claude(Anthropic)**: 2026-08-29のCL-009調査時点、および2026-08-31のWeb検索での再調査時点のいずれにおいても、Anthropicは公式ブログRSS/Atomフィードを提供していないことを確認した(`https://www.anthropic.com/rss.xml`はHTTP 404。非公式の第三者ミラー(GitHub上の個人プロジェクト等)は複数存在するが、信頼性・継続性の懸念から採用しない方針を継続している)。2026-09-06、ユーザーの「取れる情報源は全て取りたい」という依頼を受けて再調査し、Anthropic自身が管理する公開GitHubリポジトリ(`anthropics/claude-code`)にはGitHub標準機能のReleases Atomフィードが実在する(実機検証済み)ことを確認し、代替として採用した(表参照)。ただし中身は製品リリース情報のみで、モデル発表・研究発表などの一般的なブログ記事は含まない。**部分対応(リリース情報のみ)**。
- **Anthropicニュースページ(`https://www.anthropic.com/news`)の生HTML直接取得について**: 当初はNext.js製のためクライアントサイドレンダリングで生HTMLに記事一覧が含まれない懸念があったが、一時診断スクリプト(`tmp_inspect_anthropic_news.mjs`、GitHub Actions上で実地確認・役目を終えたため削除済み)で実際の生HTMLを確認した結果、サーバーサイドで記事一覧を含むHTMLが返ることが判明した。ページ内には「Featured」領域(トップの注目記事、ネストが深い)と「PublicationList」領域(時系列の全記事一覧、構造がシンプル)の2種類があり、後者だけで全記事を時系列に網羅できるため、後者のみをパース対象にした(`scheduled_job_ai_research_fetch.js`の`fetchAnthropicNewsHtml()`)。**採用**。
  - **既知の制約**: CSS Modulesのクラス名(例: `PublicationList-module-scss-module__KxYrHG__listItem`)にはビルド固有のハッシュ(`KxYrHG`)が含まれ、サイトの再デプロイのたびに変わりうる。接頭辞・接尾辞のみをマッチさせる正規表現(ハッシュ部分は`\w+`で許容)にしているため多少の再デプロイには耐えられるが、クラス構造自体が変わるような大規模なサイト再設計には耐えられない。`fetchAnthropicNewsHtml()`は該当構造の記事が0件だった場合エラーとして記録するため、壊れた場合は気づける設計にしてある。RSS/Atomの他情報源と比べてメンテナンス性は低い点に注意。
  - **2026-11-29の改修**: サイトの作り直しで`PublicationList`のクラス自体が無くなり、収集が0件になっていた(ユーザー指示「情報取得方法を更新して取得できるようにして」)。クラス名はビルドのたびに変わるため、今後は**クラス名に頼らず**、「1件のかたまり=`<li>`または`<article>`、見出し=その中の`<h2>`/`<h3>`、記事URL=見出しを囲む`<a href>`、日付=最初の`<time>`」というHTMLの意味のある要素だけで読む方式に変えた(`parseAnthropicNewsHtml()`)。2026-11-29取得の実ページで25件(ニュース22件+トップの注目記事)のタイトル・日付・カテゴリが取れることを確認。公式RSSは引き続き無い(`/rss.xml`・`/news/rss.xml`とも404を確認)。0件のときはエラーとして記録する仕組みは維持。
- **ChatGPT**: 既存の`openai`メソッド(`https://openai.com/blog/rss.xml`、実際は`https://openai.com/news/rss.xml`へリダイレクト)がOpenAIの公式発表チャネルであり、ChatGPT関連の発表もこの中に含まれるため、既存ソースで実質的にカバー済みと判断し、別メソッドは追加していない。ChatGPT製品自体の変更履歴(Release Notes、`openai.com/products/release-notes/`)にも個別のRSSフィードがある可能性があるが、正確な配信URLをWeb検索・実地検証のいずれでも特定できなかった(このworker-roomセッションはopenai.comへの直接アクセスが遮断されているため、ページ内のRSSリンクを直接確認する手段がない)。**未対応**。

**2026-08-29、Anthropic Blogは情報源から除外した**: `https://www.anthropic.com/rss.xml`を`.github/workflows/servicenow-setup.yml`のverify-source-urlsジョブで実地検証したところHTTP 404(Next.jsアプリのエラーページ)が返り、調査の結果Anthropicは現在公式のRSSフィードを提供していないことが判明した(非公式の第三者ミラーは信頼性・継続性の観点から採用せず、ユーザー承認の上で情報源自体を4つに減らす方針にした)。

**2026-08-30、PTD-048の追加候補6件のうち5件を実地検証(HTTP 200・想定形式)の上で採用した**(MIT Technology Review AI/MarkTechPost/ByteByteGo/InfoQ/Martin Fowler blog)。

**Architecture Weeklyの候補URLについて(2026-08-30→31で解決)**: 当初の候補URL2通り(`architecture-weekly.com/feed`・`softwarearchitectureweekly.substack.com/feed`)は両方とも実地検証に失敗した(前者はfetch failed=名前解決/接続失敗、後者はHTTP 403=Cloudflareのbot対策によるチャレンジページ)。CL-009の教訓(URLの実在は推測せず実地検証する)に従い、いずれの候補URLを採用すべきか・あるいは別の正しいURLがあるのかを推測で決めず、progress-tracker-dashboard側に相談事項(PTD-056)として記録しユーザー確認待ちとした。ユーザーの追加調査で、Architecture Weekly(運営: Oskar Dudycz)のSubstackカスタムドメインは"www"付きの`www.architecture-weekly.com`であると判明し、`https://www.architecture-weekly.com/feed`を改めて実地検証したところHTTP 200・RSS 2.0であることを確認できたため、これを採用した。

YouTube Data API v3を除く全てはAPIキー・OAuth等の認証情報が不要。**ServiceNow認証情報や、YouTube Data API v3のAPIキーのような認証が必要な情報源のキー等は、このリポジトリには絶対にコミットしない**(ServiceNow PDI内のシステムプロパティ等でのみ保持する。YouTubeでの実際の設計は下記参照)。

## ハッカソン情報(category 7、2026-09-29追加)

マネージャールームでの相談(「次のハッカソンに向けての準備をしたい、作品案を考えるための情報が足りない」)から着手した、PTD-065の一部。1〜6が記事・トレンドという「読み物」の収集なのに対し、これは「今応募できる案件そのもの」という性質の異なる情報のため、独立した観点として追加した。

- **Devpostの`/api/hackathons`は非公式ながら実際に動く公開JSON API**: Devpost自身は公式のAPIドキュメントを公開していないが、Devpostのサイト自体が裏で使っているのと同じエンドポイントで、認証不要・GETで叩ける。このリポジトリのworker-roomセッションはネットワークegress制限によりdevpost.comへ直接アクセスできなかったため、ユーザーがブラウザで直接アクセスして有効なJSON応答であることを確認した(実地検証、2026-09-29)。
- **AIテーマのみ抽出**: 全ジャンル約14,000件のハッカソンが対象のAPIのため、`themes`配列に`Machine Learning/AI`(またはそれに類する名称)を含むものだけを`fetchDevpostHackathons()`で抽出する。
- **状態遷移を追跡する専用の重複排除方式**: 他の情報源(記事・研究)は「一度公開されたら内容が変わらない」前提でURLだけを重複排除キーにしているが、ハッカソンは同じURLのまま開催状況(`open_state`: open→ended)や入賞発表の有無(`winners_announced`)が後から変わる。この変化(特に入賞発表のタイミング)を取りこぼさないよう、`insertItem()`に`dedupSuffix`(例: `#open`、`#ended-winners`)というオプション引数を追加し、状態が変わるたびに新しい行として記録されるようにした(`u_source_url`自体は常に実URLのまま)。**ユーザー指示により、期限切れ・終了済みのハッカソンも削除せず残す**(「今使えるか」だけでなく「世の中のハッカソンの傾向データ」としての価値があるため)。
- **入賞作品の中身は別スキルでAIが読んで要約する**: `/api/hackathons`には入賞作品の詳細(プロジェクト名・技術スタック等)は含まれず、個別ハッカソンのプロジェクトギャラリーにも公開JSON APIは存在しない(`<slug>.devpost.com/project-gallery.json`も実地検証したがエラーになることを確認済み)。正規表現でHTMLを解析する(Anthropic Newsと同じ、壊れやすい手法)代わりに、`research-item-curation`スキルと同じ考え方で、`hackathon-winner-curation`スキル(`.claude/skills/hackathon-winner-curation/`)がAI自身に`submission_gallery_url`を読ませて日本語要約を書かせる方式にした。このscheduled jobの役割は、あくまで機械的な一覧収集(`winners_announced`・`submission_gallery_url`の保存)までにとどめる。

## SEO/働き方の動向(category 8/9、2026-10-10追加)

manager-roomでの個人のキャリア実績作りの相談(37歳の節目に、資格試験の勉強と並行して、仕事以外の場での実績作りの手段を増やしたい)から、情報収集手段を広げられないか検討した一部。「SEOキーワードから世の中の動向を調査したい」「働き方(最先端/一般的/近未来的)を調査したい」という要望があり、以下の経緯で情報源を選定した。

- **Google Trendsは見送った**: 検索ボリューム指数そのものを無料・利用規約上クリーンに取得する公式手段(API)が存在しない。無料の代替手段はpytrends等の非公式スクレイパーのみで、Googleの利用規約上「automated queries」が明確に禁止されている領域に抵触するグレーゾーンのため、採用しなかった(詳細はprogress-tracker-dashboardのconcept-log.json参照)。
- **2026-11-29、Economic Policy Institute(EPI)を情報源から除外**: `https://www.epi.org/feed/`の最新記事が2020-08で更新が止まっていたうえ、内容が米国の賃金・労働組合・労働法などの政策中心で、目的(世の中の仕事の流れを知り、AIに任せる課題を見つける)にはFast Company(Work Life)・Allwork.Space・The Guardian(Work & Careers)で足りるため(ユーザー承認)。既に作成済みのHTTPメソッドは`setup_rest_messages.mjs`の`REMOVED_METHODS`で自動削除する。
- **公式RSSを提供している業界メディアを採用**: 代わりに、サイト側が機械読み取り用に正式に用意しているRSS/Atomフィードのみを対象にした(スクレイピングではないため利用規約上の懸念が無い)。category 8(世の中の動向・SEO/マーケティング業界)はSearch Engine Journal・Moz Blog、category 9(働き方の動向)はFast Company(Work Life)・Allwork.Space(いずれも最先端)・The Guardian(Work & Careers、一般的)・Economic Policy Institute(近未来的・労働市場の研究機関)を採用した。全件、実際にcurlでHTTP 200・`<item>`形式のRSSであることを実地検証済み(2026-10-10)。
- **見送った候補**: Hacker BackNews/HBR/BBC Worklife/HR Executive/SHRM/WEFのagenda feedは、URLが現在のサイト構成と合わず404、またはWAF(Webアプリケーションファイアウォール)によるアクセス拒否(403)で取得できなかったため見送った。架空のURLを使わない方針(CLAUDE.mdルール1)に基づき、確認できたものだけを採用している。
- **u_category選択肢(Choice)の追加が別途必要**: このリポジトリのスクリプトはsys_rest_message/sys_rest_message_fnのみを自動作成し、u_ai_research_itemのu_categoryフィールドのChoice定義automationは行っていない(category 6/7の追加時も同様)。ServiceNow Studio側で、u_categoryのChoiceリストに`8`(世の中の動向・SEO)・`9`(働き方の動向)を手動で追加する必要がある。

## YouTube Data API v3(category 2/5/10、2026-10-18追加、PTD-089)

manager-roomでの相談(「AIの最新技術」+「世の中のトレンドとして再生回数が多いキーワード」を知りたい、対象は日本・世界の両方)から着手。他の19情報源と違い、YouTube Data API v3は**APIキー認証が必須**という点が、このパイプライン初めての制約だった。

- **3種類のメソッドで2つの観点をカバー**: `aitech`(category 2、AI関連キーワードを新着順で検索)・`aitrend`(category 5、同じAI関連キーワードを再生回数順で検索)・`trendjp`/`trendworld`(category 10、日本/世界の急上昇動画をジャンル問わず取得)。世界分は`regionCode=US`を代用指標としている(YouTube Data APIに「世界共通」の値は無く、国コード必須のため)。
- **新設: category 10(世の中の話題・トレンド)**: 既存のcategory 2・5はAI関連に限定されるため、ジャンルを問わない世の中全般のトレンドを再生回数で捉える観点として追加した。**u_category選択肢(Choice)に`10`を追加する作業がServiceNow Studio側で別途必要**(category 6/7/8/9と同様)。
- **APIキーの扱い(このパイプライン初の認証付き情報源)**: `servicenow/scripts/setup_youtube_api_key.mjs`が、GitHub Actions SecretsのYOUTUBE_API_KEYを読み、ServiceNow PDI側のシステムプロパティ`youtube.api_key`(type: password2、暗号化保存)へ設定する。このリポジトリのどのファイルにもキーの値は一切現れない。

## 開発の失敗談・よくあるエラー(category 11、2026-11-08追加)

manager-roomでの相談(「要件定義・実装・テスト含めて、開発時の失敗談やよくあるエラーを収集しておいたほうが良いかなと考えている」)への対応。1〜10が「AI/技術の供給側の動向」中心なのに対し、これは開発プロセス自体の実体験・失敗事例という性質の異なる情報。

- **日本語圏(Qiita/Zenn)+英語圏(dev.to)の両方をカバー**: 既存の情報源が日英両方をカバーしている方針(例: category 8/9は英語圏のみ、category 2系はYouTubeで日英両方)に合わせ、個人開発者の失敗談が集まりやすいQiita「ポエム」「アンチパターン」タグ、障害の振り返り専門のZenn「postmortem」トピック、同種の英語圏記事を補うdev.to「postmortem」「debugging」タグを採用した。全件、`verify_source_urls.mjs`によるGitHub Actions実地検証でHTTP 200・想定形式(`<entry>`または`<item>`を含むAtom/RSS)を確認済み(2026-11-08)。
- **タグ・トピックの選定方針**: 要件定義・実装・テストの3フェーズを横断的にカバーする狙いだが、各プラットフォームに「要件定義の失敗」単体のタグは無いため、より包括的な「開発の振り返り・失敗談」系のタグ・トピックを採用した。要件定義段階の失敗談もこれらのタグの中に投稿される実例があるため、フェーズを絞ったタグより広めに収集する方針にした。
- **u_category選択肢(Choice)の追加が別途必要**: 他のcategory追加時と同様、ServiceNow Studio側で、u_categoryのChoiceリストに`11`(開発の失敗談・よくあるエラー)を手動で追加する必要がある。
- **${変数}事前登録の落とし穴を回避する設計**: 他の情報源が検索クエリを静的URLに埋め込んでいる理由(`${変数}`はHTTPメソッド側の「Variable」定義に事前登録しないと置換されずエラーも出ずに空振りする、という既知の落とし穴)はAPIキーには使えない(キーをコミットすることになってしまう)。
- **【2026-10-18・実機検証の結果、方式を修正】**: 当初`RESTMessageV2.setQueryParameter("key", apiKey)`で実行時にクエリパラメータを付与する設計にしていたが、`dry_run=false`実行後にScheduled Jobを実行して`check_fetch_log.mjs`(syslog確認用の診断スクリプト、下記参照)でログを確認したところ、4メソッド全てでGoogle側から`"Method doesn't allow unregistered callers...Please use API Key"`というHTTP 403(=キーが一切渡っていないことを示すエラー)が返っていることが判明した。システムプロパティ自体は正しく読めていた(未設定スキップではなく実際にリクエストが送信されていた)ため、`setQueryParameter`がこのPDIのバージョンでは期待通り機能していないと判断し、より確実な`RESTMessageV2.setEndpoint()`(エンドポイントURL自体を実行時に丸ごと上書きする標準メソッド)で、`setup_rest_messages.mjs`側と同じベースURL(キー無し)に`&key=...`を実行時に追加する方式へ修正した(`scheduled_job_ai_research_fetch.js`の`YOUTUBE_ENDPOINTS`参照)。これも(a)`${変数}`の事前登録が一切不要(b)コミットされるコードのどこにもキーの値が現れない、という当初の設計意図は維持している。
- **診断用スクリプト**: `servicenow/scripts/check_fetch_log.mjs`(+ `.github/workflows/servicenow-check-logs.yml`)が、Scheduled Jobの実行結果(`gs.info`/`gs.error`でsyslogへ出力される`[AIResearchFetcher] inserted=... skipped=... errors=[...]`)を読み取り専用で確認できる。ServiceNow PDIへ対話的にログインできない場合の標準的な動作確認手段として、今後も再利用できる。
- **無料枠の範囲内**: 1日4回の呼び出し(`search.list`×2=200クォータ単位、`videos.list`×2=数単位)で、YouTube Data API v3の無料枠(1日10,000クォータ単位)の2%程度にとどまる。

## アーキテクチャ

```
[ServiceNow Scheduled Job] --日次実行-->
  各情報源をREST Message経由でGET
    -> arXiv (Atom XML) / Hacker News (JSON) / Blog RSS(XML) / Devpost (JSON) をパース
    -> 正規化(category/title/summary/source_url/source_name/published_at)
    -> u_dedup_key(source_urlの正規化文字列。ハッカソンのみ状態を表すdedupSuffixを追加)で重複チェック
    -> 新規のみ u_ai_research_item テーブルへ insert
```

GAS(`progress-tracker-dashboard/gas/Code.gs`)と同じく、**ServiceNow側のコードはGitHubと自動連携していない**。このリポジトリの`servicenow/scheduled_job_ai_research_fetch.js`を、ServiceNowのスケジュールジョブエディタへ手動でコピー&ペーストする必要がある(コード変更のたびに再貼り付けが必要)。

## セットアップ手順(手動、ServiceNow PDI側)

### 1. テーブル作成: `u_ai_research_item`

Studio(または「システム定義 > テーブル」)から新規テーブルを作成し、以下のフィールドを追加する。

| フィールド名(列名) | 型 | 長さ/選択肢 | 説明 |
|---|---|---|---|
| `u_category` | Choice | 1〜10(上表「対象の10観点」参照) | 観点分類 |
| `u_title` | String | 200 | タイトル |
| `u_summary` | String | 4000 | 要約 |
| `u_source_url` | String | 1024 | 出典URL |
| `u_source_name` | String | 100 | arXiv / Hacker News / OpenAI Blog / Hugging Face Blog |
| `u_published_at` | Date/Time | - | 元記事の公開日時(取得できない場合は空) |
| `u_fetched_at` | Date/Time | - | このパイプラインが取得した日時 |
| `u_dedup_key` | String | 255 | 重複防止用キー(`u_source_url`を小文字化+末尾スラッシュ除去した正規化文字列、255文字まで)。**Unique制約を付けることを推奨** |

### 2. REST Message作成

「System Web Services > REST Message」から、以下の3レコードを作成する(いずれも認証不要・GET)。**手作業の代わりに、下記「REST Messageの自動作成(GitHub Actions)」で自動化することもできる。**

**REST Message: `AI Research - arXiv`**
- HTTPメソッド `search`: Endpoint `http://export.arxiv.org/api/query?search_query=cat:cs.AI+OR+cat:cs.CL+OR+cat:cs.LG&max_results=10&sortBy=submittedDate&sortOrder=descending`(クエリ文字列を含めた完全な静的URL。理由は下記「REST Messageの自動作成」の注記参照)

**REST Message: `AI Research - Hacker News`**
- HTTPメソッド `search`: Endpoint `http://hn.algolia.com/api/v1/search_by_date?query=AI&tags=story&hitsPerPage=20`(同上、静的URL)

**REST Message: `AI Research - Blog RSS`**
- HTTPメソッド `openai`: Endpoint `https://openai.com/blog/rss.xml`
- HTTPメソッド `huggingface`: Endpoint `https://huggingface.co/blog/feed.xml`
- HTTPメソッド `mittechreview`: Endpoint `https://www.technologyreview.com/topic/artificial-intelligence/feed/`(2026-08-30追加)
- HTTPメソッド `marktechpost`: Endpoint `https://www.marktechpost.com/feed/`(2026-08-30追加)
- HTTPメソッド `bytebytego`: Endpoint `https://blog.bytebytego.com/feed`(2026-08-30追加)
- HTTPメソッド `infoq`: Endpoint `https://feed.infoq.com/ai-ml-data-eng/`(2026-08-30追加)
- HTTPメソッド `martinfowler`: Endpoint `https://martinfowler.com/feed.atom`(2026-08-30追加)
- HTTPメソッド `architectureweekly`: Endpoint `https://www.architecture-weekly.com/feed`(2026-08-31追加)
- HTTPメソッド `geminideepmind`: Endpoint `https://deepmind.google/blog/rss.xml`(2026-08-31追加、Gemini関連発表を含むGoogle DeepMind Blog)

(2026-08-29追記: 当初あった`anthropic`メソッドは、Anthropicが公式RSSフィードを提供していないと実機検証で判明したため削除した。既に作成してしまっていた場合はservicenow-sub-agentのGitHub Actionsワークフローを再実行すると自動削除される。詳細は下記「既知の制約」参照)

(2026-08-30〜31追記: PTD-048の追加候補6件、およびGemini(`geminideepmind`、PTD-057)を全て上記の通りHTTPメソッドとして追加した。既存の「AI Research - Blog RSS」レコード自体は増やさず、同じレコードにHTTPメソッドを追加する形で拡張している(新規REST Messageレコードを増やさない冪等設計を踏襲)。Martin Fowler blogはAtom形式のため、`scheduled_job_ai_research_fetch.js`側のリンク抽出処理に`<link href="...">`属性からの抽出フォールバックを追加した(詳細は下記「既知の制約」参照)。Architecture Weeklyは当初候補URL2件とも実地検証に失敗したが、追加調査で判明した`www`付きの正しいURL(`https://www.architecture-weekly.com/feed`)で実地検証OKとなり採用した)

**2026-09-01、ServiceNow PDIへ実際に反映済み**: ユーザーの指示によりGitHub Actionsワークフローを`dry_run=false`で実行し(run #12)、上記7件のHTTPメソッド(`mittechreview`/`marktechpost`/`bytebytego`/`infoq`/`martinfowler`/`architectureweekly`/`geminideepmind`)を実際にServiceNow PDI上へ作成した(各sys_idをログで確認済み)。同時にScheduled Job(`AI Research Fetcher`)のscriptフィールドも最新のコードへ更新した。これで情報源は計11件(arXiv・Hacker News・Blog RSS 9メソッド)がServiceNow PDI上で稼働状態になっており、次回のScheduled Job実行(日次)から新規7情報源が収集対象に入る。`u_ai_research_item`への実際の書き込み確認は別途「4. 動作確認」の手順が必要。

**REST Message: `AI Research - Devpost`**(2026-09-29追加、category 7)
- HTTPメソッド `hackathons`: Endpoint `https://devpost.com/api/hackathons?page=1`(実機検証済み。ユーザーがブラウザで直接アクセスし、`hackathons`配列を含む有効なJSONを確認)

**まだServiceNow PDIへは未反映**: 上記のscheduled_job_ai_research_fetch.js・setup_rest_messages.mjs・verify_source_urls.mjsの変更はこのリポジトリへのcommitまでで、実際にPDIへ反映するには下記のいずれかが必要。
1. `.github/workflows/servicenow-setup.yml`を`dry_run=false`でworkflow_dispatch実行(REST Message「AI Research - Devpost」の新規作成)
2. `sync-scheduled-job`ジョブ(自動実行 or 手動trigger)で、Scheduled Jobのscript本文を最新化(こちらはコード変更のたびに毎回必要)

#### REST Messageの自動作成(GitHub Actions、2026-08-29追加)

上記3レコードは、`.github/workflows/servicenow-setup.yml`(手動実行=workflow_dispatch)から`servicenow/scripts/setup_rest_messages.mjs`を実行することで、ServiceNowのTable API経由で自動作成できる。手順:

1. ServiceNow PDI(dev395932.service-now.com)の`System OAuth > Application Registry`で、OAuth 2.0のClient Credentials grant用アプリケーションを作成し、Client ID/Client Secretを控える。「Create an OAuth API endpoint for external clients」(旧UI)・「New Inbound Integration Experience > New Integration > OAuth - Client credentials grant」(Zurich以降の新UI)のどちらで作成したものでも、トークン取得エンドポイント(`/oauth_token.do`)は共通のため問題なく使える。Client Credentials grant typeをシステム全体で有効化し、統合用ユーザーをこのOAuthアプリケーションに割り当てること(未設定だと401エラーになる)。
2. このリポジトリのGitHub Settings > Secrets and variables > Actionsで、以下3つのRepository secretを登録する(**値は絶対にコミット・チャットに書かない**)。
   - `SERVICENOW_INSTANCE_URL`: ServiceNow PDIのインスタンス(`dev395932.service-now.com`のようなホスト名でも、`https://dev395932.service-now.com`のような完全なURLでもどちらでもよい)
   - `SERVICENOW_CLIENT_ID`: 1.で発行されたClient ID
   - `SERVICENOW_CLIENT_SECRET`: 1.で発行されたClient Secret
3. GitHub Actionsの「Actions」タブから「ServiceNow REST Messageセットアップ(PTD-048)」をworkflow_dispatchで実行する。`dry_run`を`true`のまま(初期値)で1回実行し、ログに出力される作成予定の内容(REST Message名・HTTPメソッド・エンドポイント)を確認してから、`dry_run`を`false`にして再実行すると実際に作成される。
4. 既に存在するREST Message/HTTPメソッド(名前で判定)はスキップされ、重複作成はされない。想定と異なるエンドポイントが既に設定されている場合は上書きせず警告ログのみ出す。

**設計判断**: 当初案ではarXiv/Hacker Newsのクエリを`${変数}`によるランタイム置換にする想定だったが、ServiceNowのRESTMessageV2は`${varName}`をHTTPメソッド側の「Variable」定義に事前登録しないと、置換されずリテラルの`"${varName}"`のまま送信されて**エラーも出ずに検索結果が空になる**という既知の落とし穴がある。このworker-roomセッションはServiceNowへ対話的にログインしてその変数定義まわりの挙動を実機確認する手段がなく、かつscheduled_job_ai_research_fetch.jsが渡す値は常に固定(実行のたびに変えていない)ため、そもそも変数を使わずクエリ文字列をエンドポイントURLに直接埋め込んだ静的URLに設計変更した。検索クエリや件数を変更したい場合は、`servicenow/scripts/setup_rest_messages.mjs`とこのREADME、`servicenow/scheduled_job_ai_research_fetch.js`のコメントを合わせて修正すること。

### 3. スケジュールジョブ作成

「System Definition > Scheduled Jobs」から「Automatically run a script of your choosing」を選択し、`servicenow/scheduled_job_ai_research_fetch.js`の内容をそのまま貼り付ける。実行頻度は日次を推奨(無料PDIのリソース枠内で十分)。

**新規作成そのものは手動のまま(2026-08-29時点であえて自動化していない)**。理由: (1) UI操作としてはスクリプトの貼り付け+頻度選択+保存のみで、上記REST Message作成(3レコード×複数フィールド)より手間が小さい、(2) Table API経由で`sysauto_script`(Scheduled Script Execution)を新規作成する場合に必要な`run_type`等のフィールド構成を、このセッションからは実機で検証する手段がなく、誤った設定で「一見成功したが実際には動かない/意図しない頻度で動く」スケジュールジョブを作ってしまうリスクの方が、手作業の手間より大きいと判断した。

**ただし、作成済みのScheduled Jobのscript本文だけを最新化する部分更新は自動化した**(2026-08-29追加)。`servicenow/scheduled_job_ai_research_fetch.js`を編集するたびに手動で貼り直す必要をなくすため、`.github/workflows/servicenow-setup.yml`の`sync-scheduled-job`ジョブ(`servicenow/scripts/sync_scheduled_job.mjs`)を実行すると、script内の目印文字列(`AIResearchFetcher`)でScheduled Jobを特定し、`script`フィールドだけをPATCH更新する(実行頻度・有効/無効等の他の設定には一切触れない)。新規作成は上記の手作業で1度だけ行い、以後の**コード更新の反映はこのワークフローで自動化する**、という役割分担にした。将来スケジュール設定自体もTable APIで自動化したい場合は、まずServiceNow PDI上で実際に`sysauto_script`テーブルの必須フィールドをTable API(`GET /api/now/table/sysauto_script?sysparm_limit=1`等)で確認してから着手すること。

### 4. 動作確認

いきなりスケジュール実行に任せず、まず「System Definition > Scripts - Background」で同じスクリプトを1回手動実行し、`u_ai_research_item`に想定通り行が増えるか、エラーログ(`gs.error`)が出ていないかを確認することを強く推奨する(下記「既知の制約」も参照)。

## 既知の制約

- **RSS URLの実地検証結果(2026-08-29更新)**: この実装を行ったworker-roomセッション自身は、ネットワークegressポリシーにより`export.arxiv.org`・`hn.algolia.com`・`www.anthropic.com`等への外部アクセスが遮断される環境だったため(詳細はprogress-tracker-dashboardのPTD-045参照)、当初はAPI/RSS URLを実地検証できていなかった。2026-08-29、`.github/workflows/servicenow-setup.yml`の`verify-source-urls`ジョブ(GitHub Actionsランナーから実行、通常のインターネットアクセスを持つ)を実際に実行した結果、arXiv API・Hacker News API・OpenAI Blog RSS・Hugging Face Blog RSSの4件はHTTP 200・期待した形式で正常に確認できた。一方Anthropic Blog(`https://www.anthropic.com/rss.xml`)はHTTP 404(Next.jsアプリのエラーページ)であることが判明し、Anthropicが公式RSSフィードを提供していないことが分かったため情報源から除外した(上記「情報源」表参照)。このverify-source-urlsジョブは「情報源URL自体の生存確認」に留まり、ServiceNow上で`scheduled_job_ai_research_fetch.js`を実行した際の`u_ai_research_item`への実際の書き込みまでは検証できないため、PTD-050の手動確認(「4. 動作確認」)は引き続き必要
- **ServiceNow自体からのアクセスはこのセッションの制約を受けない**: 上記の実地未確認はこのCloud上のworker-roomセッションのネットワーク制限によるものであり、実際にスケジュールジョブを実行するServiceNow PDI自体のネットワークとは無関係。ServiceNow側は通常、外部の公開HTTPSエンドポイントへ問題なくアクセスできる
- arXiv/Hacker News/OpenAI Blog/Hugging Face Blogの正規表現ベース抽出は、2026-08-29にServiceNow PDI実機(Scheduled Job + Background Scripts)で動作確認済み。u_ai_research_itemへ実際に2039件(arXiv 10件・Hacker News 20件・Hugging Face 852件・OpenAI 1157件、arXiv/Hacker Newsは設定件数と完全一致)の書き込みを確認した
- **(2026-08-29発見・修正済み)u_published_atが常に空欄になるバグ**: 情報源ごとに日付形式が異なる(arXiv/Hacker NewsはISO8601、ブログRSSはRFC822)のに対し、抽出した日付文字列をServiceNowの`Date/Time`型フィールドへそのまま代入すると、形式が合わない場合エラーも出さず黙って空欄になる、という挙動を実機検証で確認した。`toGlideDateTimeString()`でJavaScriptの`Date`オブジェクトを経由し、ServiceNowが確実に解釈できる`"yyyy-MM-dd HH:mm:ss"`(UTC)形式に変換してから代入するよう修正した。修正前に取り込み済みの既存レコード(u_published_atが空欄のまま)は、1回限りのバックフィル用スクリプト`servicenow/backfill_published_at.js`をBackground Scriptsで実行することで遡って埋められる(新規insertは行わず、既存レコードの空欄のみ更新)
- **ServiceNow PDIの制約**: 開発・テスト目的限定というServiceNowのToSに従うこと。また、インスタンス作成から90日以上経過し、かつ10日間ログインが無い場合に自動回収される制約がある。本パイプラインが蓄積したデータを失わないよう、定期的に(90日を待たずに)ログインするか、必要であれば蓄積データを外部へエクスポートする運用を検討すること(現時点でエクスポートの自動化までは実装していない)
- **(2026-08-30発見・修正済み)Atom形式ブログでsourceUrlが常に空になる潜在バグ**: PTD-048拡張でMartin Fowler blog(Atom)を追加するにあたり、既存の`extractTag`(`<tag>content</tag>`のように閉じタグにテキストを持つ前提)ではAtomの`<link href="..." rel="alternate"/>`のような自己終端タグの属性値を取得できないことに気づいた(そのまま追加するとMartin Fowler由来の全記事でsourceUrlが空→`insertItem`側でdedupKey空とみなされ静かにスキップされ続ける)。属性値抽出用の`extractAttr`を追加し、リンク抽出をRSS形式→Atom形式(属性)→`<guid>`の順にフォールバックするよう修正した(実装時のコードレビューで発見、ServiceNow実機でのAtom記事insert確認はこのワークフロー実行後に行う)
- **(2026-08-30発見→31解決)PTD-048追加候補6件のうちArchitecture Weeklyは当初未採用、追加調査で正しいURL判明**: 候補URL2件(`architecture-weekly.com/feed`・Substack版`softwarearchitectureweekly.substack.com/feed`)を実地検証した結果、前者は接続失敗(`fetch failed`)、後者はHTTP 403(Cloudflareのbot対策ページ)で、いずれも有効なフィードとして取得できなかった。CL-009の教訓に従い、どちらのURLを採用すべきかを推測で決めず、progress-tracker-dashboard側に相談事項(PTD-056)として記録した。その後の追加調査で、運営者(Oskar Dudycz)のSubstackカスタムドメインは`www`付きの`www.architecture-weekly.com`だと判明し、`https://www.architecture-weekly.com/feed`を実地検証した結果HTTP 200・RSS 2.0を確認できたため採用した(詳細は上記「情報源」表・PTD-048/PTD-056参照)
- 重複排除は`u_source_url`を正規化した`u_dedup_key`の完全一致のみで判定している(ServiceNowの標準ハッシュAPIを実機確認できなかったため、あえてハッシュ化せず正規化文字列そのものを使う設計にした)。同じ記事が`http://`と`https://`のように大きく異なる形で重複する場合までは防げない

## ServiceNow Business Rule等の自動化(このリポジトリのAI研究パイプライン以外の依頼)

2026-08-30、manager-room経由の依頼で`sc_cat_item`(カタログアイテム)更新時にログ出力するBusiness Ruleを追加した。これはAI研究パイプライン本体とは無関係の、ServiceNow PDI上の別要件への対応で、`.github/workflows/servicenow-business-rules.yml`(`servicenow/scripts/setup_business_rule_sc_cat_item.mjs`)として独立したワークフローで管理している(REST Message/Scheduled Job同期と混ぜると無関係な作業のたびにカタログアイテムが触られてしまうため、意図的に別ワークフローにした)。認証情報の登録手順は上記「REST Messageの自動作成」と共通。今後同様のBusiness Rule/Catalog Client Script/Flow Designer等の依頼が来た場合も、この形式(スキーマの動的確認・DRY_RUN・モックテスト・実機での動作確認までを1つのスクリプト+ワークフローにまとめる)を踏襲する想定。詳細な設計判断はconcept-log.json参照。

## 将来の拡張(検討中、未実装): 埋め込み(embedding)によるセマンティック検索

2026-09-06、`data/research-items.json`が2481件・約1.67MBまで増え、質問のたびに全件を読むと時間・トークンがかかる問題について、ユーザーとPTD-061として相談した(まだ実装していない、計画段階)。

- **やりたいこと**: 現在のカテゴリ/日付ベースの構造化フィルタに加えて、キーワードが完全一致しなくても「意味が近い」記事を検索できるようにする(例:「医療」という単語がなくても「画像診断支援」の記事を「医療分野のAI活用」という質問で見つけられるようにする)
- **方式**: 有料の外部埋め込みAPI(OpenAI等)は使わず、無料のオープンソース埋め込みモデル(Sentence Transformers系、例: `all-MiniLM-L6-v2`)をGitHub Actions上で実行し、各記事のタイトル+要約をベクトル化して保存する。質問時は同じモデルで質問文もベクトル化し、コサイン類似度で近い上位数件だけを抽出する
- **コスト**: このリポジトリはpublicのためGitHub Actions実行時間は無制限・無料。埋め込みモデル自体も無料・オフライン実行可能(外部API・APIキー不要)なため、初期実装後の運用コストは金銭的に$0にできる見込み(CLAUDE.mdの「永久無料」方針と整合)
- **実装規模**: 埋め込み生成スクリプト・類似度検索ロジック・日次差分更新の3点が必要で、軽微な変更とは言えない規模。progress-tracker-dashboardの方針(大きな実装はworker-roomへ依頼)に沿って別セッションへ依頼する想定
- 詳細な技術的背景はprogress-tracker-dashboardの`data/concept-log.json`のCL-018、タスクの状態は`data/tasks.json`のPTD-061参照

## 意味のある実装判断の記録

DB設計(単一テーブル+category列による分類、dedup_keyによる重複防止)や、REST Message + Scheduled Jobという構成についての判断根拠は、`gurii-gabreh/progress-tracker-dashboard`の`data/concept-log.json`にも記録している(CLAUDE.mdコア規則の指示に従い)。
