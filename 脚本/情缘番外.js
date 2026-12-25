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
          '水牛渡的铃响了两回，相隔三十三秒。两张单子一字不差，都是杰哥请英子喝咖啡。牛姐拿不准，后一句是催上一杯，还是再来一杯？|先送一杯上啸月台吧。你刚要落款，帘后伸出一只手。掌心摊着一道隐身符、一枚狗爪印。总之，不许写杰哥。',
          '0-94 0-95', '替他贴上隐身符', '给杯套盖个狗爪印'),
        '0': fork('帘外无人，杯上添字', 0,
          '隐身符一贴，果然谁也看不见杰哥。你正要夸祖师道行深，桌上的笔却自己动了。|纸上才露出「昨晚」二字，笔尖就悬住了。再往下写，英子大概连他躲在哪扇帘子后头都能猜着。',
          '0-103673 0-308', '照写昨晚惹她生气的事', '翻到背面，讨一份回礼'),
        '1': fork('此印一落，满座认亲', 1,
          '咖啡刚送上台，瞧见爪印的弟子就喊了声师父。英子把杯子转了半圈，这下整座啸月台都看见了。|杰哥在帘后朝你拼命使眼色。你赶紧站到爪印前面，想替他圆场。',
          '0-20 0-364', '说这是本门新收的灵犬', '说是给英子的生日贺卡'),
        '00': fork('今日还差一个字', 1,
          '牛姐从柜台下抽出昨天的订单。你一看，坏了。两天都写着昨晚惹英子生气的那位，连牛姐都以为今天送重了。|悬着的笔在「惹」字前头点了点。杰哥想起来了，今天得多写一个字。',
          '0-308', '补一个「又」字', '把字全抹了，连人也藏好'),
        '01': fork('这杯换下回', 0,
          '你把杯套翻过来，问杰哥还想要什么回礼。他说，得挑件英子顺手就能办的事。|街角的奶茶铺亮起了灯。楼上，英子刚好举起手机，身后是一整片晚霞。',
          '0-790', '下回换她请奶茶', '请她转过镜头看一眼'),
        '10': fork('三声汪，谁来叫', 1,
          '既然说是杰门新收的小狗，临睡前总得跟主人道声晚安。杰哥提笔写到「主人」，后头跟着半个括号。|你认得，这是他留给自己的退路。只要里头补上「试探」两个字，便还有机会装作没这回事。可门外的弟子都等着听那三声呢。',
          '0-1582', '让杰哥亲自叫三声', '请苏少替杰哥叫三声'),
        '11': fork('生辰席上还有一张空椅', -3,
          '你顺手给爪印添了几笔，画成一朵梅花，混进英子的生日贺卡里。|人都到齐了，杰哥却还在搬椅子。他把空椅挪到最亮处，又嫌它背着光。你问，这一席还留给谁？',
          'jm1-20261125235311', '留给祖师，坐下念贺词', '朝着镜头摆，留给远方一人')
      },
      endings: [
        end('又是阁下', 1,
          '你添了个「又」。牛姐看完就懂了，昨天那杯送对了，今天这杯也没送重。|楼上咖啡还没喝，楼下牛姐已经托人刻了枚「又」字章。明日若再来，蘸一蘸印泥就行。',
          '0-308 0-372', '两杯隔夜一般香，多添一字露行藏。'),
        end('屏风开口', 0,
          '你擦掉字迹，把杰哥藏在第三扇屏风后。整整一刻钟，没人发现他。|牛姐正要收盘，屏风忽然开了口。英子的咖啡怎么还在楼下？满堂人齐刷刷地转过头去。隐身符什么都好，就是管不住他惦记人。',
          '0-588 0-554', '三叠屏风遮客身，一声轻问识来人。'),
        end('只欠下回', 1,
          '你刚写下奶茶两个字，牛姐就提笔要把两杯的钱抵了。杰哥一把护住账本。|这回他请，下回她请。若是今天就算清了，明天拿什么借口来呢？',
          '0-96', '账上偏留一盏茶，明朝好再过君家。'),
        end('山色也让座', 0,
          '你请英子把镜头转过去。先是远山，再是晚霞。镜头转回来的时候，英子自己也笑了一下。|满堂弟子都在夸风景。等晚霞散尽，杰哥才小声问，末尾那一笑，也算风景吧？',
          '0-1203 0-1204', '暮色平分水上秋，镜中人比晚霞柔。'),
        end('汪声从哪儿来', 1,
          '杰哥郑重道了晚安。紧接着，殿里响了三声汪。守山人提灯寻了一圈，地上连个爪印也没有。|他回头向祖师请示，狗牌上该填谁的名字？杰哥慢慢接过笔，写下一个大写的 J。',
          '0-74 0-90', '提灯寻遍旧回廊，犬牌落款是师长。'),
        end('万金难买一声汪', 1,
          '苏少带着三口金箱来帮忙，一听要替杰哥叫那三声，立刻让人把箱子原路抬了回去。|改名叫暖子的小狗，他敢。写一句小狗很欣慰，他也敢。至于最后三声，苏少听完杰哥的示范，又给他鼓了三次掌。',
          '0-20 17-116982 17-116984', '万两黄金堆满堂，难求苏少一声汪。'),
        end('寿星点了加演', -3,
          '你把杰哥按在空椅上。贺词还没念，弟子们先捧来一本他往日说过的情话。|平日里杰哥总说，拿我开玩笑，随便开。今天英子才念完第一页，祖师已经伸手护住了第二页。',
          'jm1-20261221182502 jm1-20261221183011 jm1-20261222185935', '昨许情书任客看，才翻一页便来拦。'),
        end('给阿姨留一盏灯', -3,
          '你把椅子朝镜头转过去。杰哥没往前坐，反倒把身子往旁边让了让。|这一让，满堂灯火和陪英子过生日的人都入了画。要是阿姨还醒着，隔着屏幕看见这一屋子人，今晚也能睡得安心些。',
          'jm1-20261125235430', '满堂灯火映窗纱，借此微光报与家。')
      ]
    },
    {
      title: '渡头借一把火', cast: '烟皇与大鹅', plate: 4, emblem: '灯', color: '#ffab7c',
      hook: '焚香谷主过江，身上只许带一件行李。',
      steps: {
        '': fork('末班船的规矩', 0,
          '留灯渡起了风，大鹅还在对岸练功。烟皇赶上末班船，左手一枚房管印，右手一盏长明灯。|船夫指了指舱口的木牌，每人只许带一件行李。烟皇琢磨了半天，先托你问问，大鹅今天带护腰了没有？',
          '3-112035', '带房管印，先保住自己', '带一盏焚香谷的长明灯'),
        '0': fork('新房管的第一桩案', 4,
          '烟皇捧着房管印上岸，等他处理的事已经从桥头排到桥尾。第一张状纸告的是个爱在大鹅跟前乱说话的家伙。|烟皇读到一半，声音忽然小了。你凑过去一看，这名字怎么跟新房管一模一样？',
          '3-134 3-112037', '给自己盖个章', '放下官印，先打听消息'),
        '1': fork('灯下有两道影子', 0,
          '你把灯摆在练功台边。大鹅把同一招重练了三遍，烟皇也在岸边跟着转了三圈。|夜深了，他一会儿嫌灯太亮，怕她不肯歇，一会儿又望向街口的夜宵摊。你替他拿个主意。',
          '3-659 3-671', '替她把灯挑暗些', '提灯去买一份夜宵')
      },
      endings: [
        end('第一道赦令', 4,
          '烟皇给自己的名字盖了个章。你低头一看，印上刻着两个字，防封。|别人当房管，头一件事是看谁该闭嘴。烟皇当房管，头一件事是保住自己明天还能跟大鹅说话。',
          '3-134 3-138 3-139', '朱印新开气势雄，头桩大事是防封。'),
        end('隔夜话，当夜问', 4,
          '你劝他找大鹅问个明白，烟皇摆摆手，说等明天吧。船夫摘下斗笠，往炉上坐了壶水。|三分二十秒后，谷主已经在门外喊人摊牌。壶嘴还没响，焚香谷的明天先到了。',
          'jm4-20261101042203 jm4-20261101042523', '说要明朝问个真，茶还未冷已敲门。'),
        end('焚香谷头一回熄灯', 0,
          '你刚把灯挑暗，烟皇索性把它吹了。大鹅收了招，他回到渡口，等她窗前最后一点灯火也暗下去。|守火的弟子急坏了，谷里的长明灯怎么能灭？烟皇认了罚，临走还问了一句，明晚能不能照罚？',
          'jm4-20261025123410 jm4-20261025123432', '万山灯火一时收，好梦随潮入小楼。'),
        end('逛了两趟，空车回去', 0,
          '你推着车陪烟皇逛了两遍铺子。头一遍，他怕大鹅不爱吃。第二遍，他怕她已经吃过。|出来时，车里只有进门前那盏灯。他想了想，还是朝练功台问了句，零食够吃么？',
          'jm4-20261107221828 3-980', '长街灯下转两回，空车还载月光归。')
      ]
    },
    {
      title: '剑君有口难言', cast: '徐哥与文文', plate: 5, emblem: '墨', color: '#b9d8d1',
      hook: '一柄剑守得住门，守得住嘴么？',
      steps: {
        '': fork('今夜又来加班', 5,
          '温华，人称徐哥，把剑寄在你这儿，说今夜只在子墨楼外值班，绝不进去。文文刚一露面，他已踏上头一级台阶。|你喊他回来取剑。他摆摆手，让你先替他找个上楼的理由。',
          '4-166 4-101605', '说楼里有人想当文文的夫君', '说天色有变，送把伞上去'),
        '0': fork('只许问一句', 0,
          '你才说楼里有人想当文文的夫君，徐哥就接了话。这个人他认识，可他绝不能说是谁。|楼上递下来一面小铜镜。你拿着镜子，照还是不照？',
          '4-104911', '举起镜子照徐哥', '拿棋盘挡脸，改聊金铲铲'),
        '1': fork('桥头半滴雨也没有', 5,
          '你刚把伞递给徐哥，最后一朵乌云也散了。桥头一滴雨都没落，他还是把伞撑开了。|桥上风大，楼里却闷。文文倚窗摇着扇子，徐哥一会儿看看手里的伞，一会儿看看她手里的扇。',
          'jm5-20261015032246', '没下雨也去接人', '替她扇风，再算算房钱')
      },
      endings: [
        end('二十息自首', 5,
          '镜子一转，里头只剩徐哥一个人。他刚说完不能说，二十秒后自己又添了一句，「倘若我问心有愧呢」。|子墨楼今夜破案极快。报案的、作证的和投案的，合起来只添了一副碗筷。',
          '4-104911 4-104912', '镜里何须问姓名，二十息间举座明。'),
        end('棋盘背后', 0,
          '徐哥把棋盘往面前一竖。才说了半句「倘若我问心有愧」，听见有人问金铲铲好不好玩，赶紧摆开棋子。|他说这一季能选的阵容多，连换了七八套给大伙儿看。文文伸手一指，怎么这一颗，从头到尾都挨着子墨楼？',
          '4-104912 4-104913', '满盘棋子任君收，留下一枚守此楼。'),
        end('无雨也撑伞', 5,
          '徐哥上楼接了文文，一到桥头就把伞横了过来。你替他抱着剑，在后面看得纳闷。|桥上风大，徐哥的衣袖在身后扯得笔直。伞的另一边，文文鬓边那朵小花，连颤都没颤一下。',
          'jm5-20261015032246 jm5-20261015032301', '月照长桥水向东，一柄斜伞半桥风。'),
        end('心疼的是哪一笔', 0,
          '你替文文扇了两下，徐哥便劝她赶紧回客栈纳凉。他说房费那么贵，白白空着，他心疼。|你试着把房费这笔账抹了。徐哥照旧催她快回去。原来可以省掉的是房钱，省不掉的是心疼。',
          'jm5-20260830002922', '房钱算尽已三更，算不清他几两情。')
      ]
    },
    {
      title: '一封信，两个落款', cast: '阿绿、CS哥与暖妹', plate: 6, emblem: '云', color: '#ffa9bc',
      hook: '两堂合写一封信。阿绿催得急，CS哥改得细。',
      steps: {
        '': fork('今夜谁先动笔', 0,
          '暖妹在倾云阙一露面，阿绿和CS哥就各搬来一张桌子，都要写信给她。可你手里只剩一个信封。|两人只好合写。阿绿拿着令箭，CS哥举着戒尺。纸铺好了，你先把笔递给谁？',
          '5-7769 6-6090', '阿绿先写，传一道令', 'CS哥先写，改一个字'),
        '0': fork('令箭上桌', 6,
          '阿绿一拍桌子，笔架倒了，窗纸也跟着抖了三下。你问这么急，哪座城要守？|他朝楼上指了指。暖妹有点不舒服。正要往下写，楼下又有人端着个碗，喊阿绿下来。',
          '5-7770 5-7771 5-7772', '先顾楼上的暖妹', '先应楼下的点名'),
        '1': fork('一把戒尺量两行字', 7,
          'CS哥拿戒尺敲了敲阿绿的草稿。祖师的名号是 Jered，开头的 J 须得大写。|轮到给暖妹写信，他自己倒犯了难。左手这封要告辞，右手这封要搬来长住。你替他寄哪封？',
          '6-6091 6-6216', '照第一稿，辞别江湖', '照第二稿，搬来长住'),
        '00': fork('令出，谁去跑腿', 6,
          '阿绿终于写完了那句「去吃药！」。CS哥却把纸抽过去，在底下又添了一行。|他惦记暖妹嘴还疼不疼，想叫人给她呼呼。你仔细一看，出主意的是CS哥，出力的却另有其人。',
          '5-7773 6-134272', '照CS哥写的，派阿绿去', '扣下令箭，换句软话'),
        '01': fork('今晚谁请猪脚饭', 6,
          '阿绿接过碗，以为终于抽中了猪脚饭。翻过来一看，碗底写的竟是请客二字。|你替他翻遍两只袖子，摸出一部手机和一本抽奖记录。上头连着四个月，没见过一顿饭。',
          'jm6-20261218140551', '打开手机，送份大礼', '翻开饭簿，找人作证'),
        '10': fork('山门外三十三息', 7,
          '你把告别信交给暖妹，CS哥拱拱手，潇洒离去。三十三秒后，门边的草丛里传来响动。|阿绿提灯一照，CS哥正蹲在路牌下，笔都没来得及收。你要量量他走了多远，还是再替阿绿递句话？',
          '6-102976 6-102977', '量一量他走了多远', '让阿绿也写一句道别'),
        '11': fork('何处安营', 7,
          '信刚送到，CS哥连人带帐篷搬到了倾云阙。可明天就要降温，一阵风吹来，帐篷里连戒尺都在打颤。|阿绿劝他换个住处。CS哥搬来算盘，到底是先算房子，还是先算伙食？',
          '6-338 jm7-20261208204053', '把帐篷换作一间房', '先算算明年的伙食')
      },
      endings: [
        end('笔下两人，跑腿一人', 6,
          '阿绿捧起信，从「我命令你」一路念到「去吃药」，气势十足。再往下一看，给暖妹呼呼的差事怎么落到了自己头上？|CS哥站在楼下，拿戒尺把两个「呼」字挨个点了一遍。少呼一声都不算交差。',
          '6-134272', '两堂合写一封书，一把戒尺两声呼。'),
        end('令箭改成平安帖', 6,
          '你把四道军令折成一只纸鹤。阿绿看了许久，在翅膀下面添了一行字。暖妹能健健康康地比完赛，他就放心了。|这一回他没催。纸鹤落在窗台上，等暖妹自己睡醒。',
          '5-1333 5-46', '月移花影上雕栏，纸鹤无声报平安。'),
        end('一指散尽万贯财', 6,
          '阿绿点开礼物，郑重按下赠送，随后把手机反扣在桌上。动作一气呵成，连CS哥也没挑出毛病。|账房要登记这笔厚礼。阿绿翻过手机，屏幕上恰好四个大字，余额不足。',
          '5-7102 5-7103 5-7104', '袖底分明无一钱，挥金手势已成仙。'),
        end('猪脚饭另有其人', 7,
          '你把抽奖记录摊在暖妹跟前。CS哥举手作证，猪脚饭确实有，他前几天就吃上了。|阿绿默默把证人请了出去。四个月没抽中一回，还得听人家讲这顿饭有多香。',
          'jm6-20261218140551 6-5962 jm6-20261224010305', '敲罢空盘侧耳听，同门又在报菜名。'),
        end('江湖止于门槛', 7,
          '你拿戒尺从门口量到路牌，才用了半把。CS哥怕你量短了，特意又往外挪了半尺。|这下刚好一尺。他对这趟远游很满意，转身就进门讲给暖妹听了。',
          '6-102976 6-102977', '仗剑离山一尺途，回头便是旧江湖。'),
        end('两支笔，同一刻', 0,
          '阿绿写了一张，CS哥忍不住也补了一张。你把两张纸叠起来迎灯一照，连个重影都看不到。说好的道别呢？|凌晨两点刚过四十三秒，两个平时连字母大小写都要争一争的人，一字不差地写下了「暖妹天天开心」。',
          '5-7561 6-6026', '一灯分照两人心，六字相叠墨更深。'),
        end('买屋先借装修钱', 7,
          'CS哥拍着胸口答应给暖妹买房，转头让你写张借条。你问他找谁借，他工工整整写下暖妹的名字。|房子还没看，装修钱倒先跟人家借上了。阿绿想了想，把乔迁的红绸挂回帐篷门口。',
          '6-338 jm7-20261220134541', '新居未见一间房，借据先铺半面墙。'),
        end('两千万与一碗饭', 7,
          '算盘珠子一响，CS哥已经把明年的流水算到两千万了。你把账本翻回今天，问他晚饭吃什么。|CS哥把空碗递得比账本还快。明年自有明年的排场，今晚得先问问暖妹，能不能再抽个猪脚饭。',
          '6-4226 6-4877 6-5962', '纸上千金铺满堂，眼前唯盼饭飘香。')
      ]
    },
    {
      title: '家住哪儿，两个字', cast: '1哥与羊羊', plate: 13, emblem: '铃', color: '#efce85',
      hook: '1哥想把家搬到羊羊那儿。写地址时，他只报了两个字。',
      steps: {
        '': fork('听澜峰来了一尾金鱼', 0,
          '听澜峰的1哥自称羊羊的小金鱼。他刚跟暖妹说想羊羊，三十八秒后就告辞了。你在栖铃汀一抬头，一尾金鱼已把两张纸拍到了桌上。|一张要改籍贯，一张要备礼。你才蘸好墨，鱼尾就把两张纸都拍湿了半边。',
          'yang-1 yang-2', '先填籍贯', '先看礼单'),
        '0': fork('墨未干，家已搬', 13,
          '你照1哥的意思，在籍贯一栏填上江西。才过十二秒，罡哥还没来得及问他是江西哪儿人，1哥又要改。|纸上只容得下两个字。你是替他留个地名，还是干脆写个人名？',
          'yang-4 yang-5', '写羊羊，走哪儿算哪儿', '留江西，另请师父指路'),
        '1': fork('金匣里咔嚓一声', 13,
          '媒人说提亲要备五金。1哥抬来一口大箱子，你掀开一条缝，先看见两只钳子。|罡哥和屠门哥本来都在旁边看热闹，一听要随份子，人就没影了。',
          'yang-8 yang-11', '拉开匣盖，数清五金', '端去灶前，添一碟醋')
      },
      endings: [
        end('此处即吾乡', 13,
          '你在籍贯一栏写了羊羊。渡口小吏摊开地图，找了一夜也没找到这个地方。|远处铃铛一响，1哥笑着替他合上地图，提起包袱就走了。小吏找了一夜的地方，他听一声就认得。',
          'yang-4 yang-5 yang-7', '不向山图问故乡，一声铃响便归航。'),
        end('问路问到祖师门', 13,
          '你替1哥留下江西两个字。他说想学两句情话，转头跟羊羊告了假，跑到啸月台拜师。|祖师隔着门问他想学哪一卷。他把旧书翻得哗哗响，问师父有没有新出的。门还没进，倒先催起稿来。',
          '12-846 12-859 12-861', '风风火火叩山门，拜帖未呈先催文。'),
        end('随身带了家五金店', 13,
          '钳子、锤子、螺丝刀，件件锃亮。你正要解释，媒人说的是金首饰，1哥已经把五金店的招牌挂起来了。|这趟提亲带来的金子一件没见着，修门配锁的生意倒接了三桩。',
          'yang-8 yang-9 yang-11', '三金五金费思量，匣子一翻便开张。'),
        end('两只钳子会横行', 13,
          '醋碟才摆上，那两只钳子就从箱里横着走了出来。原来是只梭子蟹。1哥提起笔，把礼单改成了菜单。|这回他不问随份子的两位去哪儿了。他有件更要紧的事，得先问问羊羊爱不爱吃。',
          'yang-11 yang-12 yang-13', '谁言匣里尽黄金，双螯横走试芳心。')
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
        <em>${state.seen.length} / ${book.endings.length} 局　 <strong>${state.path ? '续读第' + hanNumber(state.path.length + 1) + '折' : '开始读'} →</strong></em>
      </span></button>`;
  }

  function collection(i, state) {
    const book = books[i];
    return `<div class="rxStamps" aria-label="${book.title}结局册">` +
      book.endings.map((item, j) => state.seen.includes(j + 1)
        ? `<button data-rx-review="${i}-${j + 1}"><i>${hanNumber(j + 1)}</i>${item.title}</button>`
        : `<span><i>${hanNumber(j + 1)}</i>未解锁</span>`).join('') + '</div>';
  }

  function catalog(saves) {
    const sum = saves.reduce((n, v) => n + v.seen.length, 0);
    const all = sum === total;
    return `<header class="rxPreface">
      <div><small>五境异闻　·　宗门演义</small>
      <h2>一念两途，落笔成缘</h2></div>
      <button data-rx-ledger class="rxCount"><b>${sum} <small>/ ${total}</small></b>${all ? '全部集齐' : '看结局册'} ↓</button>
      <p>挑一卷，替故事里的人拿个主意。每到岔路，选法不同，结局也不同。想知道这出戏从哪儿来，翻开折末的原笺便知。</p>
    </header>
    <div class="rxTiles">${books.map((_, i) => shelf(i, saves[i])).join('')}</div>
    <section class="rxLedger" tabindex="-1">
      <h3>${all ? '五境题遍，授君「掌缘使」' : '结局册'}　<small>${sum} / ${total}</small></h3>
      <p>${all ? '五个故事你都试遍了。要不再替杰哥送一杯咖啡，看看这次能不能瞒过牛姐？' : '自己走完一条线，就能点亮一个结局，随时重读。打开别人分享的结局不会计入进度。'}</p>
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
      <summary>原笺 <small>${lines.length} 句 · 附时间与出处</small></summary><ol>${lines.join('')}</ol>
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
    const branch = i === 3 && path ? (path.startsWith('0') ? '阿绿下令' : 'CS哥改字') : book.cast;
    const plate = i === 3 && path.startsWith('1') ? 7 : book.plate;
    const trail = Array.from(path, (choice, j) => book.steps[path.slice(0, j)].choices[+choice]);
    const steps = depth(book);
    const room = archive.heroines[i];
    const badge = ending ? `${preview ? '分享预览' : '结局'} · ${hanNumber(ending)}` : '第' + hanNumber(path.length + 1) + '折';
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
          ${path ? `<p class="rxLast">${ending ? '此路所选　' + trail.join(' → ') : '上一步　' + trail[trail.length - 1]}</p>` : ''}
          ${item.body.split('|').map(t=>`<p>${t}</p>`).join('')}
          ${ending ? `<div class="rxPoem">${item.poem.replace('，','，<br>')}</div>
          <span class="rxGet">${preview ? '这是分享预览。自己选到这个结局，才能点亮它。' : '已收进结局册　·　' + state.seen.length + ' / ' + book.endings.length}</span>` : choices(book,state,path,item)}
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
    openPane((index < 0 ? JMAlbums.navigation('romance') : '') + '<div class="jmPlay jmRomance">' + content +
      '<p class="rxNote">' + (transient ? '这次进度只保存在当前页面，刷新后会重来。' : '进度只存于本机。') +
      '　原笺照录，故事为演义。</p></div>', '情缘番外', replace, route);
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
