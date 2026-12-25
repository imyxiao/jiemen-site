// 所有译句都在浏览器中拼成。只从公开选录读原话和评语，草稿不进地址、存储。
(() => {
  'use strict';
  // 序号用于分享，既有条目不重排。四行依次为嘴硬、深情、隐身、小狗。
  // 分隔号前是例句的专属改写；用户另有措辞时保留原句，以免丢掉人名、时间、语气和否定词。
  const pieces = [
    [
      '我想你了', /想[了着念]?你|想念|想见|没见到|想某个|想姐姐|想英|想她|好想|好久不见/, '0-115379',
      '我想你了。怕你笑我，只好先说你嗓子不对劲。可我连你声音变了一点点都听得出来，这不也露馅了吗？',
      '你昨天那点鼻音好了没？｜没想你。我练习生出身，听见一个音没收好，得惦记一宿。',
      '我今天运气好得很。｜刚想起某个人，耳机里就有她的声音了。',
      '隐身挂了二十三个钟头。｜还差一个钟头就满一天了。想跟你说句话，全勤不要了。',
      '本来想忍到你开播。｜尾巴先听见你的开场曲，把水杯扫下去了。汪。'
    ],
    [
      '早点睡，晚安', /早[些点]?睡|睡觉|晚安|休息|熬夜|失眠|眯一|下播|困了|睡吧/, '0-411',
      '别硬撑了。你担心的事情明天再说，今晚先睡个好觉。',
      '晚安就说一遍啊。｜底下那句晚安是替明天的我说的。万一明天你肯早睡呢。',
      '今夜的事，明早再想。｜你只管把眼睛闭上，没看完的月亮，我替你看。',
      '你先下播，我也睡了。｜怎么还剩一个人？等我把今天这句晚安再听一遍，马上就走。',
      '主人晚安。｜三声汪只发两声，剩一声含着，怕你刚睡着。'
    ],
    [
      '对不起，又惹你生气了', /对不[起住]|道歉|抱歉|我错|惹.{0,6}气|别生气|原谅|消气|认错|赔罪|别气/, '0-372',
      '我又惹你生气了。想哄你，又想让你自己猜到是谁在哄。',
      '牛姐，还是老样子，送一杯过去。｜今天能不能只在杯子上写个「又」？她认得。',
      '昨晚那句话，我想收回来。｜咖啡凉了可以再点，你难过的那一小会儿，拿什么赔啊。',
      '麻烦做一杯匿名的。｜取餐码别再用我生日了。上回她看一眼，连我错在哪儿都想起来了。',
      '这回是我不对。｜咖啡放门口了，小狗也在门口。你先拿咖啡，小狗可以等。'
    ],
    [
      '给你点杯咖啡吧', /咖啡|奶茶|拿铁|美式|喝点|点杯|饮料|果茶|瑞幸|星巴克/, '0-96',
      '想请你喝一杯，还想提前把下次见面的由头定下来。一来一往，别一次结清。',
      '我请你喝咖啡，你请我喝奶茶。｜对，得分两天请。一天结清，明天拿什么开口？',
      '今天的咖啡我请。｜店员问留谁的名字。我说留你的，想听你隔着人群应一声「在」。',
      '那杯是我点的，别念名字。｜我隐身来的。牛姐，下次杯套上能不能也替我开一下隐身？',
      '咖啡到了，记得取。｜杯套有点皱，店里给了两个提手，小狗只有一张嘴。'
    ],
    [
      '记得好好吃饭', /饭|吃|饿|外卖|排骨|面条|宵夜|夜宵|早餐|晚餐|午餐|火锅|烧烤|烤肉/, 'jm1-20261218182021',
      '隔着屏幕没法同桌，那就点你吃的那道菜，算是一起吃了。',
      '你先吃，我一点都不饿。｜哪家点的？我查查糖醋排骨的市场价。地址怎么填来着？',
      '记得按时吃饭啊。｜同一家店送不到我这儿，同一道菜倒是能点。今天也算同桌了。',
      '你慢慢吃，我去眯半小时。｜外卖问我门牌号，我顺手把你房间号报了。',
      '主人先吃，别给我留。｜排骨我自己点。你把盘子往镜头前挪两寸，馋一下我就行。'
    ],
    [
      '今天累了就歇一歇', /累|辛苦|加班|好烦|压力|忙坏|忙完|歇|太忙|下班|上班|工作|打工/, '0-1736',
      '看你一直绷着，想给你找个借口停一停，哪怕就看一眼窗外。',
      '停一下，镜头反过来。｜我看风景。你趁这会儿歇一歇，省得人家说我心疼你。',
      '今天走到这儿就很好了。｜山不会跑，明天你想出发，我还在这个路口。',
      '你歇会儿，我给你看着。｜别人来了我就打字说你忙。坏了，第一位客人就把我隐身破了。',
      '主人辛苦了，手放下来。｜正好放我头上。你歇手，我蹭两下，谁也没吃亏。'
    ],
    [
      '下雨了，出门记得带伞', /雨|带伞|打伞|天气|降温|多穿|别着凉|风大|刮风|冷|下雪|外套|保暖|穿厚/, '0-491',
      '我穿得够，别惦记我。临走连气温都交代了，就怕你多担心一会儿。',
      '你那边下雨了，伞拿上。｜天气软件自己跳过去的。我也不知道它怎么管你那儿叫「家」。',
      '下雨了，出门别忘了伞。｜我这儿天还晴着，倒是你那一小片云，让我先听见了雨。',
      '出门带伞，我隐身了。｜伞沿一直朝你那边歪？风的问题。我左边袖子本来就湿。',
      '今天出门得带伞。｜一只手撑伞，一只手牵我。你看，小狗连位置都替你算好了。'
    ],
    [
      '我先走了', /先走|走了|走啦|走咯|告辞|拜拜|回见|再见|明天见|回头见|撤了|溜了|下了|晚点聊/, '0-145',
      '我还想等你说一句「再坐会儿」。这场告辞，先从嘴上开始。',
      '该走了，这回真走。｜刚才回来了一趟，怕你喊我留下，我走太快没听见。',
      '我先走啦。｜你说了句明天见，我就想把今天剩下的几个钟头都借给明天。',
      '我下了啊，头像已经灰了。｜要是等会儿又有人回你，那就是我打字比我人走得慢。',
      '主人，我走了。｜你别喊我名字啊。门槛不高，尾巴已经在这儿绊了三回了。'
    ],
    [
      '我一直都在', /我在|还在|都在|一直在|在线|隐身|潜水|没走|陪你|陪着|守着|等你|等我|等一下|等会|等下/, '0-554',
      '我想悄悄陪你。你一眼就认出来，我又有点高兴。',
      '我在啊，刚来。｜前面那首歌第二遍副歌忘词的事，我听人说的。',
      '我一直在。｜不一定每句话都接得上。你忽然不说话的那一会儿，也有人陪。',
      '你怎么又知道我在？｜我上回只打了一个空格。你连我不说话的口音都认得？',
      '我在，没跑。｜隐身只能藏住头像，右下角那条尾巴，麻烦房管帮忙按一按。'
    ],
    [
      '别难过了，开心一点', /难过|伤心|不开心|开心|叹气|心情|烦恼|委屈|哭|不高兴|快乐|笑一个|笑了|高兴点|别怕|没事的/, '0-118922',
      '你要是能笑一笑，今天这场玩笑就算开对了，拿我开也行。',
      '不许叹气了。｜非得叹的话，往我这边叹。正好把我这点嘴硬吹散。',
      '今天不必非得开心。｜先把不开心那一半递给我吧。两个人抬，总归轻一点。',
      '你要是闷，就挑个隐身的逗一逗。｜名单上找不着我？等我一下，我自己出来排队。',
      '主人，我会个新把戏。｜我说我再也不学狗了，你笑了我就算赢。汪。'
    ],
    [
      '你今天真好看', /好看|好美|漂亮|美丽|可爱|穿搭|真美|真帅|好帅|发型|头发|迷人|好甜|心动|魅惑|笑起来|美死/, '0-56',
      '你今天也太好看了。嘴上在喊人救我，谁真来救我，我还得请他走。',
      '我好像中了魅惑，来个人驱散一下。｜先别驱。她刚换了个发型，我得看清是什么技能。',
      '你今天真好看。｜刚才还劝你把镜头转过去看风景。怪我，把风景转走了。',
      '我刚把截图键按坏了。｜本来想隐身夸你，系统问我，是否将这张设为锁屏。',
      '好看是好看。｜能不能提前说一声再笑？桌上的东西贵，我这尾巴赔不起。'
    ],
    [
      '路上慢点，到了告诉我', /到家|到[了达]|报平安|路上|赶路|飞机|行李|旅行|出差|高铁|酒店|开车|安全|慢点|小心|出门|回家|车站/, 'jm1-20261014180847',
      '想替你把出门的小事都想一遍，嘴上管这叫核对表格。',
      '路上慢点，到了吱一声。｜别误会，Excel 最后一格叫「平安到达」，空着我关不了表。',
      '慢慢来，到了告诉我。｜你在路上那几个钟头，地图上一个小点，牵着我这头一整盏灯。',
      '到了给我丢个句号就行。｜我隐身等，省得你觉得我催。系统提示我已刷新九十九次，你看不见吧？',
      '出门慢点，到了叫我。｜袜子带了二十双，小狗只有一只。你看看哪个箱子还能匀点地方。'
    ],
    [
      '加油，我支持你', /加油|支持|努力|考试|一定[能行]|相信你|你可以|打气|冲呀|冲啊|坚持|从头再来|重来|比赛|第一名|上岸|顺利|打赢/, '0-119512',
      '你往前跑，我在后面给你打气。跑慢了也没关系。',
      '放手去做，我可没偏心。｜裁判问我支持几号。我说她还没抽，你等会儿。',
      '你往前跑，我给你加油。｜跑第一我在终点接你，想从头再来，我就把花带回起点。',
      '我隐身给你打气。｜全场都喊了一遍就停了，怎么还有回声？哦，我这边没停。',
      '主人往前冲。｜加油喊成汪了也别笑。四条腿里，已经有两条在给你鼓掌了。'
    ],
    [
      '想听你唱首歌', /唱|跳舞|听歌|歌单|音乐|绿钻|周杰伦|练习生|点歌|单曲|舞台|跳一|声音|好听|哼一/, 'jm1-20261222144624',
      '想和你听同一首歌。找曲、借绿钻都行，再聊一会儿就好。',
      '随便唱两句就行，我听听音准。｜我练习生出身，规矩多。副歌得听三遍，晚安得清唱。',
      '想听你唱首歌。｜我把原唱听到会背了。你漏了半句，倒成了我最爱听的版本。',
      '我在后台听，别报我名字。｜绿钻可以借你。那个叫「她随口哼的」的歌单，麻烦别点开。',
      '主人，起个调吧。｜我只负责最后三个和声。汪、汪、汪。头一声没跟上，再来一遍？'
    ],
    [
      '生日快乐', /生日快乐|生[日辰]|诞辰|生快|新年|跨年|节日|祝福|许愿|纪念日|过节|过年|中秋|情人节|恭喜|祝你/, 'jm1-20261125235430',
      '想让你在乎的人也看一眼，有这么多人惦记着你呢。',
      '生日快乐，刚好卡在零点。｜谁调闹钟了？我在研究宇宙，地球刚好转到你生日。',
      '生日快乐呀。｜愿你明年数蜡烛，多一支。数陪你吹蜡烛的人，一个也不少。',
      '生日快乐，我就不占前排了。｜合影边上留个空吧。以后你指着那儿说，那年他也来了。',
      '主人生日快乐。｜许愿的时候先把小狗耳朵捂上。不然我听见了，会抢在老天爷前头去办。'
    ],
    [
      '你放心，我来帮你', /放心|帮你|担心|别急|保房|火力|保护|替你|护着|喷子|别管|骂你|我来|交给我|撑腰|护短|帮忙|处理|别慌/, '0-118845',
      '我能替你接几句就接几句，只要他们笑的时候，你能松口气。',
      '你别操心了，交给我。｜刚才大伙儿说得太齐，我去挨两句，给他们换个话头。',
      '你放心，咱俩分一分。｜好听的那一半留给你，不好听的那一半，我开大点音量接。',
      '本来打算隐身到明天的。｜刚才看见有人说你。等我一下，得先把名字亮出来，才好让他们冲我来。',
      '主人你歇着，我去门口。｜我平常叫得轻是怕吵着你。你听听，这回是不是很有底气。汪！'
    ],
    [
      '谢谢你，辛苦啦', /谢谢|感谢|多谢|谢啦|有你真好|辛苦啦|麻烦你|辛苦你|感激|感恩/, '0-37',
      '能替你出这点力，我还挺乐意。嘴上说吃亏，自己先乐了。',
      '谢谢啊，这个人情我记下了。｜别急着说两清。我那本账第一页就这几个字，翻篇了还怎么看。',
      '今天多亏你了。｜那会儿我正愁没运气，原来都攒到这一刻，让我碰上了你。',
      '偷偷说句谢谢。｜刚才隐身谢了三遍，才想起来你听不见。那我再当面说一遍。',
      '谢谢主人。｜要不你下回再帮我个小忙？把手伸过来。对，就放头顶上，揉两下。'
    ],
    [
      '我喜欢你', /喜欢|爱你|爱上|心上人|在乎|表白|告白|心里有|好感|情书|缘分|心意|我爱|心疼|在一起|遇见你|遇到你/, '0-223',
      '我喜欢你。绕了这么大一圈，是想听你问一句「某个人是谁」。',
      '有个人我挺喜欢的。｜你别回头。我好不容易才把话说到这儿，你一笑，我又得从运气讲起。',
      '遇见你那天，我就动心了。｜后来每逢手气不好，我还挺得意。这么久了，那天借来的好运气，还没还清呢。',
      '喜欢你这件事，我也开了隐身。｜可惜能藏住落款，藏不住你叫我时那一声「哎」。',
      '我挺喜欢你的。｜教小狗装死那招，你能不能换个人试？一听见你笑，我就活了。'
    ],
    [
      '你在干嘛呢', /干[嘛吗啥]|干什么|做什么|在吗|在不在|忙吗|忙啥|有空|来吗|忙不忙|上线|开播|哈[喽啰]|你好|早安|早上好|早呀|回我|消息|聊聊|说句话|hi\b|hello\b/i, '0-119499',
      '想找你说句话，又怕显得太闲，就给自己安了份研究宇宙的差事。',
      '你现在忙什么呢？｜我在研究宇宙。主要研究同一个地球上，你那一分钟为什么比我这儿长。',
      '在忙吗？｜我今天攒了件很小的事，跟谁说都嫌小，留到你来就刚刚好。',
      '在吗？刚顺路来看看。｜你问我一天顺几趟？等会儿，我把访客记录关一下。',
      '主人，有空吗？｜路过门口，不敲门了。你要是听见动静，那是尾巴在替我敲。'
    ],
    [
      '别念出来，给我留点面子', /别念|面子|尴尬|害羞|撤回|丢人|不好意思|串|开玩笑|社死|别笑|脸红|保密|秘密|截图|录屏|不要念|别说出去|发群|弹幕|别读/, 'jm1-20261221183011',
      '想让你一个人看见，没想让你给整间屋子朗诵，还带感情。',
      '你看就行，别读出来。｜尤其括号里那个「试探」，我写的时候没加重音！',
      '这句留给你一个人看吧。｜我藏了半天的那点心思，经你一念，满屋子都替我脸红。',
      '别念了，我隐身还来得及吗？｜房管说来得及。下一句他说，回放已经有人剪好了。',
      '主人，后半句别念。｜我自己汪是一回事。你替我汪，楼下三只狗都以为我出息了。'
    ],
    [
      '睡不着？讲个故事给你听', /讲个故事|睡前故事|哄睡|哄你睡|睡不着|数绵羊|数羊/, '18-18103',
      '糯糯睡着了没？等不到回答，苏州哥就讲个梦里才听得懂的故事。连袜子都得起来干活了。',
      '没哄你睡，我在查一桩悬案。｜一只袜子去给橘子数票了。另一只呢？你翻个身看看。',
      '给你讲个很短的故事。｜从前有个人，等到你睡着了才肯睡。后来呢？后来他悄悄把灯关了。',
      '今晚隐身讲故事。｜你只管睡。要是梦里有双拖鞋踮着脚走过，那就是我。',
      '数羊睡不着？换个法子。｜我去把羊赶回来，你听小狗的脚步声。慢慢走，等你先睡。'
    ],
    [
      '在这儿也能讲杰学吗', /讲杰学|谈杰学|搞杰学|开讲了|传授杰学|开个班/, '19-20226',
      '帅宝想在徐不快乐这儿也讲两句杰学。先打听一句，这堂课能讲到下课吗？',
      '杰学？只听过一点。｜扇子借你看看。正面是目录，背面那一百八十行是随手记的。',
      '讲杰学，先学说晚安。｜学会了就早点回去。至于舍不得走，留到明晚再讲。',
      '先问一句，这里能讲杰学吗？｜能讲我就出来。不能讲，劳烦把帘子拉上，咱们小点声。',
      '主人，今天借这里讲一堂杰学。｜旁的课要带书，这堂带耳朵。第一声我示范，后两声一起。'
    ],
    [
      '过来坐坐，人多热闹', /人多热闹|来坐坐|聊聊天|凑个热闹|热闹点|一起聊/, 'jm21-20261225000202',
      '在小冉这儿，隐灾哥给爱哥留了个座。平日点名像要审案，这回是想听他讲两句。',
      '空着也是空着，过来坐吧。｜这凳子上的茶是谁倒的？反正我只换过两次热水。',
      '来坐坐吧。｜大家笑到一半，总觉得少了点什么。刚才有人学你接了一句，这才想起来，少了你。',
      '听说这儿没人看得到我。｜你来坐坐。那张看起来空着的凳子，麻烦往旁边挪一张。',
      '门口那位快进来。｜我本来在凳子上给你占座。刚拍了两下，没收住爪，凳子归你，木匠归我。'
    ],
    [
      '能摸摸我的下巴吗', /摸下巴|摸摸我的下巴|摸摸头|摸头|挠下巴|蹭蹭/, 'jm22-20261223213724',
      '隐灾哥问小猫是不是想蹭蹭。充电宝想了四十二秒，跟小冉说清楚了，要摸下巴。',
      '也没多想让你摸。｜就是下巴正好路过你的手，迷路了，又路过一回。',
      '可以摸摸我的下巴吗？｜今天的事有点多，等你伸手这一小会儿，倒觉得整天都很好。',
      '看不见我也没事。｜手往左一点，再往下一点。对，听见呼噜声的地方就对了。',
      '主人，摸下巴这堂课我也报了名。｜前排那只猫说小狗不能来。我刚学会喵，麻烦再验一次。'
    ]
  ].filter(([, , id]) => Object.hasOwn(archive.idx, id));

  // 递进三式借用不同原笺的说话方式。来稿超出例句情境时，改用这些能独立接话的句式。
  const schools = [
    ['嘴硬派', '辩', [
      ['0-110076', '练习生那会儿我都没练这么勤。', '就这几个字，我对着发送键排练了一晚上。'],
      ['0-119499', '别多想，我在研究宇宙。', '打这行字的时候，地球又转了一点。怎么还没转到你回我消息啊。'],
      ['0-1077', '从今天起，温柔模式关了啊。', '……刚才那句你小点声念，我好不容易才立住的人设。'],
      ['jm1-20261221183011', '给你发句话，千万别念。', '你怎么连我在输入框里删掉的语气都念出来了？']
    ]],
    ['深情派', '念', [
      ['0-1525', '落款就先免了吧。', '我在意的是你看到这句话的那一刻，嘴角有没有往上抬那么一点点。'],
      ['0-223', '我这人平常手气差，只有发给某个人的这句，想抽个上上签。', '不求签上写别的。你在下面回一个「嗯」，就算灵了。'],
      ['0-1203', '你把镜头转过去，看一会儿风景，我才好说。', '好了，转回来吧。我也想看看我的风景。'],
      ['0-110961', '今天在输入框里写了好长一段，最后只留这么一句。', '删掉的那些，照老规矩，统一译成三个字。']
    ]],
    ['隐身派', '隐', [
      ['0-111946', '先把贵宾席藏起来。', '我都隐身了，怎么你一念到这句，前排还是有人答了声「到」？'],
      ['0-554', '先说好，今天是匿名来信。', '怎么又认出来了？我都特意把中间那两个空格删了。'],
      ['0-103673', '隐身二十三小时五十九分。最后一分钟，借我说句话。', '好，明天的全勤也不要了。等个回音。'],
      ['0-197', '我隐身出去一趟，临走放一句在这儿。', '你念到这句的时候记得停一停。嗯，我在。']
    ]],
    ['小狗派', '汪', [
      ['0-90', '主人，小狗今天学会说人话了。', '这一句练得最好。再往后就只剩三个字了。汪汪汪。'],
      ['0-1582', '主人，借你耳朵用一下（试探', '没听清？那我凑近一点。尾巴你帮忙按住，太响。'],
      ['0-364', '右下角那只小狗有话要说。', '话带到了。小狗还不走，说是快递要本人摸头签收。'],
      ['0-419', '诸位爱拿我打趣，容我亲自补上一笔。', '后面三声汪是我自己加的，别记在主人账上。汪汪汪。']
    ]]
  ];
  const sample = (s) => s.replace(/[。！，、,.!\s]/g, '');
  const lesson = (text) => {
    const word = sample(text);
    const exact = pieces.findIndex(([v]) => sample(v) === word);
    if (exact >= 0) return exact;
    const compact = norm(text).replace(/\s/g, '');
    // 长句取最明确的一处，例如「告诉你一个秘密，明天生日快乐」优先用「生日快乐」的情境。
    let found = -1, weight = 0;
    pieces.forEach(([, re], i) => {
      const hit = re.exec(compact)?.[0];
      if (hit && hit.length > weight) {
        weight = hit.length;
        found = i;
      }
    });
    return found;
  };
  const finish = (s) => /[。．.!…！？?~～」”）)\p{Extended_Pictographic}\uFE0F]$/u.test(s)
    ? s : s + (/(吗|么|嘛|哪|呢|咋|谁|干啥|好不好|在不在|怎么样)$/.test(s) ? '？' : '。');
  function translate(text, style, turn) {
    const line = finish(text);
    if (/不想|不爱|不喜欢|不需要|不愿|不再|拒绝|别再|别联系|别打扰|不要再|别来找/.test(text)) {
      // 否定和谢绝照原意落笔，不往「嘴硬」上反解。
      const lines = [
        ['0-145', '这句说完，真走了。', '这几个字不用反着听。', '最后一句，没留括号。', '这回说清楚了，收笔。'],
        ['0-29', '照自己的心意说，也照自己的心意走。', '不必为了谁，把自己的话改了。', '有些话说到这里，分寸就正好。', '风景各自看，路也各自走。'],
        ['0-800', '这回不隐身，明明白白说。', '这句放在明处，不藏着说了。', '头像可以灰，这句得亮着。', '关掉隐身，只为把这句说清楚。'],
        ['0-364', '尾巴收好，今天不卖乖。', '小狗说完就去门外，不挠门。', '小狗退到右下角，这句话留在正中间。', '这一句，连小狗都知道得认真听。']
      ][style];
      return { text: line + '\n' + lines[1 + turn], ref: lines[0] };
    }
    const scene = pieces[lesson(text)];
    if (scene && !turn) {
      const [intro, tail] = scene[4 + style].split('｜');
      return { text: (sample(text) === sample(scene[0]) ? intro : line) + '\n' + tail, ref: scene[2] };
    }
    const [ref, head, tail] = schools[style][2][turn];
    return { text: head + '\n' + line + '\n' + tail, ref };
  }
  function source(id) {
    return Object.hasOwn(archive.idx, id) ? getRef(id) : null;
  }
  const sealArt =
    '<svg class="jtMountains" viewBox="0 0 290 92" fill="currentColor" aria-hidden="true">' +
    '<circle cx="215" cy="32" r="22" fill="#bc5733" opacity=".55"/>' +
    '<path opacity=".55" d="M0 92 56 73 83 72 119 50 125 56 134 50 152 60 196 33 211 50 226 57 237 46 252 58 263 54 290 66V92Z"/>' +
    '<path d="M36 92 104 80 145 65 151 66 178 57 201 70 213 68 228 74 275 42 290 49V92Z"/>' +
    '<path stroke="currentColor" stroke-width="1.5" fill="none" d="M117 35q9-1 14 4 2-7 12-9m10-14q5 1 9 5 4-5 10-6m-84 34q6 0 10 4 1-4 7-6"/>' +
    '</svg>';
  const buttons = (labels, attr) => labels.map((label, i) =>
    '<button type="button" data-jt-' + attr + '="' + i + '">' + label + '</button>').join('');
  function markup() {
    return '<section class="jmPlay jmTranslate" aria-label="杰语翻译器">' +
      '<div class="jtTop"><strong>一笺两读</strong><div role="group" aria-label="翻译方向">' +
      buttons(['人话 → 杰语', '杰语 → 人话'], 'mode') + '</div></div>' +
      '<div class="jtTools"><select aria-label="挑选例句"></select>' +
      '<button type="button" data-jt-random>抽一句</button><button type="button" data-jt-clear>自己写</button></div>' +
      '<div class="jtWriting"><textarea rows="2" maxlength="160" aria-label="写一句心里话" spellcheck="false" autocomplete="off" autocorrect="off" placeholder="写一句心里话，边写边译…"></textarea>' +
      '<div class="jtHint"><span>边写边译，分享时不带你的原文</span><small></small></div></div>' +
      '<div class="jtStyles" role="group" aria-label="杰语流派">' + buttons(schools.map(([name]) => name), 'style') + '</div>' +
      '<div class="jtReading" hidden><small></small><blockquote></blockquote></div>' +
      '<article class="jtPaper" aria-live="polite" aria-atomic="true">' + sealArt + '<div class="jtInk"></div></article>' +
      '<div class="jtActions"><button class="jpBtn" type="button" data-jt-again></button>' +
      '<button class="jpBtn primary" type="button" data-jt-copy>' + icon('copy') + '复制译文</button></div>' +
      '<div class="jtSource"><div class="jtRecord"><b></b><button type="button" data-jt-original>读原笺 ' +
      icon('arrow') + '</button></div><blockquote></blockquote><div class="jtGloss"></div></div></section>';
  }
  function open(key = 'translate') {
    const route = /^translate(?:-([1-9]\d{0,2}))?$/.exec(key);
    if (!route) return false;
    const id = route[1] ? Number(route[1]) : 1;
    let reverse = id > 100;
    let n = id - (reverse ? 101 : 1);
    if (!pieces[n]) return false;
    focusId = -1;
    openPane(markup(), '杰语翻译器', false, key);
    const root = inner.querySelector('.jmTranslate');
    const find = (s) => root.querySelector(s);
    const draft = find('textarea');
    const picker = find('select');
    const again = find('[data-jt-again]');
    const copy = find('[data-jt-copy]');
    const src = find('.jtSource');
    const ink = find('.jtInk');
    let style = 0, turn = 0, current, example = n, activeKey = key;
    draft.value = pieces[n][0];
    function mark() {
      const next = reverse ? 'translate-' + (101 + n) : example < 0 ? 'translate' : 'translate-' + (1 + example);
      if (activeKey !== next) {
        activeKey = next;
        window.JMNav?.panel(next, true);
      }
    }
    function render(typing = false) {
      ink.classList.toggle('jtTyping', typing);
      const [, , ref, meaning] = pieces[n];
      const line = draft.value.trim();
      current = reverse ? { text: meaning, ref } : line ? translate(line, style, turn) : null;
      const q = current && source(current.ref);
      root.querySelectorAll('[data-jt-style]').forEach((b) =>
        b.setAttribute('aria-pressed', String(+b.dataset.jtStyle === style)));
      find('.jtHint small').textContent = draft.value.length + ' / ' + draft.maxLength;
      const clear = find('[data-jt-clear]');
      clear.textContent = example >= 0 ? '自己写' : '清空';
      clear.title = example >= 0 ? '清空例句，写自己的话' : '清空输入';
      again.disabled = copy.disabled = !current;
      again.textContent = reverse ? '下一句原话' : '换个说法';
      src.hidden = !q;
      if (!current) {
        ink.innerHTML = '<p class="jtEmpty">写句心里话，或抽一句试试。四派各有说法。</p>';
        return;
      }
      const [name, stamp] = schools[style];
      const tag = reverse ? '观微试解' : name + ' · 仿写';
      ink.innerHTML = '<b aria-hidden="true">' + (reverse ? '解' : stamp) + '</b><small>' + tag + '</small><p dir="auto"></p>';
      ink.querySelector('p').textContent = current.text;
      if (!q) return;
      const label = q.p.title + '原话';
      find('.jtReading small').textContent = label;
      find('.jtReading blockquote').textContent = reverse ? q.m : '';
      find('.jtRecord b').textContent = (reverse ? '' : '仿自') + label + ' · ' + q.r + ' · ' + q.t.slice(5, 10);
      // 搜杰语只收祖师原笺。同门的原话、时辰与批语在各自小传里。
      find('[data-jt-original]').firstChild.textContent = q.p.i ? '访' + q.p.title + ' ' : '读原笺 ';
      find('.jtSource blockquote').textContent = reverse ? '' : q.m;
      find('.jtSource blockquote').hidden = reverse;
      const note = q.gloss?.note || window.JMQuotes?.top(q)?.note;
      find('.jtGloss').textContent = note ? '观微批曰　' + note : '';
      find('.jtGloss').hidden = !note;
    }
    function refreshMode() {
      root.querySelectorAll('[data-jt-mode]').forEach((b) =>
        b.setAttribute('aria-pressed', String(+b.dataset.jtMode === +reverse)));
      find('.jtReading').hidden = !reverse;
      for (const e of root.querySelectorAll('.jtWriting,.jtStyles,[data-jt-clear]')) e.hidden = reverse;
      picker.innerHTML = '<option value="">挑' + (reverse ? '原话' : '例句') + ' · ' + pieces.length + ' 则</option>' +
        pieces.map(([s, , id], i) => {
          const text = reverse ? source(id)?.m || s : s;
          return '<option value="' + i + '">' + (i + 1) + '　' + esc(text) + '</option>';
        }).join('');
      render();
    }
    function choose(index) {
      n = index;
      turn = 0;
      if (!reverse) {
        example = n;
        draft.value = pieces[n][0];
      }
      picker.value = '';
      mark();
      render();
    }
    function onDraft() {
      example = -1;
      turn = 0;
      mark();
      render(true);
    }
    function nextTurn() {
      if (reverse) return choose((n + 1) % pieces.length);
      if (!draft.value.trim()) return;
      turn = (turn + 1) % 4;
      render();
    }
    picker.addEventListener('change', () => {
      if (picker.value !== '') choose(+picker.value);
    });
    draft.addEventListener('input', onDraft);
    draft.addEventListener('keydown', (e) => {
      if (!e.isComposing && e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        nextTurn();
      }
    });
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      const d = b.dataset;
      if ('jtMode' in d && +d.jtMode !== +reverse) {
        reverse = !reverse;
        if (reverse) {
          const exact = pieces.findIndex(([, , id]) => sample(source(id)?.m || '') === sample(draft.value));
          const found = lesson(draft.value);
          n = exact >= 0 ? exact : found >= 0 ? found : n;
        } else if (example >= 0) {
          n = example;
        }
        mark();
        refreshMode();
      } else if ('jtRandom' in d) {
        choose((n + 1 + Math.floor(Math.random() * (pieces.length - 1))) % pieces.length);
      } else if ('jtClear' in d) {
        draft.value = '';
        onDraft();
        draft.focus({ preventScroll: true });
      } else if ('jtStyle' in d) {
        style = +d.jtStyle;
        turn = 0;
        render();
      } else if ('jtAgain' in d) nextTurn();
      else if ('jtCopy' in d && current) window.JMFun.copy(current.text, b);
      else if ('jtOriginal' in d && current) {
        const q = source(current.ref);
        if (q?.p.i) profile(q.p.i);
        else if (q) window.JMQuotes.open(current.ref);
      }
    });
    refreshMode();
    return true;
  }
  window.JMTranslate = { open, count: pieces.length };
})();
