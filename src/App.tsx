import { useEffect, useMemo, useState } from "react";

const BASE = import.meta.env.BASE_URL;

type Theme = "field" | "exhibit";
type Mode = "fill" | "structure" | "classify" | "timeline";
type Kind =
  | "fill"
  | "hierarchy"
  | "anatomy"
  | "multi"
  | "choice"
  | "timeline-map";
type Answer = string | string[] | Record<string, string>;
type Status = "correct" | "incorrect";

type Option = { id: string; label: string; note?: string };
type WordCard = {
  id: string;
  label: string;
  kind: "group" | "era" | "earth" | "event" | "feature";
};
type HierarchyNode = {
  id: string;
  label?: string;
  note?: string;
  slotId?: string;
  children?: HierarchyNode[];
};
type TimelineStop = {
  id: "triassic" | "jurassic" | "cretaceous";
  range: string;
  image: "pangaea" | "split" | "opening";
  imageLabel: string;
  eraSlot: string;
  geoSlot: string;
  lifeSlot: string;
};
type Question = {
  id: number;
  mode: Mode;
  kind: Kind;
  topic: string;
  lead: string;
  before?: string;
  after?: string;
  accepted?: string[];
  correct: string | string[] | Record<string, string>;
  options?: Option[];
  cards?: WordCard[];
  tree?: HierarchyNode;
  timeline?: TimelineStop[];
  hint: string;
  explanation: string;
};

const modes: Record<Mode, { label: string; icon: string; sub: string }> = {
  fill: { label: "穴埋め", icon: "✎", sub: "文章を思い出す" },
  structure: { label: "構造を組み立てる", icon: "⌘", sub: "系統樹へ配置する" },
  classify: { label: "恐竜を選ぶ", icon: "◇", sub: "分類を見分ける" },
  timeline: { label: "時代をつなぐ", icon: "⌛", sub: "時間軸と大陸図へ配置" },
};

