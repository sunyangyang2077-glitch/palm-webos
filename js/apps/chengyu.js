const CHENGYU_CATS = ["励志", "故事", "学习", "自然", "处世"];

const CHENGYU = [
  { word: "卧薪尝胆", py: "wò xīn cháng dǎn", cat: "励志", from: "《史记·越王句践世家》", mean: "刻苦自励，立志报仇或实现目标。", eg: "他卧薪尝胆三年，终于把功课补了上来。" },
  { word: "愚公移山", py: "yú gōng yí shān", cat: "励志", from: "《列子·汤问》", mean: "做事有恒心，不怕困难，坚持到底。", eg: "治理这条河要愚公移山的劲头，不能急于求成。" },
  { word: "精卫填海", py: "jīng wèi tián hǎi", cat: "励志", from: "《山海经·北山经》", mean: "意志坚定，不畏艰难，努力不懈。", eg: "她以精卫填海的决心学外语，天天不间断。" },
  { word: "破釜沉舟", py: "pò fǔ chén zhōu", cat: "励志", from: "《史记·项羽本纪》", mean: "下定决心，不留退路，一拼到底。", eg: "期末前他破釜沉舟，把游戏都卸了。" },
  { word: "闻鸡起舞", py: "wén jī qǐ wǔ", cat: "励志", from: "《晋书·祖逖传》", mean: "抓紧时间，勤奋自强。", eg: "备考那几个月，他几乎闻鸡起舞。" },
  { word: "凿壁偷光", py: "záo bì tōu guāng", cat: "励志", from: "《西京杂记》", mean: "家境虽苦，仍想方设法求学。", eg: "古人凿壁偷光，今天更不该轻易放弃读书。" },
  { word: "悬梁刺股", py: "xuán liáng cì gǔ", cat: "励志", from: "《战国策》《汉书》相关记载", mean: "刻苦攻读，毫不松懈。", eg: "不必真去悬梁刺股，但专注和坚持不能少。" },
  { word: "囊萤映雪", py: "náng yíng yìng xuě", cat: "励志", from: "《晋书》相关记载", mean: "在艰苦条件下仍坚持学习。", eg: "条件差一点也没关系，囊萤映雪靠的是心气。" },
  { word: "水滴石穿", py: "shuǐ dī shí chuān", cat: "励志", from: "常见熟语，源出积小成大之意", mean: "力量虽小，只要坚持就能成功。", eg: "每天背十个词，水滴石穿，一年就很可观。" },
  { word: "铁杵成针", py: "tiě chǔ chéng zhēn", cat: "励志", from: "李白少时见老妪磨杵的传说", mean: "只要肯下功夫，难事也能做成。", eg: "练字要铁杵成针，急不得。" },
  { word: "守株待兔", py: "shǒu zhū dài tù", cat: "故事", from: "《韩非子·五蠹》", mean: "不主动努力，只想侥幸得到。", eg: "等通知不等于守株待兔，该准备的还是要准备。" },
  { word: "刻舟求剑", py: "kè zhōu qiú jiàn", cat: "故事", from: "《吕氏春秋·察今》", mean: "办事拘泥，不知跟着情况变化。", eg: "还用去年的方法，未免刻舟求剑。" },
  { word: "掩耳盗铃", py: "yǎn ěr dào líng", cat: "故事", from: "《吕氏春秋·自知》", mean: "自己骗自己，以为别人不知道。", eg: "把错误藏起来，不过是掩耳盗铃。" },
  { word: "画蛇添足", py: "huà shé tiān zú", cat: "故事", from: "《战国策·齐策》", mean: "多此一举，反而把事情弄糟。", eg: "报告已经清楚，再加那段就画蛇添足了。" },
  { word: "亡羊补牢", py: "wáng yáng bǔ láo", cat: "故事", from: "《战国策·楚策》", mean: "出了问题及时补救，还来得及。", eg: "这次考砸了，亡羊补牢，下回还能追上。" },
  { word: "叶公好龙", py: "yè gōng hào lóng", cat: "故事", from: "《新序·杂事》", mean: "口头喜欢，真遇上了却害怕。", eg: "他说爱挑战，一上场又叶公好龙。" },
  { word: "滥竽充数", py: "làn yú chōng shù", cat: "故事", from: "《韩非子·内储说上》", mean: "没有真本事，混在里面凑数。", eg: "小组作业不能滥竽充数，每人得有贡献。" },
  { word: "买椟还珠", py: "mǎi dú huán zhū", cat: "故事", from: "《韩非子·外储说左上》", mean: "取舍不当，抓住次要的丢掉主要的。", eg: "只看封面不看内容，有点买椟还珠。" },
  { word: "塞翁失马", py: "sài wēng shī mǎ", cat: "故事", from: "《淮南子·人间训》", mean: "坏事未必真坏，后来可能变成好事。", eg: "没选上班长也别急，塞翁失马，焉知非福。" },
  { word: "狐假虎威", py: "hú jiǎ hǔ wēi", cat: "故事", from: "《战国策·楚策》", mean: "借别人的威势吓唬人。", eg: "他不过是狐假虎威，你不必怕。" },
  { word: "井底之蛙", py: "jǐng dǐ zhī wā", cat: "故事", from: "《庄子·秋水》", mean: "见识狭小，却自以为见得多。", eg: "多走走外面，才不会做井底之蛙。" },
  { word: "对牛弹琴", py: "duì niú tán qín", cat: "故事", from: "《庄子》及相关记载", mean: "对不懂的人讲深奥的道理，白费力气。", eg: "跟完全外行谈细节，有点对牛弹琴。" },
  { word: "自相矛盾", py: "zì xiāng máo dùn", cat: "故事", from: "《韩非子·难一》", mean: "自己的说法或做法互相冲突。", eg: "前面说忙，后面又约人，自相矛盾。" },
  { word: "朝三暮四", py: "zhāo sān mù sì", cat: "故事", from: "《庄子·齐物论》", mean: "反复无常，主意说变就变。", eg: "选专业别朝三暮四，先把方向定下来。" },
  { word: "杞人忧天", py: "qǐ rén yōu tiān", cat: "故事", from: "《列子·天瑞》", mean: "为不必担心的事过分发愁。", eg: "作业还早，现在杞人忧天没用。" },
  { word: "杯弓蛇影", py: "bēi gōng shé yǐng", cat: "故事", from: "《晋书·乐广传》", mean: "疑神疑鬼，把虚幻的当真实。", eg: "那只是倒影，你别杯弓蛇影。" },
  { word: "盲人摸象", py: "máng rén mō xiàng", cat: "故事", from: "佛经故事", mean: "只看到局部，就下整体结论。", eg: "只看一条评论就下判断，是盲人摸象。" },
  { word: "南辕北辙", py: "nán yuán běi zhé", cat: "故事", from: "《战国策·魏策》", mean: "行动和目标正好相反。", eg: "想休息却熬夜刷手机，南辕北辙。" },
  { word: "举一反三", py: "jǔ yī fǎn sān", cat: "学习", from: "《论语·述而》", mean: "从一件事类推，学会灵活运用。", eg: "例题要举一反三，别只会这一道。" },
  { word: "温故知新", py: "wēn gù zhī xīn", cat: "学习", from: "《论语·为政》", mean: "复习旧知识，从中获得新理解。", eg: "考前温故知新，比只刷新题更稳。" },
  { word: "循序渐进", py: "xún xù jiàn jìn", cat: "学习", from: "《论语》学有次第之意", mean: "按照步骤，一步一步向前。", eg: "学琴得循序渐进，不能三天跳一级。" },
  { word: "融会贯通", py: "róng huì guàn tōng", cat: "学习", from: "朱熹等论学用语", mean: "把各方面知识理解透，连成一片。", eg: "把笔记串起来，才能融会贯通。" },
  { word: "开卷有益", py: "kāi juàn yǒu yì", cat: "学习", from: "宋太宗等相关典故", mean: "只要读书，就会有收获。", eg: "闲书也开卷有益，不必只盯着教材。" },
  { word: "不耻下问", py: "bù chǐ xià wèn", cat: "学习", from: "《论语·公冶长》", mean: "向不如自己的人请教也不觉得丢人。", eg: "有不懂就问，不耻下问才进步快。" },
  { word: "学而不厌", py: "xué ér bù yàn", cat: "学习", from: "《论语·述而》", mean: "学习起来不感到满足、不厌烦。", eg: "他学而不厌，放假也在看书。" },
  { word: "一丝不苟", py: "yī sī bù gǒu", cat: "学习", from: "常见形容认真的熟语", mean: "做事认真仔细，一点也不马虎。", eg: "实验记录要一丝不苟，才能复现。" },
  { word: "熟能生巧", py: "shú néng shēng qiǎo", cat: "学习", from: "常见熟语", mean: "练得多了，自然会变得巧妙。", eg: "口算靠熟能生巧，每天练一点。" },
  { word: "抛砖引玉", py: "pāo zhuān yǐn yù", cat: "学习", from: "禅宗及诗文唱和用语", mean: "先说出粗浅的想法，引出更好的见解。", eg: "我先抛砖引玉，大家再补充。" },
  { word: "春暖花开", py: "chūn nuǎn huā kāi", cat: "自然", from: "常用写景语", mean: "春天气候暖和，花都开了。也比喻时机正好。", eg: "春暖花开，正好去走一走。" },
  { word: "风和日丽", py: "fēng hé rì lì", cat: "自然", from: "常用写景语", mean: "风很温和，阳光很好。", eg: "风和日丽的下午，适合在院子里看书。" },
  { word: "山清水秀", py: "shān qīng shuǐ xiù", cat: "自然", from: "常用写景语", mean: "山水明净秀丽。", eg: "家乡山清水秀，一到春天更好看。" },
  { word: "鸟语花香", py: "niǎo yǔ huā xiāng", cat: "自然", from: "常用写景语", mean: "鸟儿叫，花儿香，形容春天的美好。", eg: "园子里鸟语花香，人也会跟着轻松。" },
  { word: "五光十色", py: "wǔ guāng shí sè", cat: "自然", from: "江淹《丽色赋》等", mean: "色彩繁多，非常好看。", eg: "夜市灯火五光十色。" },
  { word: "万紫千红", py: "wàn zǐ qiān hóng", cat: "自然", from: "朱熹《春日》", mean: "百花齐放，颜色丰富。也比喻事物丰富多彩。", eg: "花坛里万紫千红，拍照都来不及。" },
  { word: "天寒地冻", py: "tiān hán dì dòng", cat: "自然", from: "常用写景语", mean: "天气极冷，大地都冻住了。", eg: "天寒地冻，出门要多穿一件。" },
  { word: "雪中送炭", py: "xuě zhōng sòng tàn", cat: "处世", from: "常用熟语", mean: "在别人最困难的时候给予帮助。", eg: "他借笔记给我，真是雪中送炭。" },
  { word: "锦上添花", py: "jǐn shàng tiān huā", cat: "处世", from: "常用熟语", mean: "本来已经很好，再添上更好的。", eg: "已经够热闹了，再加灯就是锦上添花。" },
  { word: "礼尚往来", py: "lǐ shàng wǎng lái", cat: "处世", from: "《礼记·曲礼上》", mean: "礼节讲究有来有往。", eg: "人家请过你，礼尚往来，也该回请一次。" },
  { word: "言而有信", py: "yán ér yǒu xìn", cat: "处世", from: "《论语·学而》", mean: "说话算数，守信用。", eg: "约好了就言而有信，不要迟到。" },
  { word: "表里如一", py: "biǎo lǐ rú yī", cat: "处世", from: "常用熟语", mean: "心里想的和表面上做的一致。", eg: "待人表里如一，大家才愿意信你。" },
  { word: "设身处地", py: "shè shēn chǔ dì", cat: "处世", from: "常用熟语", mean: "站在别人的位置上体会对方。", eg: "先设身处地想一想，再开口批评。" },
  { word: "己所不欲，勿施于人", py: "jǐ suǒ bù yù, wù shī yú rén", cat: "处世", from: "《论语·卫灵公》", mean: "自己不愿意的，也不要强加给别人。", eg: "己所不欲，勿施于人，别把烦心事甩给同学。" },
  { word: "三心二意", py: "sān xīn èr yì", cat: "处世", from: "常用熟语", mean: "犹豫不决，心思不专一。", eg: "做题时三心二意，效率会很低。" },
  { word: "半途而废", py: "bàn tú ér fèi", cat: "处世", from: "《礼记·中庸》", mean: "做事情做到一半就放弃。", eg: "计划订了就要做完，不要半途而废。" },
  { word: "好高骛远", py: "hào gāo wù yuǎn", cat: "处世", from: "常用熟语", mean: "不切实际地追求过高过远的目标。", eg: "基础还没打牢就好高骛远，容易摔跤。" },
  { word: "纸上谈兵", py: "zhǐ shàng tán bīng", cat: "处世", from: "《史记·廉颇蔺相如列传》", mean: "只会空谈理论，不能解决实际问题。", eg: "方法再多，不练也是纸上谈兵。" },
  { word: "口是心非", py: "kǒu shì xīn fēi", cat: "处世", from: "常用熟语", mean: "嘴里说的和心里想的不一样。", eg: "当面说好，转头又反对，口是心非。" },
  { word: "脚踏实地", py: "jiǎo tà shí dì", cat: "励志", from: "常用熟语", mean: "做事切实，不浮夸。", eg: "先把这章吃透，脚踏实地比赶进度重要。" },
  { word: "持之以恒", py: "chí zhī yǐ héng", cat: "励志", from: "常用熟语", mean: "长久坚持，不间断。", eg: "运动贵在持之以恒，不必一次跑很远。" },
  { word: "集思广益", py: "jí sī guǎng yì", cat: "学习", from: "诸葛亮《教与军师长史参军掾属》", mean: "汇合大家的想法，得到更好的办法。", eg: "小组讨论就是为了集思广益。" },
  { word: "实事求是", py: "shí shì qiú shì", cat: "学习", from: "《汉书·河间献王传》", mean: "从实际情况出发，探求事物真相。", eg: "写观察记录要实事求是，不要编造。" },
  { word: "一箭双雕", py: "yī jiàn shuāng diāo", cat: "处世", from: "《北史》等相关记载", mean: "做一件事，同时得到两方面的好处。", eg: "散步顺便背单词，算是一箭双雕。" },
  { word: "画龙点睛", py: "huà lóng diǎn jīng", cat: "学习", from: "张僧繇画龙的传说", mean: "在关键处加上最重要的一笔，使整体立刻生动。", eg: "结尾那句议论，给整篇文章画龙点睛。" },
  { word: "胸有成竹", py: "xiōng yǒu chéng zhú", cat: "学习", from: "苏轼记文与可画竹", mean: "动手之前心里已经有完整的把握。", eg: "提纲写好了，下笔才胸有成竹。" },
  { word: "程门立雪", py: "chéng mén lì xuě", cat: "学习", from: "杨时、游酢候程颐的故事", mean: "恭敬地向老师求教，尊师重道。", eg: "古人程门立雪，今天问老师也要有礼貌。" }
];

