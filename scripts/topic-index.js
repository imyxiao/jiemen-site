// 首页、专题目录、全站检索共用阅读顺序。圣诞夜上下篇连读，其余新刊接在后面。
const JMTopics = (() => {
  const lampScenes = [
    ['court', '堂下何人点的棱镜？', '门规 规矩 点歌案 点歌单 奶嘴 听棱镜就说明想恋爱了 聚拢也想恋爱了 排队点歌 岛屿-棱镜 01:51:58'],
    ['factory', '倒闭的表情包工厂', '表情包厂 未眠台印坊 厂长 表情包工厂已倒闭 做表情包去了 小鸡啄米 最佳表情包 表情包素材源源不断'],
    ['meal', '说好只给一包生菜', '小傻瓜只有一天的记忆 明天只能给你买一包生菜吃了 25=一颗生菜+一块鸡胸肉+一块豆腐+大米饭'],
    ['canteen', '杰门食堂，谁在催单？', '牛姐 肉肠 牛肉肠 烤肠 淀粉肠 稍等 在问 2个飞机三根 奶嘴 小田 罡哥 杰哥 咖啡'],
    ['laundry', '杰门洗衣房，全年营业', '苏州哥 沾到衣服上寄给我 我帮你洗 该有洗衣机了 脏了寄过来给你洗'],
    ['five', '长明真人的五息回心诀', '短裤够用了 但是怕你冷 爱你爱你 睡了 少蹦跶 19:07:10 01:09:17'],
    // 首页全站搜复用专题的编号。已编入章节索引的常用梗仍从本篇开头读。
    ...(window.JMLampRows || []).map(([, name, room, stamp, text], i) =>
      ['q-' + (i + 1), text, [name, room, stamp].join(' ')])
  ];
  const iconScenes = [
    ['intro', '一哥点名', '有内鬼 网站怎么暴漏了 这是谁泄漏的 41秒 13:34:42'],
    ['gang', '黑队与毒蛇帮', '帮主 成都 接机 黑队接机 收徒 三徒弟'],
    ['letter', '九分和生日信', '读信 念信 写信 好朋友 我是你爹'],
    ['ledger', '打语音，查账？', '我挺熟的但是没熟到打语音 520 他欠我钱 债务关系'],
    ['filter', '三酒和爱心滤镜', '推门 我出去逛一下 豌豆 爱心特效 造谣'],
    ['street', '路灯下的心事', '宁波小骚骚 伤人 内疚'],
    ['rule', '林菜儿定规矩', '不能说话 第一个认识的'],
    ['steps', '背对背走十五步', '灿团 道歉 15步 谁先回头 对视'],
    ['jail', '典狱长批假', '眼哥 sylar 三团联动 放风 1600 越狱 狱警实录 打包 禁言令'],
    ['table', '长沙饭局', '座位 空位 小骚骚 鲷哥 接戏 小作文'],
    ['meal', '荒岛留饭', '盒饭 跟他说了要给他留 肉呢 汤没必要喝了吧'],
    ['race', '追逐赛双机位', '家属注意情绪 快跑 解说 眼哥'],
    ['sleep', '好困和困哥', '困哥nb 射门口号 手机通知'],
    ['interview', '大舅哥的访谈', '小毛有约 采访 好感 欣赏 玩得最好'],
    ['pea', '微信二选一', '删微信 豌豆 吃醋 豆豆 迪迪'],
    ['christmas', '平常不聊天', '圣诞节的追问 我们平常不聊天的 分享切片 吃瓜 八卦 找对象'],
    ['order', '回执与长图', '一哥下单 一哥的订单 帮你下好单了老三 19:59:57 全员加长版 罡哥 烟皇 50听icon的故事你们有点过分了 得加钱 我出100的 你出'],
    ['friends', '亲友团', '朋友们怎么看 主播朋友 豌豆 三酒 林菜儿 眼哥 大舅哥 鲷哥 小骚骚'],
    ['voices', '水友席', '网友怎么说 弹幕 NGA 鱼吧 评论']
  ];
  const all = [
    {
      id: 'snow', file: 'christmas-night.html',
      title: '为什么吵了 3 个半小时？', people: '阿雅和查理斯 · 圣诞夜上篇',
      cover: 'assets/christmas/平安夜的空位.webp', mini: 'previews/topics/snow.webp',
      period: '2026 年 12 月 25–26 日', updated: '2026-12-28', companion: ['snowAfter', '接着读下篇'],
      lead: '阿雅愿意让座，查理斯却问「我要你位置有啥用」。从一个空位，怎么吵到了十月的那杯旺仔？',
      words: '查猪 chalice Midori 圣诞夜 圣诞特辑 平安夜 钻粉群 旺仔牛奶 奶哥 海肠捞饭 郑翔 Zard Ori 男大 鲷哥 右手 老菜 超哥 阿雅与查理斯 阿雅和查理斯为什么吵了3个半小时 26日后续',
      scenes: [
        ['seat', '我要你位置有啥用', '一起玩我就正常了 阿雅愿意让座'],
        ['morning', '26 日下午，查理斯怎么又被拉黑了？', '怎么又拉黑我了 朋友圈 文字版'],
        ['quotes', '阿雅贴出拒绝交往的微信', '我不喜欢你啊 怎么都没机会吗'],
        ['voices', '各方说法', '各方声音 主播与评论 主播与网友'],
        ['chayu', '查语大赏 · 凌晨四点还在输入', '凌晨4点还在输入 查语大赏凌晨4点还在输入 查语长图 漫画21则 猪哥 吐舌头 不理我睡不着了 04:06 04:14 04:28']
      ]
    },
    {
      id: 'snowAfter', file: 'christmas-after.html',
      title: '我爱你，对不起', people: '阿雅和查理斯 · 圣诞夜下篇',
      cover: 'assets/christmas-after/开播.webp', thumb: 'assets/christmas-after/开播小.webp', mini: 'previews/topics/snow-after.webp',
      period: '2026 年 12 月 26–28 日', updated: '2026-12-28', companion: ['snow', '从上篇读起'],
      lead: '凌晨，阿雅解除了拉黑。中午，查理斯发来一张旺仔的图，十分钟后又跟了一句“我爱你 对不起”。28 日凌晨，阿雅开了播。还能一起玩吗？两个人都提到了一口锅。',
      words: '查猪 猪哥 Chalice Midori 阿雅与查理斯 圣诞夜下篇我爱你对不起 圣诞夜后续 27日后续',
      locate(query) {
        const found = /^(?:查理斯|查猪|猪哥|chalice)?(?:sc|语音弹幕)[#-]?(\d{1,3})$/.exec(query.replaceAll(' ', ''));
        const n = Number(found?.[1]);
        if (n >= 1 && n <= 246) return ['sc-' + n, '查理斯 · 语音弹幕 SC ' + String(n).padStart(3, '0')];
      },
      scenes: [
        ['ending', '他们最后和好了吗？', '结局 后来怎么样 大锅饭 小锅饭 28日后续 还能一起玩吗'],
        ['aya-night', '阿雅凌晨开播，说完“不能”以后', '阿雅复播 阿雅回应 28日 睡觉9667590 大锅饭大家都正常参加 不会一起玩 没有交集 00:40'],
        ['chalice-night', '查理斯说跟阿雅聊好了', '谈好了 不接触 大锅饭 20:03'],
        ['normal-again', '隔了两天，“正常”换了个位置', '正常了还能一起玩吗 跟你玩我就正常了'],
        ['first-pick', '假如今天就开饭', '分队 大锅饭他还是一选你怎么办 每天都有大锅饭'],
        ['goodnight', '下播前的两次跨年祝福', '跨年快乐 回音 时尚百货城 小熊'],
        ['honey', '小叮当说没喝旺仔，怎么端出了蜂蜜水？', 'XDD 小叮当 Xleft 蜂蜜水 鲷哥 理论 两杯 28日晚'],
        ['milk-interview', '主持人真问起了牛奶', '赵子星 XinQ 训练室 赛后采访'],
        ['friends', '17:42，查理斯谈以后', '保持距离 就是保持一下距离 正常当朋友 正常做朋友 如释重负 别带阿雅节奏 17:42'],
        ['live', '26 日，查理斯怎么又开播了？', '26日开播 朋友圈 临时直播间文字版 群管理员 房管 16:14:06'],
        ['sc', '查理斯开播，观众发了 246 条语音弹幕', 'SC大赏 高能弹幕大赏 语音弹幕 偷偷看 nuonuop 厨霸王'],
        ['delay', '一条 SC，发出和听见相差约 99 分钟', '99分钟 211号 延迟 17:36:40 abc bca cab'],
        ['four', '一条 SC 里有几个人？', '四重人格 四种说法 147号'],
        ['milk', '查理斯问观众，想不想喝剩下的旺仔？', '牛奶 老菜 老蔡 不想'],
        ['awake', '阿雅醒了，贴出中午的微信', '我刚醒啊 解除拉黑 又拉黑'],
        ['q4336', '中午的旺仔图，晚上才贴到群里', '#4336 12:28 22:36:42'],
        ['pressure', '各方说法 · 他想诉苦，她怕挨骂', '各方声音 我只想诉苦 她听到了什么 拒绝 停播 威胁 喝酒 压力 #4403 #4459'],
        ['past', '玩不到的 IMBA，回不到的过去', '玩不到的imba 我也好累 #4522 #4523'],
        ['radio', 'Sylar 直播间里的点歌单', '眼哥点歌 隔壁点歌 回到过去 反方向的钟'],
        ['last', '最后一个问题到底是啥？', '最后一问 到此为止吧 这个群也别骂猪哥了 你放我一下我最后问个东西 #4539 #4540 #4549'],
        ['return', '27 日，查理斯又开播了', '对不起我爱你 27日再开播 复播 打打cdec 16:57:09'],
        ['first', '复播的第一条语音弹幕', '猪哥猪哥 最后一个问题到底是啥 17:05:26'],
        ['gems', '金句和梗 · 从群里传到直播间', '金句名场面 正常了就能玩 玩了就正常 跟你玩我就正常了'],
        ['points', '尊严攒够了，能换什么？', '尊严点数兑换旺仔牛奶 尊严兑换论 兑换海肠捞饭 19:14:26'],
        ['hidechat', '“折叠不是只有群聊能折叠吗”', '免打扰加折叠 微信折叠 啊还真能折叠 17:47']
      ]
    },
    {
      id:'echo', file:'echoes.html', title:'罡哥说送飞船，谁替他记了十遍？',
      people:'公屏旧事 · 群聊实录与旧账簿', period:'2026 年 8 月至 12 月', updated:'2026-12-28',
      cover:'assets/stories/飞船.webp', thumb:'assets/stories/飞船小.webp',
      lead:'罡哥两次说中奖就送飞船。第二次，阿绿一个人就转了七遍。可把两句摆在一起，怎么少了半句？十六场公屏旧事，先从这笔账算起。',
      words:'公屏旧事 一句飞船 谁替罡哥记了十遍 杰门群聊实录 杰门旧账簿 杰语流传',
      scenes: (window.JMClips?.stories || []).flatMap(s => {
        const rows = s.parts.filter(Array.isArray).flat().map(([uid,time,id,room,name,text]) =>
          [JMClips.people[uid][0],time,...jmDateWords(time.slice(0,10)),id,room,name,text].join('\n'));
        // 具体引句优先，跨句组合（如两位人名）再退回篇首。
        return [...rows.map((row,j) => [s.id + '-q' + (s.quoteIds?.[j] ?? j+1), s.title, row]),
          [s.id, s.title, [s.kind,s.lead,s.end,...s.parts.filter(p => typeof p === 'string'),...rows].join('\n')]];
      })
    },
    {
      id: 'swallow', file: 'swallow.html', member: '30245649',
      title: '爱宝说他要睡了', people: '归家真人 · 归燕渡',
      cover: 'assets/outings/58-原画.webp', thumb: 'assets/outings/58.webp',
      mini: 'previews/画册-58-原画.webp',
      period: '2026 年 10 月至 12 月', updated: '2026-12-28',
      lead: '爱宝跟小晴说要睡了。往后一个多钟头，他的弹幕在小晴和圆圆两边换了四十七回。送信的燕子倒是没得睡。',
      words: '爱了爱了228 30245649 外务长老 回家传送符',
      scenes: [
        ['night', '晚安之后的四十七次转场', '小晴 晴宝 圆圆 熊圆圆 47次 181条 报备 结婚 泰宝 01:14:44 02:41:26'],
        ['home', '我回来请个假', '鬼混 回家 太卡了 不解释了 香水味 出门 圆圆 小晴'],
        ['peace', '圆圆，给我个房管', '英梓 英子 劝架 解封 封不过来 午饭'],
        ['school', '谁把老师收进了语录？', '思思 泰妍 泰宝 成语 一顾坐骑 第二个杰哥 语文课 白狗过缝 下课']
      ]
    },
    {
      id: 'lamp', file: 'lamp.html', member: '955310',
      title: '聚拢，你再等五秒', people: '糯糯与长明真人 · 未眠台',
      cover: 'assets/lamp/工坊.webp', thumb: 'assets/lamp/工坊-小.webp',
      period: '2026 年 8 月至 12 月', updated: '2026-12-28',
      lead: '一回夸糯糯穿得好看，一回跟她道晚安。聚拢两次把话说完，怎么都在五秒后回了头？',
      words: '未眠台六篇 955310', scenes: lampScenes
    },
    {
      id: 'icon', file: 'icon-three.html',
      title: '到底下的什么啊，一哥？', people: '冷少 icon × 老三迪士尼',
      cover: 'assets/table-talk/封面.webp', thumb: 'assets/table-talk/小封面.webp',
      period: '2026 年 4 月至 12 月', updated: '2026-12-28',
      lead: '老三说平常不聊天。冷少那句「好困」，怎么到了圣诞节还有人在追问？',
      words: '冷少icon 谢天宇 天哥 萧山 迪士尼o-O 老三 迪圣 8682569 12157371 什么关系 啥关系', scenes: iconScenes
    }
  ];
  function url(path) {
    const version = window.JM_ASSETS?.[path];
    return version ? path + '?v=' + version : path;
  }
  function cards(entries, picture = img => img) {
    return entries.map(t => `<a class="jmIssue ${t.id}Issue" href="${esc(url(t.file))}">
      ${picture(`<img loading="lazy" src="${esc(url(t.mini || t.thumb || t.cover))}" width="120" height="80" alt="">`)}
      <span><small>${esc(t.people)}</small><b>${esc(t.title)}</b></span>
      <em>读专题</em>${icon('arrow')}</a>`).join('');
  }
  function pairLink(ids) {
    const count = JMClips.stories.filter(s => ids.every(uid =>
      s.parts.some(part => Array.isArray(part) && part.some(q => q[0] === String(uid))))).length;
    return count ? '<a class="jmClipLink" href="' + esc(url('echoes.html')) + '#pair-' + ids.join('-') +
      '">公屏旧事 · ' + count + ' 篇</a>' : '';
  }
  return {all, url, pairLink, featured: all.slice(0, 3), cards};
})();