const questions: Question[] = [
  {
    id: 1,
    mode: "fill",
    kind: "fill",
    topic: "系統分類",
    lead: "鳥類の位置を、入れ子の分類で確認します。",
    before: "鳥類は進化系統上、恐竜類の一部であり、さらに",
    after: "の一部でもある。",
    accepted: ["爬虫類", "爬虫類系統"],
    correct: "爬虫類",
    hint: "「鳥類に近い別の生き物」ではなく、鳥類を内側に含む大きな分類です。",
    explanation:
      "鳥類は獣脚類の恐竜から進化したため恐竜類に含まれ、恐竜類は爬虫類系統に含まれます。鳥類は現生する恐竜であり、爬虫類の一部です。",
  },
  {
    id: 2,
    mode: "fill",
    kind: "fill",
    topic: "中生代",
    lead: "中生代の時代名を思い出します。",
    before: "三畳紀、ジュラ紀に続く、中生代最後の時代は",
    after: "である。",
    accepted: ["白亜紀"],
    correct: "白亜紀",
    hint: "白いチョーク質の地層が名称の由来です。",
    explanation:
      "中生代は三畳紀→ジュラ紀→白亜紀の順です。白亜紀の名称は、ヨーロッパの白いチョーク質の地層に由来します。",
  },
  {
    id: 3,
    mode: "fill",
    kind: "fill",
    topic: "植物の進化",
    lead: "三畳紀の植生について考えます。",
    before: "三畳紀に裸子植物やシダ植物が目立つのは、",
    after: "がまだ十分に多様化していなかったことが大きい。",
    accepted: ["被子植物"],
    correct: "被子植物",
    hint: "白亜紀に大きく多様化した、花と果実をつくる植物です。",
    explanation:
      "植生が周期的に元へ戻ったからではありません。被子植物が多様化する前だったため、すでに繁栄していた裸子植物やシダ植物が主要な植生でした。",
  },
  {
    id: 4,
    mode: "fill",
    kind: "fill",
    topic: "大量絶滅",
    lead: "白亜紀末の転換点を確認します。",
    before: "約6600万年前、現在のメキシコ付近に形成された巨大衝突跡は",
    after: "・クレーターと呼ばれる。",
    accepted: ["チクシュルーブ", "チクシュルブ"],
    correct: "チクシュルーブ",
    hint: "ユカタン半島にある、白亜紀末の隕石衝突跡です。",
    explanation:
      "衝突後の塵やエアロゾルが日光を遮り、寒冷化と光合成の低下を招きました。食物網が崩れ、非鳥類型恐竜は絶滅しました。",
  },
  {
    id: 5,
    mode: "structure",
    kind: "hierarchy",
    topic: "爬虫類から鳥類までの分類",
    lead: "分類全体を一つの系統樹として完成させてください。",
    cards: [
      { id: "sauropsid", label: "竜弓類（爬虫類の系統）", kind: "group" },
      { id: "dinosaur", label: "恐竜類", kind: "group" },
      { id: "bird", label: "鳥類", kind: "group" },
      { id: "amniote", label: "羊膜類", kind: "group" },
      { id: "ornithischia", label: "鳥盤類", kind: "group" },
      { id: "marginocephalia", label: "周飾頭類", kind: "group" },
      { id: "ornithopod", label: "鳥脚類", kind: "group" },
      { id: "thyreophora", label: "装盾類", kind: "group" },
      { id: "theropod", label: "獣脚類", kind: "group" },
      { id: "diapsid", label: "双弓類", kind: "group" },
      { id: "sauropodomorph", label: "竜脚形類", kind: "group" },
      { id: "archosaur", label: "主竜類", kind: "group" },
      { id: "saurischia", label: "竜盤類", kind: "group" },
    ],
    tree: {
      id: "root",
      label: "四足類（四肢動物）",
      note: "分類図の起点",
      children: [
        { id: "amphibian", label: "両生類など", note: "参考枝" },
        {
          id: "amniote",
          slotId: "h5-amniote",
          children: [
            { id: "mammal", label: "哺乳類など", note: "参考枝" },
            {
              id: "sauropsid",
              slotId: "h5-sauropsid",
              children: [
                {
                  id: "diapsid",
                  slotId: "h5-diapsid",
                  children: [
                    {
                      id: "other-diapsids",
                      label: "トカゲ・首長竜など",
                      note: "恐竜ではない参考枝",
                    },
                    {
                      id: "archosaur",
                      slotId: "h5-archosaur",
                      children: [
                        { id: "croc", label: "ワニ類", note: "恐竜ではない" },
                        { id: "pterosaur", label: "翼竜類", note: "恐竜ではない" },
                        {
                          id: "dinosaur",
                          slotId: "h5-dinosaur",
                          children: [
                            {
                              id: "saurischia",
                              slotId: "h5-saurischia",
                              children: [
                                {
                                  id: "sauropodomorph",
                                  slotId: "h5-sauropodomorph",
                                },
                                {
                                  id: "theropod",
                                  slotId: "h5-theropod",
                                  children: [
                                    { id: "bird", slotId: "h5-bird" },
                                  ],
                                },
                              ],
                            },
                            {
                              id: "ornithischia",
                              slotId: "h5-ornithischia",
                              children: [
                                {
                                  id: "marginocephalia",
                                  slotId: "h5-marginocephalia",
                                },
                                {
                                  id: "ornithopod",
                                  slotId: "h5-ornithopod",
                                },
                                {
                                  id: "thyreophora",
                                  slotId: "h5-thyreophora",
                                },
                              ],
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    correct: {
      "h5-amniote": "amniote",
      "h5-sauropsid": "sauropsid",
      "h5-diapsid": "diapsid",
      "h5-archosaur": "archosaur",
      "h5-dinosaur": "dinosaur",
      "h5-ornithischia": "ornithischia",
      "h5-saurischia": "saurischia",
      "h5-sauropodomorph": "sauropodomorph",
      "h5-theropod": "theropod",
      "h5-bird": "bird",
      "h5-marginocephalia": "marginocephalia",
      "h5-ornithopod": "ornithopod",
      "h5-thyreophora": "thyreophora",
    },
    hint: "四足類から羊膜類、双弓類、主竜類、恐竜類へ進みます。鳥盤類の3群は「周飾頭類・鳥脚類・装盾類」です。",
    explanation:
      "四足類から羊膜類、竜弓類、双弓類、主竜類を経て恐竜類へたどります。恐竜類は竜盤類と鳥盤類に分かれ、竜盤類には獣脚類と竜脚形類、鳥盤類には周飾頭類・鳥脚類・装盾類が含まれます。鳥類は獣脚類の内側です。「鳥頭類」ではなく「周飾頭類」が正しい名称です。",
  },
  {
    id: 6,
    mode: "classify",
    kind: "anatomy",
    topic: "恐竜を見分ける骨格",
    lead: "脚の付き方と骨盤の違いを、イラストへ対応させてください。",
    cards: [
      { id: "feature-open", label: "寛骨臼が貫通し、穴が開いている", kind: "feature" },
      { id: "feature-sprawl", label: "はい歩き姿勢：脚が胴体の横へ張り出す", kind: "feature" },
      { id: "feature-semi", label: "半直立姿勢：脚を曲げてやや下へ向ける", kind: "feature" },
      { id: "feature-erect", label: "直立姿勢：脚が胴体の真下へ伸びる", kind: "feature" },
      { id: "feature-closed", label: "へこみがあり、寛骨臼は貫通しない", kind: "feature" },
    ],
    correct: {
      "posture-sprawling": "feature-sprawl",
      "posture-semi": "feature-semi",
      "posture-erect": "feature-erect",
      "hip-nondino": "feature-closed",
      "hip-dino": "feature-open",
    },
    hint: "トカゲやカメは横、ワニは中間、恐竜は胴体の真下です。骨盤では、ムカシトカゲのへこみと恐竜の貫通した穴を比べます。",
    explanation:
      "恐竜も爬虫類です。本の図では、トカゲ・カメなどのはい歩き姿勢、ワニなどの半直立姿勢、恐竜・哺乳類などの直立姿勢を比較しています。骨盤では、ムカシトカゲの寛骨臼がへこみにとどまるのに対し、恐竜では寛骨臼が貫通して大腿骨頭がはまります。姿勢だけで恐竜を決めず、骨盤など複数の特徴を合わせて判断します。",
  },
  {
    id: 7,
    mode: "classify",
    kind: "multi",
    topic: "恐竜か、恐竜ではないか",
    lead: "恐竜類に含まれるものをすべて選んでください。",
    options: [
      { id: "raptor", label: "フクイラプトル", note: "獣脚類" },
      { id: "saurus", label: "フクイサウルス", note: "鳥脚類" },
      { id: "titan", label: "フクイティタン", note: "竜脚形類" },
      { id: "elasmo", label: "エラスモサウルス", note: "海生爬虫類" },
      { id: "darwin", label: "ダーウィノプテルス", note: "翼竜類" },
      { id: "alligator", label: "アメリカアリゲーター", note: "ワニ類" },
      { id: "komodo", label: "コモドオオトカゲ", note: "有鱗類" },
    ],
    correct: ["raptor", "saurus", "titan"],
    hint: "海や空にいた中生代の爬虫類が、すべて恐竜だったわけではありません。",
    explanation:
      "フクイラプトル、フクイサウルス、フクイティタンは恐竜です。首長竜・翼竜・ワニ類・トカゲ類は爬虫類ですが恐竜類ではありません。",
  },
  {
    id: 8,
    mode: "classify",
    kind: "choice",
    topic: "なぜ鳥類は爬虫類なのか",
    lead: "進化系統にもとづく説明として、最も適切なものを選んでください。",
    options: [
      {
        id: "nested",
        label:
          "鳥類は獣脚類の恐竜から進化し、恐竜類が爬虫類系統に含まれるため",
      },
      { id: "scales", label: "鳥類の脚に鱗があり、外見が似ているため" },
      { id: "eggs", label: "卵を産む動物は、すべて爬虫類になるため" },
      { id: "flight", label: "翼竜と同じように空を飛ぶため" },
    ],
    correct: "nested",
    hint: "分類は一部の外見ではなく、共通祖先と分岐関係をもとに決めます。",
    explanation:
      "系統分類では、子孫は祖先の属した大きな系統から外れません。鳥類は恐竜類の一部で、恐竜類は爬虫類系統の一部なので、鳥類も爬虫類です。",
  },
  {
    id: 9,
    mode: "timeline",
    kind: "timeline-map",
    topic: "中生代の大陸と生物史",
    lead: "中生代全体を一つの時間軸として、時代名・大陸の変化・生物史を配置してください。",
    cards: [
      { id: "life-jurassic", label: "竜脚形類が繁栄し、初期の鳥類が現れる", kind: "event" },
      { id: "earth-cretaceous", label: "大西洋が広がり、現在に近い配置へ", kind: "earth" },
      { id: "era-cretaceous", label: "白亜紀", kind: "era" },
      { id: "life-triassic", label: "初期の恐竜が現れ、裸子植物・シダが主要", kind: "event" },
      { id: "earth-triassic", label: "超大陸パンゲアがほぼ一体", kind: "earth" },
      { id: "era-triassic", label: "三畳紀", kind: "era" },
      { id: "life-cretaceous", label: "被子植物が多様化し、末期に大量絶滅", kind: "event" },
      { id: "era-jurassic", label: "ジュラ紀", kind: "era" },
      { id: "earth-jurassic", label: "パンゲアの分裂が進み、北大西洋が開き始める", kind: "earth" },
    ],
    timeline: [
      {
        id: "triassic",
        range: "資料図：約2億3200万年前",
        image: "pangaea",
        imageLabel: "三畳紀中期、約2億3200万年前の超大陸パンゲアの復元模式図",
        eraSlot: "triassic-era",
        geoSlot: "triassic-geo",
        lifeSlot: "triassic-life",
      },
      {
        id: "jurassic",
        range: "資料図：約1億6900万年前",
        image: "split",
        imageLabel: "ジュラ紀中期、約1億6900万年前のローラシアとゴンドワナの復元模式図",
        eraSlot: "jurassic-era",
        geoSlot: "jurassic-geo",
        lifeSlot: "jurassic-life",
      },
      {
        id: "cretaceous",
        range: "資料図：約7600万年前",
        image: "opening",
        imageLabel: "白亜紀後期、約7600万年前の分裂した大陸配置の復元模式図",
        eraSlot: "cretaceous-era",
        geoSlot: "cretaceous-geo",
        lifeSlot: "cretaceous-life",
      },
    ],
    correct: {
      "triassic-era": "era-triassic",
      "triassic-geo": "earth-triassic",
      "triassic-life": "life-triassic",
      "jurassic-era": "era-jurassic",
      "jurassic-geo": "earth-jurassic",
      "jurassic-life": "life-jurassic",
      "cretaceous-era": "era-cretaceous",
      "cretaceous-geo": "earth-cretaceous",
      "cretaceous-life": "life-cretaceous",
    },
    hint: "大陸はパンゲアが一体の状態から分裂し、大西洋が拡大します。生物史は恐竜の登場→竜脚形類の繁栄→被子植物の多様化と大量絶滅です。",
    explanation:
      "三畳紀（約2億5190万〜2億140万年前）にはパンゲアがほぼ一体で、初期の恐竜が現れました。ジュラ紀（約2億140万〜1億4500万年前）には分裂が進み、竜脚形類が繁栄します。白亜紀（約1億4500万〜6600万年前）には大西洋が拡大し、被子植物が多様化した後、末期に非鳥類型恐竜が絶滅しました。大陸図は各時代の代表的な一時点を簡略化した復元です。",
  },
];

const emptyAnswers = Object.fromEntries(
  questions.map((q) => [
    q.id,
    q.kind === "multi"
      ? []
      : q.kind === "hierarchy" || q.kind === "anatomy" || q.kind === "timeline-map"
        ? {}
        : "",
  ]),
) as Record<number, Answer>;

const norm = (value: string) =>
  value.trim().toLowerCase().replace(/[\s・。、,.]/g, "");
const sameSet = (a: string[], b: string[]) =>
  [...a].sort().join("|") === [...b].sort().join("|");

function ContinentDiagram({
  variant,
  label,
}: {
  variant: TimelineStop["image"];
  label: string;
}) {
  const clipId = `continent-clip-${variant}`;

  return (
    <svg
      className={`continent-diagram continent-${variant}`}
      viewBox="0 0 260 150"
      role="img"
      aria-label={label}
    >
      <defs>
        <clipPath id={clipId}>
          <ellipse cx="130" cy="75" rx="127" ry="70" />
        </clipPath>
      </defs>
      <ellipse cx="130" cy="75" rx="127" ry="70" className="ocean" />
      <g clipPath={`url(#${clipId})`}>
        <path
          className="latitude"
          d="M2 38 C65 27 195 27 258 38 M0 75 C70 70 190 70 260 75 M2 112 C67 123 193 123 258 112"
        />
        {variant === "pangaea" && (
          <>
            <path
              className="landmass"
              d="M65 20 C87 12 113 18 128 29 C146 23 180 29 198 42 C214 44 221 55 211 64 C198 70 181 64 166 69 C176 77 171 87 158 91 C158 104 150 122 137 132 C124 137 116 124 108 113 C94 112 76 104 72 92 C58 87 54 76 63 68 C53 58 53 47 62 40 C56 32 58 24 65 20Z"
            />
            <path
              className="inland-sea"
              d="M150 48 C169 42 196 47 204 57 C190 61 173 59 159 66 C148 67 140 61 144 55 C145 52 147 50 150 48Z"
            />
            <text className="map-label land-name" x="116" y="85">パンゲア</text>
            <text className="map-label sea-name" x="177" y="57">テチス海</text>
            <text className="map-label faint" x="29" y="124">パンタラッサ海</text>
          </>
        )}
        {variant === "split" && (
          <>
            <path
              className="landmass"
              d="M33 25 C51 14 79 18 92 28 C111 18 139 22 151 31 C171 25 204 33 219 46 C230 55 220 65 204 64 C190 71 172 65 159 70 C143 66 126 59 111 62 C94 69 76 63 66 55 C49 57 28 44 33 25Z"
            />
            <path
              className="landmass"
              d="M54 83 C72 71 96 77 109 88 C122 82 140 85 149 93 C165 83 184 89 190 101 C210 96 231 108 225 121 C214 133 194 128 179 124 C164 139 144 138 132 125 C116 134 95 128 89 115 C72 118 55 110 59 99 C46 95 43 89 54 83Z"
            />
            <path className="island-land" d="M193 72 C201 66 213 70 211 79 C206 85 196 84 192 78Z" />
            <text className="map-label land-name" x="118" y="49">ローラシア</text>
            <text className="map-label land-name" x="125" y="108">ゴンドワナ</text>
            <text className="map-label sea-name" x="128" y="79">北大西洋</text>
          </>
        )}
        {variant === "opening" && (
          <>
            <path className="landmass" d="M21 27 C36 17 57 19 67 31 C78 37 78 48 68 55 C57 55 53 65 41 64 C27 60 26 51 17 47 C10 40 12 32 21 27Z" />
            <path className="landmass" d="M63 76 C74 68 88 73 92 84 C101 93 94 108 87 118 C83 130 75 136 69 126 C65 115 69 105 62 97 C54 91 55 82 63 76Z" />
            <path className="landmass" d="M128 23 C146 14 169 18 181 28 C197 23 220 31 231 42 C241 50 233 59 220 60 C209 68 195 60 183 64 C169 64 159 57 147 60 C137 56 127 49 132 41 C122 35 121 28 128 23Z" />
            <path className="landmass" d="M139 69 C151 62 165 68 168 79 C177 88 173 102 164 112 C155 122 146 115 143 103 C137 94 142 86 137 80 C133 75 135 72 139 69Z" />
            <path className="island-land" d="M181 88 C187 84 194 88 192 95 C189 101 183 101 180 96Z" />
            <path className="island-land" d="M194 72 C202 66 211 70 212 78 C209 87 201 89 196 83Z" />
            <path className="landmass" d="M210 99 C220 91 236 97 240 108 C245 117 235 127 224 126 C214 122 207 109 210 99Z" />
            <path className="landmass" d="M150 130 C170 119 204 122 229 135 L236 145 H142 C137 140 141 134 150 130Z" />
            <text className="map-label land-name" x="42" y="45">北米</text>
            <text className="map-label land-name" x="76" y="95">南米</text>
            <text className="map-label land-name" x="176" y="45">ユーラシア</text>
            <text className="map-label land-name" x="154" y="91">アフリカ</text>
            <text className="map-label sea-name" x="111" y="82">大西洋</text>
            <text className="map-label land-name" x="203" y="79">インド</text>
            <text className="map-label land-name" x="226" y="112">豪州</text>
          </>
        )}
      </g>
    </svg>
  );
}

function PostureDiagram({
  variant,
  label,
}: {
  variant: "sprawling" | "semi" | "erect";
  label: string;
}) {
  return (
    <svg className={`anatomy-diagram posture-${variant}`} viewBox="0 0 220 150" role="img" aria-label={label}>
      <path className="ground" d="M15 137 H205" />
      <ellipse className="body" cx="110" cy="45" rx="49" ry="24" />
      <path className="spine" d="M72 43 H148" />
      <circle className="joint" cx="88" cy="62" r="6" />
      <circle className="joint" cx="132" cy="62" r="6" />
      {variant === "sprawling" ? (
        <>
          <path className="bone" d="M88 62 L45 78 L28 124 M132 62 L175 78 L192 124" />
          <path className="foot" d="M20 126 H45 M175 126 H201" />
          <path className="guide" d="M110 72 V127" />
          <path className="motion-arrow" d="M76 70 H46 M144 70 H174" />
        </>
      ) : variant === "semi" ? (
        <>
          <path className="bone" d="M88 62 L61 83 L54 126 M132 62 L159 83 L166 126" />
          <path className="foot" d="M43 128 H66 M155 128 H178" />
          <path className="guide" d="M110 70 V131" />
          <path className="motion-arrow" d="M81 72 L63 92 M139 72 L157 92" />
        </>
      ) : (
        <>
          <path className="bone" d="M88 62 L83 101 L72 129 M132 62 L137 101 L148 129" />
          <path className="foot" d="M63 131 H85 M137 131 H159" />
          <path className="guide" d="M110 70 V132" />
          <path className="motion-arrow" d="M101 75 V112 M119 75 V112" />
        </>
      )}
    </svg>
  );
}

function PelvisDiagram({
  variant,
  label,
}: {
  variant: "closed" | "open";
  label: string;
}) {
  return (
    <svg className={`anatomy-diagram pelvis-${variant}`} viewBox="0 0 220 150" role="img" aria-label={label}>
      {variant === "closed" ? (
        <path className="pelvis-bone" d="M64 18 C78 19 93 31 95 49 L105 62 C96 75 88 88 85 104 L73 126 L55 123 L67 90 C48 96 32 92 28 80 C39 67 47 49 51 31 C54 23 58 19 64 18Z M104 62 C123 44 152 36 176 43 C188 51 187 66 176 76 C158 78 142 77 130 84 L116 126 L98 125 L104 78Z" />
      ) : (
        <path className="pelvis-bone" d="M34 30 C70 15 121 17 160 29 C180 34 190 47 181 60 C165 69 145 64 132 72 L149 118 L132 128 L110 84 L91 126 L72 118 L91 76 C72 73 50 68 35 58 C24 50 24 38 34 30Z" />
      )}
      <circle className="socket-ring" cx="116" cy="66" r="22" />
      <circle className="socket-center" cx="116" cy="66" r="13" />
      <path className="femur" d="M116 80 L129 132" />
      <circle className="femur-head" cx="116" cy="78" r="8" />
    </svg>
  );
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") return "field";
    const saved = localStorage.getItem("dino-quiz-theme");
    return saved === "exhibit" ? "exhibit" : "field";
  });
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] =
    useState<Record<number, Answer>>(emptyAnswers);
  const [results, setResults] = useState<Record<number, Status>>({});
  const [hints, setHints] = useState<Record<number, boolean>>({});
  const [heldCard, setHeldCard] = useState<string | null>(null);
  const [draggedCard, setDraggedCard] = useState<string | null>(null);

  const q = questions[index];
  const answer = answers[q.id];
  const status = results[q.id];
  const completed = Object.keys(results).length;
  const score = Object.values(results).filter((v) => v === "correct").length;
  const modeQuestions = questions.filter((item) => item.mode === q.mode);
  const modePos = modeQuestions.findIndex((item) => item.id === q.id) + 1;
  const progress = Math.round((completed / questions.length) * 100);

  useEffect(() => localStorage.setItem("dino-quiz-theme", theme), [theme]);

  const answered = useMemo(() => {
    if (typeof answer === "string") return answer.trim().length > 0;
    if (Array.isArray(answer)) return answer.length > 0;
    return (
      Object.keys(answer).length ===
      Object.keys(q.correct as Record<string, string>).length
    );
  }, [answer, q.correct]);

  function setAnswer(value: Answer) {
    setAnswers((prev) => ({ ...prev, [q.id]: value }));
    setResults((prev) => {
      const next = { ...prev };
      delete next[q.id];
      return next;
    });
  }

  function check() {
    let ok = false;
    if (q.kind === "fill")
      ok = (q.accepted ?? []).map(norm).includes(norm(String(answer)));
    if (q.kind === "choice") ok = answer === q.correct;
    if (q.kind === "multi")
      ok = sameSet(answer as string[], q.correct as string[]);
    if (q.kind === "hierarchy" || q.kind === "anatomy" || q.kind === "timeline-map") {
      const a = answer as Record<string, string>;
      const c = q.correct as Record<string, string>;
      ok = Object.entries(c).every(([slotId, cardId]) => a[slotId] === cardId);
    }
    setResults((prev) => ({ ...prev, [q.id]: ok ? "correct" : "incorrect" }));
  }

  function chooseMode(mode: Mode) {
    setIndex(questions.findIndex((item) => item.mode === mode));
    setHeldCard(null);
    setDraggedCard(null);
    scrollTo({ top: 0, behavior: "smooth" });
  }

  function go(next: number) {
    setIndex(Math.max(0, Math.min(questions.length - 1, next)));
    setHeldCard(null);
    setDraggedCard(null);
    scrollTo({ top: 0, behavior: "smooth" });
  }

  function reset() {
    setAnswers(emptyAnswers);
    setResults({});
    setHints({});
    setIndex(0);
    setHeldCard(null);
    setDraggedCard(null);
  }

  function toggleMulti(id: string) {
    const selected = new Set(answer as string[]);
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
    setAnswer([...selected]);
  }

  function cardLabel(cardId?: string) {
    return (q.cards ?? []).find((card) => card.id === cardId)?.label ?? "";
  }

  function placeCard(slotId: string, cardId: string | null) {
    if (!cardId) return;
    const next = { ...(answer as Record<string, string>) };
    Object.entries(next).forEach(([placedSlot, placedCard]) => {
      if (placedCard === cardId) delete next[placedSlot];
    });
    next[slotId] = cardId;
    setAnswer(next);
    setHeldCard(null);
    setDraggedCard(null);
  }

  function takeCard(slotId: string) {
    const next = { ...(answer as Record<string, string>) };
    const cardId = next[slotId];
    if (!cardId) return;
    delete next[slotId];
    setAnswer(next);
    setHeldCard(cardId);
  }

  function renderPlacementSlot(
    slotId: string,
    type:
      | "分類名"
      | "時代名"
      | "大陸"
      | "生物・環境"
      | "脚の特徴"
      | "骨盤の特徴",
  ) {
    const cardId = (answer as Record<string, string>)[slotId];
    const value = cardLabel(cardId);
    return (
      <button
        type="button"
        className={`placement-slot ${cardId ? "filled" : ""} ${heldCard ? "ready" : ""}`}
        data-slot-id={slotId}
        data-slot-type={type}
        aria-label={
          value
            ? `${type}の配置枠。現在は${value}。クリックで持ち上げる`
            : `${type}の配置枠。${heldCard ? `${cardLabel(heldCard)}を置く` : "カードを選んでください"}`
        }
        onClick={() => (heldCard ? placeCard(slotId, heldCard) : takeCard(slotId))}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          placeCard(slotId, draggedCard || event.dataTransfer.getData("text/plain"));
        }}
      >
        <small>{type}</small>
        <b>{value || "カードを置く"}</b>
        {value && <span aria-hidden="true">↗</span>}
      </button>
    );
  }

  function renderTree(node: HierarchyNode) {
    return (
      <div className="tree-branch" key={node.id}>
        {node.slotId ? (
          renderPlacementSlot(node.slotId, "分類名")
        ) : (
          <div className="fixed-node">
            <b>{node.label}</b>
            {node.note && <small>{node.note}</small>}
          </div>
        )}
        {node.children && node.children.length > 0 && (
          <div className="tree-children">
            {node.children.map((child) => renderTree(child))}
          </div>
        )}
      </div>
    );
  }

  function renderWordBank() {
    const placed = new Set(
      Object.values(answer as Record<string, string>),
    );
    const available = (q.cards ?? []).filter((card) => !placed.has(card.id));
    return (
      <div className="word-bank" aria-label="配置する単語カード">
        <div className="bank-head">
          <b>単語カード</b>
          <span>クリックして枠を選ぶ／ドラッグして置く</span>
        </div>
        <div className="bank-cards">
          {available.map((card) => (
            <button
              type="button"
              key={card.id}
              draggable
              className={`word-card card-${card.kind} ${heldCard === card.id ? "selected" : ""}`}
              aria-pressed={heldCard === card.id}
              onClick={() => setHeldCard((current) => current === card.id ? null : card.id)}
              onDragStart={(event) => {
                event.dataTransfer.setData("text/plain", card.id);
                setDraggedCard(card.id);
                setHeldCard(card.id);
              }}
              onDragEnd={() => setDraggedCard(null)}
            >
              <small>
                {card.kind === "group"
                  ? "分類"
                  : card.kind === "era"
                    ? "時代"
                    : card.kind === "earth"
                      ? "大陸"
                      : card.kind === "feature"
                        ? "特徴"
                        : "生物"}
              </small>
              <b>{card.label}</b>
            </button>
          ))}
          {available.length === 0 && (
            <p className="bank-empty">すべてのカードを配置しました。枠を押すと戻せます。</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="app" data-theme={theme} suppressHydrationWarning>
      <div className="grain" aria-hidden="true" />
      <aside className="left-rail">
        <div className="compass" aria-hidden="true">✦</div>
        <span>基礎</span>
        <div className="rail-tools">
          <button onClick={() => setHints((p) => ({ ...p, [q.id]: true }))}>? ヒント</button>
          <button onClick={reset}>↺ 最初から</button>
        </div>
      </aside>

      <header>
        <div className="museum-symbol" aria-hidden="true">
          <b>◉</b><i /><i /><i />
        </div>
        <div className="titles">
          <p>福井県立恐竜博物館で得た基礎を復習</p>
          <h1>恐竜博物館 基礎クイズ</h1>
        </div>
        <div className="theme-control" aria-label="デザイン切り替え">
          <span>表示</span>
          <div>
            <button
              className={theme === "field" ? "active" : ""}
              aria-pressed={theme === "field"}
              onClick={() => setTheme("field")}
            >フィールドノート</button>
            <button
              className={theme === "exhibit" ? "active" : ""}
              aria-pressed={theme === "exhibit"}
              onClick={() => setTheme("exhibit")}
            >展示カード</button>
          </div>
        </div>
        <div className="head-progress">
          <strong>{q.id}<small> / {questions.length}</small></strong>
          <i><span style={{ width: `${(q.id / questions.length) * 100}%` }} /></i>
        </div>
        <div className="head-meta">
          <span><small>標本番号</small>FPDM-B-{String(q.id).padStart(3, "0")}</span>
          <span><small>学習領域</small>{q.topic}</span>
        </div>
      </header>

      <nav className="mode-nav" aria-label="問題形式">
        {(Object.keys(modes) as Mode[]).map((mode) => {
          const data = modes[mode];
          const subset = questions.filter((item) => item.mode === mode);
          const done = subset.filter((item) => results[item.id]).length;
          return (
            <button
              key={mode}
              className={q.mode === mode ? "active" : ""}
              aria-current={q.mode === mode ? "step" : undefined}
              onClick={() => chooseMode(mode)}
            >
              <i aria-hidden="true">{data.icon}</i>
              <span><b>{data.label}</b><small>{data.sub}</small></span>
              <em>{done}/{subset.length}</em>
            </button>
          );
        })}
      </nav>

      <main>
        <section className={`question-card ${status ?? ""}`}>
          <div className="card-head">
            <b>Q.{String(q.id).padStart(2, "0")}</b>
            <span>{q.topic}</span>
            <i aria-hidden="true">FPDM</i>
          </div>
          <div className="question-lead">
            <p>{q.lead}</p>
            <span>{modes[q.mode].label} {modePos}/{modeQuestions.length}</span>
          </div>

          <div className="interaction">
            {q.kind === "fill" && (
              <div className="fill">
                <h2>{q.before}<span>＿＿＿＿</span>{q.after}</h2>
                <label>
                  <span className="sr-only">空欄に入る答え</span>
                  <input
                    value={answer as string}
                    placeholder="答えを入力"
                    autoComplete="off"
                    onChange={(e) => setAnswer(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && answered && check()}
                  />
                </label>
              </div>
            )}

            {q.kind === "hierarchy" && q.tree && (
              <div className="hierarchy">
                <div className="activity-head">
                  <h2>枝分かれをたどり、空欄へ分類名を置きます。</h2>
                  <span>外側の系統 → 内側の系統</span>
                </div>
                <div className="tree-scroll">
                  <div className="cluster-tree">
                    {renderTree(q.tree)}
                  </div>
                </div>
                {renderWordBank()}
              </div>
            )}

            {q.kind === "anatomy" && (
              <div className="anatomy-activity">
                <div className="activity-head">
                  <h2>恐竜も爬虫類。骨格の特徴を比べて見分けます。</h2>
                  <span>正面図と側面図</span>
                </div>
                <section className="anatomy-block">
                  <header className="anatomy-block-head">
                    <b>1　脚の付き方と姿勢</b>
                    <span>横へ張り出す → 胴体の真下</span>
                  </header>
                  <div className="posture-options">
                    <article className="anatomy-panel">
                      <header>
                        <span>トカゲ・カメなど</span>
                        <b>はい歩き姿勢</b>
                      </header>
                      <PostureDiagram
                        variant="sprawling"
                        label="脚が胴体の横へ張り出す、はい歩き姿勢の模式図"
                      />
                      {renderPlacementSlot("posture-sprawling", "脚の特徴")}
                    </article>

                    <article className="anatomy-panel">
                      <header>
                        <span>ワニなど</span>
                        <b>半直立姿勢</b>
                      </header>
                      <PostureDiagram
                        variant="semi"
                        label="脚を曲げてやや下へ向ける、半直立姿勢の模式図"
                      />
                      {renderPlacementSlot("posture-semi", "脚の特徴")}
                    </article>

                    <article className="anatomy-panel dinosaur-panel">
                      <header>
                        <span>恐竜・哺乳類など</span>
                        <b>直立姿勢</b>
                      </header>
                      <PostureDiagram
                        variant="erect"
                        label="脚が胴体の真下へ伸びる、直立姿勢の模式図"
                      />
                      {renderPlacementSlot("posture-erect", "脚の特徴")}
                    </article>
                  </div>
                </section>

                <section className="anatomy-block">
                  <header className="anatomy-block-head">
                    <b>2　骨盤と寛骨臼</b>
                    <span>大腿骨頭がはまる部分を比較</span>
                  </header>
                  <div className="pelvis-options">
                    <article className="anatomy-panel nondino-panel">
                    <header>
                        <span>恐竜ではない爬虫類の例</span>
                        <b>ムカシトカゲの骨盤</b>
                    </header>
                      <figure>
                        <PelvisDiagram
                          variant="closed"
                          label="大腿骨頭がはまる部分がへこみで、貫通していないムカシトカゲの骨盤模式図"
                        />
                        <figcaption>大腿骨頭がはまる部分は「へこみ」</figcaption>
                      </figure>
                      <div className="anatomy-slots">
                      {renderPlacementSlot("hip-nondino", "骨盤の特徴")}
                    </div>
                  </article>

                  <article className="anatomy-panel dinosaur-panel">
                    <header>
                        <span>恐竜に共通する特徴</span>
                        <b>恐竜の骨盤</b>
                    </header>
                      <figure>
                        <PelvisDiagram
                          variant="open"
                          label="寛骨臼が貫通した恐竜の骨盤の模式図"
                        />
                        <figcaption>寛骨臼が貫通して「穴」になる</figcaption>
                      </figure>
                    <div className="anatomy-slots">
                      {renderPlacementSlot("hip-dino", "骨盤の特徴")}
                    </div>
                  </article>
                </div>
                </section>
                <p className="anatomy-caution">
                  ※添付資料の図を学習用に描き直した模式図です。哺乳類も直立姿勢をとるため、姿勢だけで恐竜とは判断できません。
                </p>
                {renderWordBank()}
              </div>
            )}

            {q.kind === "multi" && (
              <div className="multi">
                <h2>恐竜だと思う名前を複数選択</h2>
                <div>
                  {(q.options ?? []).map((option) => {
                    const selected = (answer as string[]).includes(option.id);
                    return (
                      <button
                        key={option.id}
                        className={selected ? "selected" : ""}
                        aria-pressed={selected}
                        onClick={() => toggleMulti(option.id)}
                      >
                        <i>{selected ? "✓" : ""}</i>
                        <b>{option.label}</b><small>{option.note}</small>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {q.kind === "choice" && (
              <fieldset className="choices">
                <legend>分類の根拠として適切な説明はどれですか？</legend>
                {(q.options ?? []).map((option, n) => (
                  <label key={option.id} className={answer === option.id ? "selected" : ""}>
                    <input
                      type="radio"
                      name={`q-${q.id}`}
                      checked={answer === option.id}
                      onChange={() => setAnswer(option.id)}
                    />
                    <b>{String.fromCharCode(65 + n)}</b><span>{option.label}</span>
                  </label>
                ))}
              </fieldset>
            )}

            {q.kind === "timeline-map" && (
              <div className="timeline-activity">
                <div className="activity-head">
                  <h2>時間軸と大陸図へ、カードを対応させます。</h2>
                  <span>古い時代 → 新しい時代</span>
                </div>
                <div className="timeline-scroll">
                  <div className="timeline-board">
                    <div className="time-arrow" aria-hidden="true">
                      <span>PAST</span><i /><b>NOW</b>
                    </div>
                    {(q.timeline ?? []).map((stop, stopIndex) => (
                      <article className="time-stop" key={stop.id}>
                        <div className="time-marker" aria-hidden="true">{stopIndex + 1}</div>
                        <small className="time-range">{stop.range}</small>
                        <ContinentDiagram
                          variant={stop.image}
                          label={stop.imageLabel}
                        />
                        {renderPlacementSlot(stop.eraSlot, "時代名")}
                        {renderPlacementSlot(stop.geoSlot, "大陸")}
                        {renderPlacementSlot(stop.lifeSlot, "生物・環境")}
                      </article>
                    ))}
                  </div>
                </div>
                <p className="timeline-source-note">
                  添付資料の古地理図から、三畳紀・ジュラ紀・白亜紀の代表的な3時点を模式化しています。
                </p>
                {renderWordBank()}
              </div>
            )}
          </div>

          <div className="hint">
            <button
              aria-expanded={Boolean(hints[q.id])}
              onClick={() => setHints((p) => ({ ...p, [q.id]: !p[q.id] }))}
            >{hints[q.id] ? "ヒントを閉じる" : "ヒントを見る"}</button>
            {hints[q.id] && <p>{q.hint}</p>}
          </div>

          {status && (
            <div className={`feedback ${status}`} role="status" aria-live="polite">
              <b>{status === "correct" ? "正解です。知識のつながりも確認しましょう。" : "もう一度考えてみましょう。"}</b>
              <p>{q.explanation}</p>
            </div>
          )}

          <div className="actions">
            <button className="secondary" disabled={index === 0} onClick={() => go(index - 1)}>前の問題</button>
            <button
              className="primary"
              disabled={!answered}
              onClick={status === "correct" && index < questions.length - 1 ? () => go(index + 1) : check}
            >{status === "correct" && index < questions.length - 1 ? "次の問題へ" : "答えを確認"}</button>
            <button className="secondary" disabled={index === questions.length - 1} onClick={() => go(index + 1)}>次の問題</button>
          </div>
        </section>

        <aside className="context">
          <div className="note-title">フィールドノート</div>
          <div className="exhibit-title"><small>現在のモード</small><b>{modes[q.mode].label}</b></div>
          <div className="visual">
            <img className="leaf" src={`${BASE}assets/fossil-leaf.png`} alt="" />
            <img className="skeleton" src={`${BASE}assets/theropod-skeleton.png`} alt="" />
          </div>
          <div className="note-data">
            <dl>
              <div><dt>現在地</dt><dd>{modes[q.mode].label} {modePos}/{modeQuestions.length}</dd></div>
              <div><dt>完了</dt><dd>{completed}/{questions.length}問</dd></div>
              <div><dt>正解</dt><dd>{score}問</dd></div>
            </dl>
            <p>{modes[q.mode].sub}</p>
            <b>FPDM · FIELD NOTE</b>
          </div>
          <div className="exhibit-progress">
            <p><span>進行状況</span><b>{completed} / {questions.length}</b></p>
            <i role="progressbar" aria-label="クイズの完了率" aria-valuenow={completed} aria-valuemin={0} aria-valuemax={questions.length}>
              <span style={{ width: `${progress}%` }} />
            </i>
            <small>正解 {score}問</small>
          </div>
          <div className="strata" aria-hidden="true"><i /><i /><i /></div>
        </aside>
      </main>

      <footer>
        <p>学習メモをもとにした試作問題です。分類は外見ではなく、共通祖先と分岐関係を軸に考えます。</p>
        <button onClick={reset}>回答をリセット</button>
      </footer>
    </div>
  );
}