const CY_HOSTS = [
  "https://cdn.jsdelivr.net/npm/zidian@0.0.3",
  "https://fastly.jsdelivr.net/npm/zidian@0.0.3"
];
const CY_NET = { host: CY_HOSTS[0], rows: 150, keys: null, pages: {}, pending: null };

PalmApps.chengyu = function mountChengyu(root) {
  let q = "";
  let filter = "all";
  let open = null;
  let hint = "";
  let searching = false;
  let remote = [];
  let store = load(STORE.chengyu, { favs: [], extra: {} });
  if (Array.isArray(store)) store = { favs: store, extra: {} };
  let saved = Array.isArray(store.favs) ? store.favs : [];
  let extra = store.extra && typeof store.extra === "object" ? store.extra : {};

  const fold = (s) => String(s || "")
    .toLowerCase()
    .replace(/\s+/g, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const han = (s) => (String(s || "").match(/\p{Script=Han}/gu) || []).join("");
  const unhtml = (s) => String(s || "")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

  const persist = () => save(STORE.chengyu, { favs: saved, extra });
  const isSaved = (word) => saved.includes(word);
  const remember = (item) => {
    if (!item || !item.word) return;
    extra[item.word] = item;
    persist();
  };
  const daily = () => {
    const day = Math.floor(Date.now() / 86400000);
    return CHENGYU[Math.abs(day) % CHENGYU.length];
  };
  const itemOf = (word) =>
    CHENGYU.find((c) => c.word === word)
    || extra[word]
    || remote.find((c) => c.word === word)
    || null;

  const uniqByWord = (arr) => arr.filter((c, i, a) => a.findIndex((x) => x.word === c.word) === i);
  const matches = (c, needle) => {
    if (!needle) return true;
    return fold(c.word).includes(needle)
      || fold(c.py).includes(needle)
      || fold(c.mean).includes(needle)
      || fold(c.from).includes(needle);
  };
  const localMatched = () => {
    const needle = fold(q);
    const extras = Object.values(extra).filter((c) => c && c.word);
    const pool = filter === "fav"
      ? uniqByWord([...CHENGYU, ...extras])
      : CHENGYU;
    return pool.filter((c) => {
      if (filter === "fav" && !isSaved(c.word)) return false;
      if (filter !== "all" && filter !== "fav" && c.cat !== filter) return false;
      return matches(c, needle);
    });
  };

  const navList = () => {
    const local = localMatched();
    const seen = new Set(local.map((c) => c.word));
    const net = filter === "all" || filter === "网络"
      ? remote.filter((c) => !seen.has(c.word) && (!q || fold(c.word).includes(fold(q)) || fold(c.mean).includes(fold(q))))
      : [];
    return local.concat(net);
  };

  const sealHtml = (word, cls = "cy-seal") => {
    const chars = han(word);
    if (chars.length !== 4) return "";
    return `<div class="${cls}" aria-hidden="true">${[...chars].map((ch) => `<i>${esc(ch)}</i>`).join("")}</div>`;
  };

  const rowHtml = (c) => `<button type="button" class="cy-row${c.remote ? " net" : ""}" data-open="${esc(c.word)}">
    <span class="cy-row-top">
      <span class="cy-row-word">${esc(c.word)}</span>
      ${c.remote ? `<span class="cy-badge">网络</span>` : ""}
    </span>
    <span class="muted">${esc(c.py)}</span>
    <span class="cy-row-mean">${esc(c.mean)}</span>
  </button>`;

  const jsonp = (url) => new Promise((resolve, reject) => {
    const name = `palmCy${uid()}${Date.now().toString(36)}`.replace(/\W/g, "");
    let done = false;
    const finish = (fn, val) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try { delete window[name]; } catch { window[name] = undefined; }
      script.remove();
      fn(val);
    };
    const timer = setTimeout(() => finish(reject, new Error("timeout")), 8000);
    window[name] = (data) => finish(resolve, data);
    const script = document.createElement("script");
    script.src = `${url}${url.includes("?") ? "&" : "?"}callback=${name}`;
    script.onerror = () => finish(reject, new Error("net"));
    document.head.appendChild(script);
  });

  const fetchJson = async (path) => {
    const hosts = CY_NET.keys ? [CY_NET.host] : CY_HOSTS;
    let lastErr;
    for (const host of hosts) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 9000);
        const res = await fetch(`${host}${path}`, { signal: ctrl.signal });
        clearTimeout(timer);
        if (!res.ok) throw new Error("http");
        const data = await res.json();
        CY_NET.host = host;
        return data;
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error("net");
  };

  const loadKeys = () => {
    if (CY_NET.keys) return Promise.resolve(CY_NET.keys);
    if (CY_NET.pending) return CY_NET.pending;
    CY_NET.pending = fetchJson("/dist/idiom/00.json")
      .then((keys) => {
        CY_NET.keys = Array.isArray(keys) ? keys : [];
        return CY_NET.keys;
      })
      .finally(() => { CY_NET.pending = null; });
    return CY_NET.pending;
  };

  const loadPage = async (pi) => {
    if (CY_NET.pages[pi]) return CY_NET.pages[pi];
    const page = await fetchJson(`/dist/idiom/${pi}.json`);
    CY_NET.pages[pi] = page;
    return page;
  };

  const fromLexicon = (raw) => {
    if (!raw || !raw.word) return null;
    return {
      word: raw.word,
      py: raw.pinyin || "",
      mean: unhtml(raw.explanation || "").slice(0, 280) || "暂无释义",
      from: unhtml(raw.derivation || ""),
      eg: unhtml(String(raw.example || "").replace(/★/g, " —— ")),
      cat: "网络",
      remote: true
    };
  };

  const fromBaike = (data, query) => {
    if (!data || !data.title) return null;
    const title = unhtml(data.title);
    if (han(title) !== han(query)) return null;
    const desc = unhtml(data.desc);
    const abs = unhtml(data.abstract);
    let py = "";
    let from = "";
    (data.card || []).forEach((c) => {
      const name = unhtml(c.name);
      const val = Array.isArray(c.value) ? c.value.map(unhtml).join("、") : unhtml(c.value);
      if (/拼音/.test(name) && !py) py = val;
      if (/出处|来源/.test(name) && !from) from = val;
    });
    return {
      word: title,
      py,
      mean: abs.slice(0, 220) || desc || "暂无释义",
      from,
      eg: "",
      cat: "网络",
      remote: true
    };
  };

  const pickWords = (keys, key) => {
    if (keys.includes(key)) return [key];
    const starts = [];
    const mid = [];
    for (let i = 0; i < keys.length && starts.length < 8; i++) {
      const w = keys[i];
      if (w.startsWith(key)) starts.push(w);
    }
    if (starts.length < 8) {
      for (let i = 0; i < keys.length && starts.length + mid.length < 8; i++) {
        const w = keys[i];
        if (!w.startsWith(key) && w.includes(key)) mid.push(w);
      }
    }
    return starts.concat(mid).slice(0, 8);
  };

  const itemsFromWords = async (keys, words) => {
    const jobs = words.map((word) => {
      const cached = extra[word];
      if (cached) return Promise.resolve(cached);
      const ki = keys.indexOf(word);
      if (ki < 0) return Promise.resolve(null);
      const pi = Math.ceil((ki + 1) / CY_NET.rows) - 1;
      const ii = ki - pi * CY_NET.rows;
      return loadPage(pi).then((page) => fromLexicon(page && page[ii]));
    });
    const rows = await Promise.all(jobs);
    return rows.filter(Boolean);
  };

  const lookupBaike = async (key) => {
    const url = `https://baike.baidu.com/api/openapi/BaikeLemmaCardApi?scope=103&format=json&appid=379020&bk_key=${encodeURIComponent(key)}&bk_length=600`;
    const data = await jsonp(url);
    return fromBaike(data, key);
  };

  const lookupOnline = async (query) => {
    const key = han(query) || String(query || "").trim();
    if (!key || key.length > 12) return [];
    if (extra[key]) return [extra[key]];
    if (CHENGYU.some((c) => c.word === key)) return [];
    const keys = await loadKeys();
    const words = pickWords(keys, key);
    if (words.length) {
      const items = await itemsFromWords(keys, words);
      items.forEach(remember);
      return items;
    }
    if (key.length < 2) return [];
    const fallback = await lookupBaike(key);
    if (fallback) remember(fallback);
    return fallback ? [fallback] : [];
  };

  const setHint = (text) => {
    hint = text || "";
    const el = root.querySelector("#cyHint");
    if (!el) return;
    el.hidden = !hint;
    el.textContent = hint;
  };

  const bindOpen = (box) => {
    box.querySelectorAll("[data-open]").forEach((btn) => {
      btn.onclick = () => { open = btn.dataset.open; paint(); };
    });
  };

  const paintList = () => {
    const box = root.querySelector("#cyList");
    if (!box) return;
    const list = localMatched();
    const today = daily();
    const showDaily = filter === "all" && !q.trim();
    const rows = list.filter((c) => !showDaily || c.word !== today.word);
    const seen = new Set(list.map((c) => c.word));
    const extraHits = filter === "all" && q.trim()
      ? Object.values(extra).filter((c) => c && c.word && !seen.has(c.word) && matches(c, fold(q)))
      : [];
    const net = filter === "all"
      ? uniqByWord([...remote.filter((c) => !seen.has(c.word)), ...extraHits])
      : [];
    const empty = !showDaily && !rows.length && !net.length;
    box.innerHTML =
      (showDaily ? `<button type="button" class="cy-daily" data-open="${esc(today.word)}">
        <span class="cy-kicker">今日成语</span>
        ${sealHtml(today.word, "cy-seal daily")}
        <span class="cy-daily-word">${esc(today.word)}</span>
        <span class="muted">${esc(today.py)}</span>
        <span class="cy-daily-mean">${esc(today.mean)}</span>
      </button>` : "")
      + (q.trim() && (rows.length || net.length) ? `<div class="cy-sec">本地 ${rows.length}${net.length ? ` · 网络 ${net.length}` : ""}</div>` : "")
      + rows.map(rowHtml).join("")
      + (net.length ? `<div class="cy-sec">网络结果</div>${net.map(rowHtml).join("")}` : "")
      + (empty ? `<div class="cy-empty">
        <b>${filter === "fav" ? "还没有收藏" : searching ? "正在联网查询" : "没有找到"}</b>
        <span class="muted">${filter === "fav" ? "点开喜欢的成语，按收藏就能回来看" : searching ? "正在检索三万条成语词库…" : "换个写法，或点搜索走网络词库"}</span>
      </div>` : "");
    bindOpen(box);
    root.querySelectorAll("[data-f]").forEach((btn) => {
      btn.classList.toggle("on", btn.dataset.f === filter);
    });
    const go = root.querySelector("#cyGo");
    if (go) {
      go.disabled = searching;
      go.textContent = searching ? "查询中" : "搜索";
    }
  };

  const paintDetail = (cur) => {
    const list = navList();
    const idx = Math.max(0, list.findIndex((c) => c.word === cur.word));
    const prev = list[idx - 1];
    const next = list[idx + 1];
    root.innerHTML = `<div class="chengyu">
      <div class="cy-bar">
        <button type="button" class="ghost" id="cyBack">返回</button>
        <span class="grow"></span>
        <button type="button" class="ghost${isSaved(cur.word) ? " on" : ""}" id="cyFav">${isSaved(cur.word) ? "已收藏" : "收藏"}</button>
      </div>
      <div class="cy-detail">
        <div class="cy-kicker">${esc(cur.cat || (cur.remote ? "网络" : ""))}</div>
        ${sealHtml(cur.word)}
        <h3 class="cy-word${han(cur.word).length === 4 ? " tight" : ""}">${esc(cur.word)}</h3>
        <div class="cy-py">${esc(cur.py)}</div>
        <div class="cy-block"><span>释义</span><p>${esc(cur.mean)}</p></div>
        ${cur.from ? `<div class="cy-block"><span>出处</span><p>${esc(cur.from)}</p></div>` : ""}
        ${cur.eg ? `<div class="cy-block"><span>例句</span><p>${esc(cur.eg)}</p></div>` : ""}
      </div>
      <div class="cy-nav">
        <button type="button" class="ghost" id="cyPrev" ${prev ? "" : "disabled"}>上一条</button>
        <button type="button" class="accent-btn" id="cyNext" ${next ? "" : "disabled"}>下一条</button>
      </div>
    </div>`;
    root.querySelector("#cyBack").onclick = () => { open = null; paint(); };
    root.querySelector("#cyFav").onclick = () => {
      saved = isSaved(cur.word) ? saved.filter((w) => w !== cur.word) : [cur.word, ...saved];
      remember(cur);
      persist();
      paint();
    };
    root.querySelector("#cyPrev").onclick = () => { if (prev) { open = prev.word; paint(); } };
    root.querySelector("#cyNext").onclick = () => { if (next) { open = next.word; paint(); } };
  };

  const paintShell = () => {
    root.innerHTML = `<div class="chengyu">
      <form class="cy-search" id="cyForm">
        <span class="cy-search-ico" aria-hidden="true">
          <svg viewBox="0 0 20 20"><circle cx="8.5" cy="8.5" r="5.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12.4 12.4L16.2 16.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        </span>
        <input class="cy-q" id="cyQ" placeholder="搜成语，也可联网查询" autocomplete="off" />
        <button type="submit" class="cy-go" id="cyGo">搜索</button>
      </form>
      <p class="cy-hint" id="cyHint" hidden></p>
      <div class="cd-tabs cy-cats">
        <button type="button" class="cd-tab" data-f="all">全部</button>
        <button type="button" class="cd-tab" data-f="fav">收藏</button>
        ${CHENGYU_CATS.map((c) => `<button type="button" class="cd-tab" data-f="${esc(c)}">${c}</button>`).join("")}
      </div>
      <div class="cy-list" id="cyList"></div>
    </div>`;
    const input = root.querySelector("#cyQ");
    input.value = q;
    root.querySelector("#cyForm").onsubmit = (e) => { e.preventDefault(); searchNow(); };
    input.oninput = () => {
      q = input.value;
      remote = [];
      hint = "";
      setHint("");
      paintList();
    };
    root.querySelectorAll("[data-f]").forEach((btn) => {
      btn.onclick = () => {
        filter = btn.dataset.f;
        if (filter !== "all") remote = remote.slice();
        paintList();
      };
    });
  };

  let searchSeq = 0;
  const searchNow = async () => {
    const seq = ++searchSeq;
    const input = root.querySelector("#cyQ");
    q = (input ? input.value : q).trim();
    if (input) input.value = q;
    filter = "all";
    remote = [];
    if (!q) {
      setHint("");
      paintList();
      return;
    }
    const local = localMatched();
    paintList();
    const key = han(q) || q;
    if (!key) {
      setHint(local.length ? `本地 ${local.length} 条` : "再输入完整一些的成语");
      return;
    }
    searching = true;
    setHint("正在联网查询词库…");
    paintList();
    try {
      const hits = await lookupOnline(q);
      if (seq !== searchSeq) return;
      const seen = new Set(local.map((c) => c.word));
      remote = hits.filter((c) => c && !seen.has(c.word));
      if (remote.length) {
        setHint(local.length ? `本地 ${local.length} 条，网络 ${remote.length} 条` : `已从网络找到 ${remote.length} 条`);
      } else if (hits.length) {
        setHint(`本地已有「${hits[0].word}」`);
      } else {
        setHint(local.length ? `本地 ${local.length} 条` : "网络没有找到这个词，可换个成语再试");
      }
    } catch {
      if (seq !== searchSeq) return;
      setHint(local.length ? `本地 ${local.length} 条（网络暂时不可用）` : "网络暂时不可用，可先用本地分类浏览");
    }
    searching = false;
    paintList();
  };

  const paint = () => {
    const cur = open && itemOf(open);
    if (cur) {
      paintDetail(cur);
      return;
    }
    paintShell();
    setHint(hint);
    paintList();
    if (q) root.querySelector("#cyQ")?.focus();
  };

  paint();
};
