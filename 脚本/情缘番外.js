// 情缘番外只写演义。原笺由名册中的固定引文编号查回，保留原文、日期、发言人和房间。
(() => {
  const fork = (title, art, body, refs, a, b) => ({ title, art, body, refs, choices: [a, b] });
  const end = (title, art, body, refs, poem) => ({ title, art, body, refs, poem });
  // 图号正数为同游图，负数为问心戏，零为本境原画。各层依甲、乙顺序排，选项不会随机换位。
  const books = [
    {
      title: '今夜不留名', cast: '杰哥与英子', plate: 1, emblem: '月', color: '#edbd85',
      hook: '一杯咖啡，两种落款。人能隐身，尾巴能不能？',
      steps: {
        '': fork('牛姐借你一支笔', 1,
          '啸月台下，咖啡新磨。牛姐要给英子送上楼，偏偏客人不肯在杯套上留名。|帘后探出一只手，塞给你一张隐身符、一枚狗爪印。杰哥拿眼神催你，快，替我挑一样！',
          '0-94 0-95', '替他贴上隐身符', '给杯套盖个狗爪印'),
        '0': fork('帘外无人，杯底有字', 0,
          '符一贴，果然连衣角也瞧不见。你正要夸祖师道行深，桌上的笔却自己动了。|一行小楷，写到昨夜惹她生气，悬在半空。再往下写，遮脸的符怕是要白贴了。',
          '0-103673 0-308', '留着昨夜那桩公案', '翻过杯套，改讨一份回礼'),
        '1': fork('此印一落，满座认亲', 1,
          '朱砂未干，台下已有人喊师父。英子把杯子一转，黑漆漆的爪印朝着满堂弟子。|杰哥急递眼色。你替他挡到台前，方知这位祖师还给自己留了两条退路。',
          '0-20 0-364', '说这是本门新收的灵犬', '说这是给寿星的生辰帖'),
        '00': fork('今日还差一个字', 1,
          '牛姐取出昨日的杯套，与你今日写的并排一搁。两张一模一样，哪张才是新的？|帘后伸出一根指头，在「惹」字前头点了点。这一笔落下，怕是十张符也遮不住。',
          '0-308', '遵祖师意，补一个「又」', '把字全抹了，连人也藏好'),
        '01': fork('一盏还一盏', 0,
          '你把公案翻到了背面。正面空出来，刚好够写一句索礼的话。|楼头落日映在杯里，街口的奶茶铺也点了灯。杰哥看了看英子，又看了看你手里的笔。',
          '0-790', '讨一盏奶茶，改日再见', '请她转过镜头看一眼'),
        '10': fork('主人二字，念还是不念', 1,
          '既是灵犬，便该认主。杰哥写了半句问安，末尾画了半边括号，给自己留个溜走的口子。|英子案前灯将熄，门下弟子个个伸长了脖子。你替他把这声晚安送到谁嘴边？',
          '0-1582', '祖师亲传，自己叫三声', '请掌财大尊苏少代劳'),
        '11': fork('生辰席上还有一张空椅', -3,
          '你把狗爪印盖成了梅花，混进满桌贺帖。长寿面都快端上来了，祖师还在搬椅子。|他把空椅挪到最亮处，又嫌它背着光。满座都到了，这一席还留给谁？',
          'jm1-20261125235311', '留给祖师，坐下念贺词', '朝着镜头摆，留给远方一人')
      },
      endings: [
        end('又是阁下', 1,
          '你添了个「又」。牛姐把两张杯套对着日头一照，墨迹重合，只多这一点心虚。|楼上还没拆封，楼下已经在给明日的杯套留空。怕你日日写「又」劳神，掌柜刻了枚印。',
          '0-308 0-372', '昨日藏名今日忙，多添一字露行藏。'),
        end('空杯招供', 0,
          '你抹净笔迹，把杰哥藏在第三架屏风后。好一炷香，无人看破。|直到牛姐收盘，忽听屏风里有人小声问，英子的咖啡是不是还在楼下？满堂这才知道该往哪儿看。',
          '0-588 0-554', '帘深三尺好藏身，一问杯中便认人。'),
        end('只欠下回', 1,
          '你写下奶茶二字，牛姐提笔便要替他把两笔账抵了。杰哥一把护住账本。|这回他请，下回她请。若是今日就算清了，明日拿什么借口来呢？',
          '0-96', '只愁茶尽各自归，偏赊一盏约下回。'),
        end('山色也让座', 0,
          '你请英子转过镜头。先是远山，再是暮云，最后铜镜边上，映出一点她自己的笑。|门人都在夸景好。杰哥只把最后那一瞬，悄悄多看了一遍。',
          '0-1203 0-1204', '半岭晴霞半岭秋，镜中人比晚霞柔。'),
        end('三声收山', 1,
          '杰哥往前一步，郑重道了晚安。门外恰好应了三声，守山人提灯去寻，满地连个爪印也没有。|他回头一看，祖师还举着手，示意方才那三声，也一并记在自己名下。',
          '0-74 0-90', '更深忽听三声汪，寻遍山门只见郎。'),
        end('万金难买一声汪', 1,
          '万宝阁抬来三口金箱。苏少才看过差事，立刻又叫人把箱子抬走了。|原来改名尚能照抄，唯独最后三声，须从自家嗓子里取。杰哥只好亲自示范到打烊。',
          '0-20 17-116982 17-116984', '万两黄金堆满堂，难求苏少一声汪。'),
        end('寿星点了加演', -3,
          '你把杰哥按在空椅上，贺词还没念到长命百岁，门人先把他往日的情话抄了一卷送来。|先前他夸下海口，许人随便打趣。今日英子只翻了个封面，祖师已伸手护住了第二页。',
          'jm1-20261221182502 jm1-20261221183011 jm1-20261222185935', '自许由人笑百般，才翻一页便来拦。'),
        end('给阿姨留一盏灯', -3,
          '你把椅子朝镜头转过去。杰哥没往前坐，反把身子往旁边让了让。|这一让，满堂灯火和来贺生辰的人都入了画。若阿姨还醒着，隔着千山，也能看见有人陪着英子。',
          'jm1-20261125235430', '满堂灯影照窗纱，借半扇窗寄到家。')
      ]
    },
    {
      title: '渡头借一把火', cast: '烟皇与大鹅', plate: 4, emblem: '灯', color: '#ffab7c',
      hook: '焚香谷主过江，身上只许带一件行李。',
      steps: {
        '': fork('小舟只剩一尺空', 0,
          '留灯渡起了夜风，大鹅还在对岸练功。烟皇提着两只包袱来赶末班船。|船夫掂了掂分量，只肯再捎一件。你替这位能烧红半边天的谷主，挑件过江的宝物。',
          '3-112035', '带一方新求来的房管印', '带一盏焚香谷的长明灯'),
        '0': fork('先盖谁的名帖', 4,
          '烟皇抱着印登岸，排队等他断案的人从桥头排到了桥尾。头一张状纸还是热的。|他越读声音越低。状纸上这位在大鹅跟前说话过于大胆的客人，名字颇为眼熟。',
          '3-134 3-112037', '把印往自己名帖上盖', '放下官印，先打听消息'),
        '1': fork('灯下有两道影子', 0,
          '你把灯摆在练功台边。大鹅把一招重练了三遍，烟皇也在岸边跟着转了三圈。|更鼓一响，他望了望灯芯，又望了望通宵开门的铺子。你替他拿个主意。',
          '3-659 3-671', '替她把灯挑暗些', '提灯去买一份夜宵')
      },
      endings: [
        end('第一道赦令', 4,
          '印落下去，果然是烟皇自己的名字。他把盖过章的名帖叠成小方块，仔细贴在胸口。|旁人求印为拿人，谷主求印为保命。今夜留灯渡头一个得赦的，正是断案的。',
          '3-134 3-138 3-139', '手握朱砂气势雄，头桩大事是防封。'),
        end('隔夜话，当夜问', 4,
          '你刚把印收走，烟皇便说不急，等明日再问。船夫解下斗笠，打算在岸边睡一晚。|斗笠尚未搁稳，谷主已在门外喊人摊牌。焚香谷的明日，原来连一盏茶也等不得。',
          'jm4-20261101042203 jm4-20261101042523', '说要明朝问个真，茶还未冷已敲门。'),
        end('焚香谷头一回熄灯', 0,
          '你才挑暗一寸，烟皇索性把灯吹了。大鹅收好行装，他仍守在渡头，等对岸最后一扇窗也暗下去。|守火弟子急来问罪。谷主今夜认罚，明日也打算照罚。',
          'jm4-20261025123410 jm4-20261025123432', '万山灯火一时收，好梦随潮入小楼。'),
        end('两巡空车', 0,
          '你推车进铺，烟皇一排一排地看。头一遍怕她不爱吃，第二遍怕她已经吃过。|出来时，车里除了那盏灯什么都没有。隔江又飘去一句，零食还够不够？',
          'jm4-20261107221828 3-980', '长街灯下转两回，空车还载月光归。')
      ]
    },
    {
      title: '剑君有口难言', cast: '徐哥与文文', plate: 5, emblem: '墨', color: '#b9d8d1',
      hook: '一柄剑守得住门，守得住嘴么？',
      steps: {
        '': fork('今夜又来加班', 5,
          '温华，人称徐哥，把剑寄在你这儿，说今夜只在子墨楼外当值，绝不进去。文文案前一动，他已踏上头一级台阶。|天上一朵云，楼下一群人。你替他找个像样的由头。',
          '4-166 4-101605', '说楼里藏着一位痴心客', '说天色有变，送把伞上去'),
        '0': fork('只许问一句', 0,
          '你说完，楼里果然静了。徐哥赌咒，自己虽知道痴心客是谁，绝不吐露半个字。|楼上递下一面小铜镜。你替他想想，这次该拿什么挡？',
          '4-104911', '不挡了，借镜自问', '拿棋盘挡脸，改聊金铲铲'),
        '1': fork('桥头半滴雨也没有', 5,
          '你刚将伞递过去，那朵云便散了。有人探头望天，徐哥已经把伞撑开。|这伞下倒是凉快。楼上的文文刚拿起扇子，桥头已有两条妙计。',
          'jm5-20261015032246', '没下雨也去接人', '把风送进楼里，再算房钱')
      },
      endings: [
        end('二十息自首', 5,
          '你松开手，镜里只剩徐哥一人。他盯了那人二十息，忽然开口，问了句谁听都像招供的话。|子墨楼今夜破案极快。报案的、作证的和投案的，一共只添了一副碗筷。',
          '4-104911 4-104912', '剑君原说守如瓶，二十息间满座明。'),
        end('棋盘底下有人', 0,
          '徐哥把棋盘往面前一竖，认认真真讲起了金铲铲。听众散了大半，留下几个还念着他方才那句问心有愧。|这一局他阵容换得极快，唯独台上那个人，一直没换。',
          '4-104912 4-104913', '一局临时换阵营，满盘唯有此心明。'),
        end('晴天有人接', 5,
          '你把伞向桥心偏了半尺。徐哥提剑出门，才过两步就回身取伞，倒把剑忘在了你这儿。|子墨楼前一滴未落。问情峰主出门带什么，原来还得看是去接谁。',
          'jm5-20261015032246 jm5-20261015032301', '云开日暖小桥东，纸伞偏朝一面风。'),
        end('心疼的是哪一笔', 0,
          '你送了一阵凉风上楼。徐哥又搬来算盘，一面催文文回去吹空调，一面解释房费有多贵。|你把房钱全划去了。他拨了半天，剩下心疼二字，怎么拨也拨不走。',
          'jm5-20260830002922', '房钱算尽已三更，算不清他几两情。')
      ]
    },
    {
      title: '一封信，两位落款', cast: '阿绿、CS哥与暖妹', plate: 6, emblem: '云', color: '#ffa9bc',
      hook: '两堂合写一封信。阿绿催得急，CS哥改得细。',
      steps: {
        '': fork('今夜谁先动笔', 0,
          '倾云阙上，一姐才露出半边笑，两堂便各捧了一砚墨来。可供暖妹拆的信封只剩一个。|你来执笔。一边是阿绿的令箭，一边是CS哥的戒尺，先听谁的？',
          '5-7769 6-6090', '阿绿先写，传一道令', 'CS哥先写，校一个字'),
        '0': fork('令箭上桌', 6,
          '阿绿一拍桌，窗纸都跟着抖了三下。你忙问这十万火急的军情，到底关乎哪座城池。|他朝楼上指了指。暖妹有些累，楼下还有一队人等着点他的名。',
          '5-7770 5-7771 5-7772', '先顾楼上的暖妹', '先应楼下的点名'),
        '1': fork('一把戒尺量两行字', 7,
          'CS哥把祖师名字的头一个字母描了三遍，非要写得顶天立地。翻到背面，他自己写给暖妹的信却有两稿。|一稿要走，一稿要留。正字真人只管改字，挑哪一稿由你。',
          '6-6091 6-6216', '照第一稿，辞别江湖', '照第二稿，搬来长住'),
        '00': fork('令出，谁去跑腿', 6,
          '阿绿把最后三字一气写完。令箭要送上楼，CS哥却在末尾多补了个主语。|你低头一看，好家伙，笔是CS哥的，出力的另有其人。',
          '5-7773 6-134272', '照CS哥写的，派阿绿去', '扣下令箭，换句软话'),
        '01': fork('请客的请字如何写', 6,
          '台下递来一只空碗。阿绿以为轮到自己领猪脚饭了，翻过碗底一看，今儿轮到自己请客。|你替他摸遍两袖，摸出一部手机、一本空了四个月的饭簿。',
          'jm6-20261218140551', '打开手机，送份大礼', '翻开饭簿，找人作证'),
        '10': fork('山门外三十三息', 7,
          '你把辞书送出山门，CS哥长揖而去。三十三息后，道旁草丛响了一声。|阿绿拿灯照去，正字真人正蹲在路牌下，笔尖悬着一滴墨。',
          '6-102976 6-102977', '给这段江湖量量路程', '让阿绿补写一句道别'),
        '11': fork('何处安营', 7,
          '你将第二稿投进信箱，CS哥果然扛来了帐篷。风从篷里穿过去，吹得戒尺直打颤。|阿绿劝他住得扎实些。他盘膝一坐，把算盘推到你面前。',
          '6-338 jm7-20261208204053', '把帐篷换作一间房', '先算算明年的伙食')
      },
      endings: [
        end('笔下两人，跑腿一人', 6,
          '阿绿接令，念到自己名字时顿了一顿。从立刻、马上到亲自跑腿，原来只差一支借出去的笔。|CS哥站在楼下替他把风，顺便把「呼」字圈了两遍。少呼一声，都算少做功课。',
          '6-134272', '两堂共拟一封书，一人挥笔一人呼。'),
        end('令箭改成平安帖', 6,
          '你把四道军令折成一只纸鹤。阿绿看了许久，在纸翅下添了句平平常常的祝愿。|这一回没有催。纸鹤落在窗台上，等暖妹自己睡醒。',
          '5-1333 5-46', '半夜无声月倚栏，纸鹤衔来两字安。'),
        end('一指散尽万贯财', 6,
          '阿绿点开礼单，郑重按下赠送，随后把手机反扣在桌面。动作一气呵成，连CS哥也没挑出毛病。|账房至今只查到四字回执。不是功德圆满，是余额不足。',
          '5-7102 5-7103 5-7104', '袖底何曾有一钱，挥金手势已成仙。'),
        end('猪脚饭另有其人', 7,
          '你把饭簿在暖妹跟前摊开，CS哥举手作证，猪脚饭确实有，自己还吃过。|阿绿把证人请出门去。月历又翻了一页，饭簿仍旧崭新。',
          'jm6-20261218140551 6-5962 jm6-20261224010305', '四月无缘半碗羹，同堂偏有饱餐声。'),
        end('江湖止于门槛', 7,
          '你自倾云阙量到路牌，刚用去半把戒尺。CS哥怕你量短了，特地又往外迈了一步。|这下刚好一尺。他很满意，转身便把这桩远游讲给暖妹听。',
          '6-102976 6-102977', '挥袖从今别江湖，门前一步是归途。'),
        end('两支笔，同一刻', 0,
          '阿绿蘸了墨，CS哥也蘸了墨。你把两封信迎光一合，竟像只写过一封。|这次谁也没催，谁也没改。纸上给暖妹的六个字，连落笔的时辰都分不出先后。',
          '5-7561 6-6026', '两砚同倾一片心，六言相叠似重音。'),
        end('买屋先借装修钱', 7,
          'CS哥揽下买房的差事，拍着胸口让你替他写借条。你问借给谁，他把暖妹的名字端端正正写在了债主那一栏。|房契还没影，帐篷门口倒先挂出了乔迁的红绸。',
          '6-338 jm7-20261220134541', '新居未见一间房，借据先铺半面墙。'),
        end('两千万与一碗饭', 7,
          '算盘珠子一响，明年的流水已排到两千万。你把账本翻回今日，问他眼下想吃什么。|CS哥把碗递得比账本还快。明年自有明年的排场，今夜先看暖妹抽不抽饭。',
          '6-4226 6-4877 6-5962', '纸上千金铺满堂，眼前惟盼饭飘香。')
      ]
    },
    {
      title: '户帖只写两个字', cast: '1哥与羊羊', plate: 13, emblem: '铃', color: '#efce85',
      hook: '籍贯改得比笔快，聘礼备得比人全。',
      steps: {
        '': fork('听澜峰来了一尾金鱼', 0,
          '栖铃汀今日开渡。1哥从暖妹那儿告了假，匆匆游来，把一张户帖和一张礼单拍到你案上。|他问可否快些。你才蘸满一笔墨，两张纸已被鱼尾拍湿了半边。',
          'yang-1 yang-2', '先替他填户帖', '先替他验礼单'),
        '0': fork('墨未干，家已搬', 13,
          '你照他说的写下江西。笔刚搁稳，1哥又要改。沙漏才走了十二息，旁边的罡哥还没来得及问路。|户帖上只剩两个字的地方。究竟写地名，还是写人名？',
          'yang-4 yang-5', '写羊羊，走哪儿算哪儿', '留江西，另请师父指路'),
        '1': fork('金匣里咔嚓一声', 13,
          '听说要备五金，1哥抬来一口沉甸甸的箱子。你才掀开一条缝，里头便露出两只钳子。|罡哥与屠门哥本在旁边看热闹，一听要随份子，忽然都不见了。',
          'yang-8 yang-11', '拉开匣盖，数清五金', '端去灶前，添一碟醋')
      },
      endings: [
        end('此处即吾乡', 13,
          '你在籍贯一栏写了羊羊。渡头小吏取出九州舆图查了一夜，怎么也查不到这处地方。|1哥替他合上舆图。远处有铃声响，他提起包袱就走，倒比认得路的人还笃定。',
          'yang-4 yang-5 yang-7', '十二息间换故乡，铃声一起便收囊。'),
        end('问路问到祖师门', 13,
          '你替1哥守住了江西二字。他转头便向羊羊告假，说要去学杰学。|祖师问他想学哪一卷。他把旧书翻得簌簌响，问师父有没有新出的。门还没进，先催起了稿。',
          '12-846 12-859 12-861', '问道先来叩师门，未行拜礼已催文。'),
        end('一铺随身', 13,
          '钳子、锤子、螺丝刀，件件锃亮。你刚想告诉1哥五金的另一层意思，他已经在箱盖背面挂起了开张的牌子。|礼金尚未凑齐，修门配锁的生意倒接了三桩。',
          'yang-8 yang-9 yang-11', '三金五金费思量，匣子一翻便开张。'),
        end('两只钳子会横行', 13,
          '醋碟才摆上，匣中那两只钳子便横着走了出来。1哥提笔，把礼单改作菜单。|这回他不问份子钱了。他有件更要紧的事，得先问问羊羊爱不爱吃。',
          'yang-11 yang-12 yang-13', '谁言匣里尽黄金，一对螯钳问寸心。')
      ]
    }
  ];

  const total = books.reduce((n, book) => n + book.endings.length, 0);
  const depth = (book) => Math.log2(book.endings.length);
  const binary = (book, ending) => (ending - 1).toString(2).padStart(depth(book), '0');
  const key = (index, ending = 0) => 'romance-' + (index + 1) + (ending ? '-' + ending : '');
  const marks = ['壹', '贰', '叁', '肆', '伍'];
  const slot = 'romance';
  const checkpoints = new WeakMap();
  let transient = false;

  function read() {
    const saved = JMFun.load(slot, null);
    return books.map((book, i) => {
      const raw = saved?.[i];
      const path = typeof raw?.path === 'string' && Object.hasOwn(book.steps, raw.path) ? raw.path : '';
      const seen = Array.isArray(raw?.seen) ? [...new Set(raw.seen.filter((n) =>
        Number.isInteger(n) && n > 0 && n <= book.endings.length))] : [];
      return { path, seen };
    });
  }

  function picture(book, art) {
    const place = archive.heroines[book];
    if (!art) return {
      src: place.preview || '素材/' + place.place + '.png',
      original: '素材/' + place.place + '.png',
      caption: place.place + ' · ' + place.who
    };
    if (art < 0) {
      const a = archive.drama[-art - 1];
      return {
        src: a.preview || '素材/' + a.image,
        original: '素材/' + (a.original || a.image),
        caption: a.title
      };
    }
    const plate = archive.outings.find((p) => p.id === art);
    return { src: '素材/' + plate.thumb, original: '素材/' + plate.art, caption: plate.title };
  }

  function artTag(img, lazy = false) {
    return `<img width="780" height="520" decoding="async" ${lazy ? 'loading="lazy"' : 'fetchpriority="high"'}
      src="${esc(jmAsset(img.src))}" alt="${esc(img.caption)}">`;
  }

  function shelf(index, state) {
    const book = books[index];
    return `<button type="button" class="rxTile" style="--rx:${book.color}" data-rx-enter="${index}">
      <span class="rxCover">${artTag(picture(index, 0), index > 0)}<i>${book.emblem}</i></span>
      <span class="rxLabel">
        <small>${esc(archive.heroines[index].place)} · <span>${book.cast}</span></small>
        <b>${book.title}</b><span>${book.hook}</span>
        <em>${state.seen.length} / ${book.endings.length} 局　 <strong>${state.path ? '续读第' + hanNumber(state.path.length + 1) + '折' : '入卷'} →</strong></em>
      </span></button>`;
  }

  function collection(i, state) {
    const book = books[i];
    return `<div class="rxStamps" aria-label="${book.title}结局册">` +
      book.endings.map((item, j) => state.seen.includes(j + 1)
        ? `<button data-rx-review="${i}-${j + 1}"><i>${hanNumber(j + 1)}</i>${item.title}</button>`
        : `<span><i>${hanNumber(j + 1)}</i>未题</span>`).join('') + '</div>';
  }

  function catalog(saves) {
    const sum = saves.reduce((n, v) => n + v.seen.length, 0);
    const all = sum === total;
    return `<header class="rxPreface">
      <div><small>五境异闻　·　宗门演义</small>
      <h2>一念两途，落笔成缘</h2></div>
      <button data-rx-ledger class="rxCount"><b>${sum} <small>/ ${total}</small></b>${all ? '全卷题满' : '看结局册'} ↓</button>
      <p>替门中人拿个主意。挑一句，换一局。戏是戏，笺上所录才是当日原话。</p>
    </header>
    <div class="rxTiles">${books.map((_, i) => shelf(i, saves[i])).join('')}</div>
    <section class="rxLedger" tabindex="-1">
      <h3>${all ? '五境题遍，授君「掌缘使」' : '结局册'}　<small>${sum} / ${total}</small></h3>
      <p>${all ? '从今若有人求问姻缘，只消答他一句，且看你第二笔往哪儿落。' : '亲手走到结局便得一印。点亮的可以重读，分享来的题签只供赏阅。'}</p>
      ${books.map((b,i) => `<div style="--rx:${b.color}"><button class="rxBookName" data-rx-enter="${i}">${marks[i]} · ${b.title}　${saves[i].seen.length}/${b.endings.length} ↗</button>${collection(i,saves[i])}</div>`).join('')}
    </section>`;
  }

  function evidence(refs, expanded, index) {
    const lines = refs.split(' ').map((key) => {
      const ref = archive.idx[key];
      if (!ref) return '';
      const [who, j] = ref;
      const p = people[who];
      const [kind, time, room, text] = p.qs[j];
      if (kind !== '本人弹幕') return '';
      return `<li data-rx-ref="${esc(key)}"><small><b>${esc(p.title)}</b> · ${esc(room)}　<time>${esc(time)}</time></small><blockquote>${esc(text)}</blockquote></li>`;
    }).filter(Boolean);
    return `<details class="rxProof" ${expanded ? 'open' : ''}>
      <summary>弹幕原笺 <small>${lines.length} 句 · 保留时间与房间</small></summary><ol>${lines.join('')}</ol>
      <button class="jpBtn" data-river="${index}">女君列传 · ${esc(archive.heroines[index].place)} ↗</button>
    </details>`;
  }

  function choices(book, state, path, step) {
    return `<div class="rxChoices" role="group" aria-label="选择接下来的举动">${step.choices.map((choice, i) => {
      const count = 2 ** (depth(book) - path.length - 1);
      const remain = count - state.seen.filter((n) => binary(book, n).startsWith(path + i)).length;
      return `<button data-rx-choice="${i}"><i>${'甲乙'[i]}</i><span>${choice}</span>
        ${state.seen.length ? `<small>${remain ? '余' + hanNumber(remain) + '局' : '已阅'}</small>` : icon('arrow')}</button>`;
    }).join('')}</div>`;
  }

  // 分享地址只指向公开结局。浏览来信不写入收集册，也不挤掉本机断点。
  function page(i, ending, state) {
    const book = books[i];
    const path = ending ? binary(book, ending) : state.path;
    const item = ending ? book.endings[ending - 1] : book.steps[path];
    const img = picture(i, item.art);
    const known = state.seen.includes(ending);
    const preview = ending && !known;
    const branch = i === 3 && path ? (path.startsWith('0') ? '阿绿执令' : 'CS哥执尺') : book.cast;
    const plate = i === 3 && path.startsWith('1') ? 7 : book.plate;
    const trail = Array.from(path, (choice, j) => book.steps[path.slice(0, j)].choices[+choice]);
    const steps = depth(book);
    const room = archive.heroines[i];
    const badge = ending ? `${preview ? '赏卷' : '结局'} · ${hanNumber(ending)}` : '第' + hanNumber(path.length + 1) + '折';
    return `<article style="--rx:${book.color}" data-rx-volume="${i + 1}" data-rx-path="${path}" data-rx-ending="${ending}">
      <nav class="rxRail" aria-label="番外卷次"><button data-rx-home>‹ 五境</button>
        <b>${esc(room.place)}　·　${badge}</b>
        <button data-rx-ledger>${state.seen.length}/${book.endings.length} 局 ↓</button></nav>
      <div class="rxSpread">
        <figure class="rxPainting">
          <a href="${esc(jmAsset(img.original))}" target="_blank" rel="noopener" aria-label="查看原画 ${esc(img.caption)}">
            ${artTag(img)}<i>${book.emblem}</i><span>原画 ↗</span>
          </a>
          <figcaption><b>${book.title}</b><span>${branch}</span></figcaption>
        </figure>
        <section class="rxWords">
          <div class="rxProgress" aria-label="共${steps}折">${Array.from({length:steps},(_,n)=>`<i class="${n <= path.length ? 'lit' : ''}"></i>`).join('')}<small>${branch} · 演义</small></div>
          <h2>${item.title}</h2>
          ${path ? `<p class="rxLast">${ending ? '来路　' + trail.join(' → ') : '落笔　' + trail[trail.length - 1]}</p>` : ''}
          ${item.body.split('|').map(t=>`<p>${t}</p>`).join('')}
          ${ending ? `<div class="rxPoem">${item.poem.replace('，','，<br>')}</div>
          <span class="rxGet">${preview ? '此为来信，亲自入戏方可得印。' : '已收进结局册　·　' + state.seen.length + ' / ' + book.endings.length}</span>` : choices(book,state,path,item)}
        </section>
      </div>
      <div class="rxBelow">
        <div class="rxActions">
          ${path && !preview ? '<button class="jpBtn" data-rx-undo>回上一步</button>' : ''}
          ${ending && state.path ? '<button class="jpBtn" data-rx-resume>续读本卷</button>' : ''}
          ${path ? '<button class="jpBtn' + (ending ? ' primary' : '') + '" data-rx-restart>从头入戏</button>' : ''}
          ${ending ? '<button class="jpBtn" data-share-route="' + key(i, ending) + '">分享结局</button>' : ''}
          <button class="jpBtn" data-plate="${plate}">翻同游图 ↗</button>
          ${room.room === '8727436' ? '<button class="jpBtn" data-gate>放大方印</button>' : ''}
        </div>
        ${evidence(item.refs, ending, i)}
        <section class="rxLedger" tabindex="-1">
          <h3>本卷结局册　<small>${state.seen.length} / ${book.endings.length}</small></h3>
          ${collection(i,state)}
          <div class="rxActions"><button class="jpBtn" data-rx-home>五境总目</button>
          <button class="jpBtn" data-rx-enter="${(i+1)%books.length}">另赴${esc(archive.heroines[(i+1)%books.length].place)} →</button></div>
        </section>
      </div>
    </article>`;
  }

  function draw(index, ending, replace, saves = read()) {
    const content = index < 0 ? catalog(saves) : page(index, ending, saves[index]);
    const route = index < 0 ? slot : key(index, ending);
    focusId = -1;
    openPane('<div class="jmPlay jmRomance">' + content +
      '<p class="rxNote">' + (transient ? '本次断点只在本页保留，刷新后将消失。' : '进度只存于本机。') +
      '　各折据旧笺戏作，人物际遇皆属演义。</p></div>', '情缘番外', replace, route);
    if (index >= 0) checkpoints.set(inner.querySelector('[data-rx-volume]'), saves[index]);
  }

  function open(route = slot) {
    if (route === slot) return draw(-1, 0, false);
    const match = /^romance-([1-5])(?:-([1-8]))?$/.exec(route);
    if (!match) return;
    const index = +match[1] - 1;
    const ending = +(match[2] || 0);
    if (ending <= books[index].endings.length) draw(index, ending, false);
  }

  inner.addEventListener('click', (event) => {
    const b = event.target.closest('.jmRomance button');
    if (!b || !inner.contains(b)) return;
    const d = b.dataset;
    if ('rxHome' in d) return draw(-1, 0, true);
    if ('rxLedger' in d) {
      const node = inner.querySelector('.rxLedger');
      node.focus({preventScroll:true});
      node.scrollIntoView({block:'start'});
      return;
    }
    if ('rxEnter' in d) return draw(+d.rxEnter, 0, true);
    if ('rxReview' in d) {
      const [i,n] = d.rxReview.split('-').map(Number);
      return draw(i, n, true);
    }
    const el = b.closest('[data-rx-volume]');
    if (!el) return;
    const i = +el.dataset.rxVolume - 1;
    if ('rxResume' in d) return draw(i, 0, true);
    if (!('rxChoice' in d || 'rxUndo' in d || 'rxRestart' in d)) return;
    const book = books[i], path = el.dataset.rxPath;
    const saves = read(), state = saves[i];
    // 赏卷时所见结局并非本机断点。只比对打开此卷时的进度，不影响同时在读的别卷。
    const previous = checkpoints.get(el);
    if (previous && (state.path !== previous.path || state.seen.join() !== previous.seen.join())) {
      draw(i, 0, true, saves);
      toast('另一页已更新本卷，已接上最新一折');
      return;
    }
    let ending = 0;
    if ('rxChoice' in d) {
      const next = path + d.rxChoice;
      if (next.length === depth(book)) {
        ending = parseInt(next, 2) + 1;
        if (!state.seen.includes(ending)) state.seen.push(ending);
        state.path = '';
      } else state.path = next;
    } else if ('rxUndo' in d) state.path = path.slice(0, -1);
    else if ('rxRestart' in d) state.path = '';
    else return;
    transient = !JMFun.save(slot, saves);
    draw(i, ending, true, saves);
  });
  window.JMRomance = {open};
})();
