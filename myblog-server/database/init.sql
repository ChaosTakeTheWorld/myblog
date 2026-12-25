-- ============================================================
-- myblog-server 数据库初始化脚本（SQLite 3，含完整测试数据）
-- 导出时间：2026-12-25 08:13:00
-- 用法：sqlite3 数据库文件路径 < init.sql（或在 DB Browser for SQLite 中执行）
-- 注意：本脚本会先 DROP 再重建所有业务表，请勿在保留线上数据的库上执行
-- ============================================================

PRAGMA foreign_keys = OFF;
BEGIN TRANSACTION;

-- ---------- 1. 清理旧表 ----------
DROP TABLE IF EXISTS "session";
DROP TABLE IF EXISTS "article_reaction";
DROP TABLE IF EXISTS "tb_message";
DROP TABLE IF EXISTS "picture";
DROP TABLE IF EXISTS "link";
DROP TABLE IF EXISTS "message";
DROP TABLE IF EXISTS "replay";
DROP TABLE IF EXISTS "news";
DROP TABLE IF EXISTS "category";
DROP TABLE IF EXISTS "admin";
DROP TABLE IF EXISTS "blog";

-- ---------- 2. 创建数据表 ----------
CREATE TABLE  blog (
  BlogID      INTEGER PRIMARY KEY AUTOINCREMENT,
  UserName    TEXT    NOT NULL UNIQUE,
  PassWord    TEXT    NOT NULL,
  ReallyName  TEXT    DEFAULT '',
  Sex         TEXT    NOT NULL DEFAULT '男',
  Birthday    TEXT    DEFAULT '',
  Address     TEXT    DEFAULT '',
  PostCode    TEXT    DEFAULT '',
  Subject     TEXT    DEFAULT '',
  Email       TEXT    DEFAULT '',
  HomePhone   TEXT    DEFAULT '',
  MobilePhone TEXT    DEFAULT '',
  QQ          TEXT    DEFAULT '',
  ICQ         TEXT    DEFAULT '',
  Question    TEXT    DEFAULT '',
  Answer      TEXT    DEFAULT '',
  RegTime     TEXT    NOT NULL,
  IP          TEXT    DEFAULT ''
);

CREATE TABLE  admin (
  ID         INTEGER PRIMARY KEY AUTOINCREMENT,
  UserName   TEXT    NOT NULL UNIQUE,
  PassWord   TEXT    NOT NULL,
  SuperAdmin TEXT    NOT NULL DEFAULT '0',
  QQ         TEXT    DEFAULT ''
);

CREATE TABLE  category (
  c_id   INTEGER PRIMARY KEY AUTOINCREMENT,
  c_name TEXT    NOT NULL,
  BlogID INTEGER NOT NULL REFERENCES blog(BlogID) ON DELETE CASCADE,
  UNIQUE (BlogID, c_name)
);

CREATE TABLE  news (
  n_id      INTEGER PRIMARY KEY AUTOINCREMENT,
  n_title   TEXT    NOT NULL,
  n_author  TEXT    DEFAULT '',
  n_key     TEXT    DEFAULT '',
  n_content TEXT    NOT NULL,
  n_hit     INTEGER NOT NULL DEFAULT 0,
  n_re      INTEGER NOT NULL DEFAULT 0,
  n_date    TEXT    NOT NULL,
  n_iscmd   INTEGER NOT NULL DEFAULT 0,
  c_id      INTEGER NOT NULL DEFAULT 0,
  BlogID    INTEGER NOT NULL REFERENCES blog(BlogID) ON DELETE CASCADE
);

CREATE TABLE  replay (
  r_id      INTEGER PRIMARY KEY AUTOINCREMENT,
  r_nick    TEXT    NOT NULL,
  r_title   TEXT    DEFAULT '',
  r_content TEXT    NOT NULL,
  r_date    TEXT    NOT NULL,
  n_id      INTEGER NOT NULL REFERENCES news(n_id) ON DELETE CASCADE
);

CREATE TABLE  message (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  nickname TEXT    NOT NULL,
  title    TEXT    DEFAULT '',
  homepage TEXT    DEFAULT '',
  content  TEXT    NOT NULL,
  mdate    TEXT    NOT NULL,
  hf       TEXT    NOT NULL DEFAULT ''
);

CREATE TABLE  link (
  l_id   INTEGER PRIMARY KEY AUTOINCREMENT,
  l_name TEXT    NOT NULL,
  l_url  TEXT    NOT NULL
);

CREATE TABLE  picture (
  PictureID INTEGER PRIMARY KEY AUTOINCREMENT,
  Subject   TEXT    NOT NULL,
  ImageUrl  TEXT    NOT NULL,
  BlogID    INTEGER NOT NULL REFERENCES blog(BlogID) ON DELETE CASCADE
);

CREATE TABLE  tb_message (
  MessageID   INTEGER PRIMARY KEY AUTOINCREMENT,
  FriendName  TEXT    NOT NULL,
  Sex         TEXT    NOT NULL DEFAULT '男',
  Birthday    TEXT    DEFAULT '',
  QQ          TEXT    DEFAULT '',
  Email       TEXT    DEFAULT '',
  MobilePhone TEXT    DEFAULT '',
  Address     TEXT    DEFAULT '',
  BlogID      INTEGER NOT NULL REFERENCES blog(BlogID) ON DELETE CASCADE
);

CREATE TABLE  article_reaction (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  n_id       INTEGER NOT NULL REFERENCES news(n_id) ON DELETE CASCADE,
  visitor_id TEXT    NOT NULL,
  kind       TEXT    NOT NULL CHECK (kind IN ('like', 'bookmark')),
  created_at TEXT    NOT NULL,
  UNIQUE (n_id, visitor_id, kind)
);

CREATE TABLE  session (
  sid        TEXT    PRIMARY KEY,
  userName   TEXT    NOT NULL,
  role       TEXT    NOT NULL,
  blogId     INTEGER,
  superAdmin TEXT,
  expiresAt  INTEGER NOT NULL
);

-- ---------- 3. 写入测试数据 ----------
-- blog（4 条）
INSERT INTO "blog" ("BlogID", "UserName", "PassWord", "ReallyName", "Sex", "Birthday", "Address", "PostCode", "Subject", "Email", "HomePhone", "MobilePhone", "QQ", "ICQ", "Question", "Answer", "RegTime", "IP") VALUES (1, 'mingrifdw', '$2b$10$QJvMTQIz1TnMCyYqLfDuw.iroi2hIlQ2fGsj9PNV4tS1eGbuAj.OK', '方大伟', '男', '1983-04-20', '吉林长春', '130012', '态度决定一切', 'fangdawei@mingrisoft.com', '0431-88888888', '13599999999', '34989654', '', '我的名字', '方大伟', '2009-09-12', '192.168.1.43');
INSERT INTO "blog" ("BlogID", "UserName", "PassWord", "ReallyName", "Sex", "Birthday", "Address", "PostCode", "Subject", "Email", "HomePhone", "MobilePhone", "QQ", "ICQ", "Question", "Answer", "RegTime", "IP") VALUES (2, 'wjn', '$2b$10$8E4mLgJNoOMmEzCfowjGbOTC1kMaTv4W.kiu6sSZ7ugSE9b523f3m', '王海', '男', '1992-12-12', '上海市', '200001', '唐诗', 'wjn@163.com', '021-54544545', '13687654345', '498765', '', '我的爱好', '唐诗', '2009-10-08', '192.168.1.96');
INSERT INTO "blog" ("BlogID", "UserName", "PassWord", "ReallyName", "Sex", "Birthday", "Address", "PostCode", "Subject", "Email", "HomePhone", "MobilePhone", "QQ", "ICQ", "Question", "Answer", "RegTime", "IP") VALUES (3, 'zfq', '$2b$10$4buSr2.lGEvxHuc571fcserLKfvnp7t5iqt.mZ1AUPyMDU7/UWii6', '张勤', '男', '1987-06-01', '北京市', '100001', '理财', 'zfq@sina.com', '010-68966991', '13009203042', '123456', '', '我的城市', '北京', '2009-11-03', '192.168.1.99');
INSERT INTO "blog" ("BlogID", "UserName", "PassWord", "ReallyName", "Sex", "Birthday", "Address", "PostCode", "Subject", "Email", "HomePhone", "MobilePhone", "QQ", "ICQ", "Question", "Answer", "RegTime", "IP") VALUES (4, 'hsm', '$2b$10$BYyo405nTsV/H04KBcMJZuGEdqzAd1KBPOKmUzdLWcOniiymrAAhu', '何思明', '男', '1985-08-09', '大连市', '116000', '大连', 'hsm@163.com', '0411-84445566', '13812345678', '214696969', '', '我喜欢的城市', '大连', '2009-12-01', '192.168.1.193');

-- admin（2 条）
INSERT INTO "admin" ("ID", "UserName", "PassWord", "SuperAdmin", "QQ") VALUES (1, 'admin', '$2b$10$ZPyehkhRcOurVTgn.ZYL5.IBQprQ3eAoT1JOw1qpsnqeDv2Fxxw2W', '1', '34989654');
INSERT INTO "admin" ("ID", "UserName", "PassWord", "SuperAdmin", "QQ") VALUES (2, 'mingrisoft', '$2b$10$SpD8J0fZ3rqeb6NhMi6dmOf91rptLKlvm1FZCRsGTtHNfuL9pzhRy', '0', '214696969');

-- category（8 条）
INSERT INTO "category" ("c_id", "c_name", "BlogID") VALUES (1, '心情', 1);
INSERT INTO "category" ("c_id", "c_name", "BlogID") VALUES (2, '日志', 1);
INSERT INTO "category" ("c_id", "c_name", "BlogID") VALUES (3, '网页设计', 1);
INSERT INTO "category" ("c_id", "c_name", "BlogID") VALUES (4, '怀旧', 1);
INSERT INTO "category" ("c_id", "c_name", "BlogID") VALUES (5, '财经', 3);
INSERT INTO "category" ("c_id", "c_name", "BlogID") VALUES (6, '电影', 2);
INSERT INTO "category" ("c_id", "c_name", "BlogID") VALUES (7, '大连', 4);
INSERT INTO "category" ("c_id", "c_name", "BlogID") VALUES (8, '程序设计', 1);

-- news（15 条）
INSERT INTO "news" ("n_id", "n_title", "n_author", "n_key", "n_content", "n_hit", "n_re", "n_date", "n_iscmd", "c_id", "BlogID") VALUES (1, '态度决定一切', 'mingrifdw', '态度决定一切 —— 做事之前，先把态度摆正。', '态度决定一切。这句话听起来像口号，但真正做过项目的人都知道，它说的是事实。

同样一个需求，有人拿到手先问「为什么做」，有人先问「怎么做完」。前者花半天把目标想清楚，后者花三天返工。差距不在能力，在态度。

我把这种态度拆成三条：一是对结果负责，不把问题往外推；二是对细节较真，不放过一个自己都觉得别扭的地方；三是对时间诚实，说两天就是两天，做不完提前说。

做到这三条，技术栈换成什么都不是问题。', 136, 4, '2010-02-18 09:20', 1, 1, 1);
INSERT INTO "news" ("n_id", "n_title", "n_author", "n_key", "n_content", "n_hit", "n_re", "n_date", "n_iscmd", "c_id", "BlogID") VALUES (2, '极夜的故事', 'mingrifdw', '创造力和执行力 —— 有想法的人很多，能落地的人很少。', '极夜的故事讲的是一群人在漫长黑暗里造了一盏灯。灯亮了以后大家才看清，原来每个人手里都有零件，只是没人先动手。

创造力和执行力是两件事。创造力决定你能想出多少种方案，执行力决定其中哪一个能见到明天的太阳。

我的做法很朴素：想法先写下来，写不清楚就是没想清楚；写清楚了拆成三步，今天就做第一步。哪怕第一步只是建个空文件。

大多数事情不是死于想得太少，而是死于开始得太晚。', 96, 2, '2010-02-11 20:05', 1, 4, 1);
INSERT INTO "news" ("n_id", "n_title", "n_author", "n_key", "n_content", "n_hit", "n_re", "n_date", "n_iscmd", "c_id", "BlogID") VALUES (3, '项目开发实战精通博客管理系统', 'admin', '博客管理系统 —— 从数据库设计到页面实现的完整记录。', '这个博客系统是我照着一本 ASP.NET 案例书做出来的，过程中把每一步都记了下来。

数据库一共九张表：Blog 存博主，Category 存分类，news 存文章，replay 存评论，message 存留言，link 存友情链接，Picture 存图片，tb_Message 存联系人，Admin 存系统管理员。

页面分三层：前台（首页、文章详情、留言板）、博主后台（分类、文章、评论、留言、联系人、友链、图片管理）、系统管理员后台（博主管理、管理员管理）。

回头看，最值得记的不是代码，而是我踩过的坑：URL 重写规则写错导致详情页 404、GridView 分页事件没绑定、字符串拼接 SQL 留下的注入隐患。前两个改配置就能解决，第三个必须从写法上改。', 215, 4, '2010-02-02 14:40', 1, 8, 1);
INSERT INTO "news" ("n_id", "n_title", "n_author", "n_key", "n_content", "n_hit", "n_re", "n_date", "n_iscmd", "c_id", "BlogID") VALUES (4, '顺序图的概念', '明明', '顺序图 —— 描述对象之间消息传递次序的 UML 图。', '顺序图（Sequence Diagram）是 UML 里用来描述对象之间交互次序的图。

图中横轴是参与交互的对象，纵轴代表时间的流逝，箭头指示了对象之间传递的消息。

读顺序图有三个要点：一是看生命线，竖直的虚线代表对象存在的时间段；二是看消息方向，箭头从发送方指向接收方；三是看激活条，窄矩形表示对象正在执行某个操作。

画顺序图最大的好处是能提前发现设计漏洞：如果一条消息找不到接收者，那这个职责多半还没人承担。', 87, 1, '2010-01-26 11:12', 1, 3, 1);
INSERT INTO "news" ("n_id", "n_title", "n_author", "n_key", "n_content", "n_hit", "n_re", "n_date", "n_iscmd", "c_id", "BlogID") VALUES (5, '协作图', '平平', '协作图 —— 强调对象组织结构而非时间次序的交互图。是吗？', '协作图和顺序图描述的是同一件事，区别只在侧重点：顺序图强调时间次序，协作图强调对象之间的组织结构。

在协作图里，对象是节点，消息是连线，序号标出消息的执行顺序。所以它更适合理清「谁和谁打交道」，而不适合追问「先做哪一步」。

我的习惯是先画协作图把参与者定下来，再转成顺序图排时间线。两种图互相校验，设计里的矛盾会自己浮出来。', 65, 0, '2010-01-19 16:30', 0, 3, 1);
INSERT INTO "news" ("n_id", "n_title", "n_author", "n_key", "n_content", "n_hit", "n_re", "n_date", "n_iscmd", "c_id", "BlogID") VALUES (6, '贪心的下场', 'fangdawei', '做人要安分守己 —— 贪心往往会让人失去已经拥有的东西。', '搬起石头砸自己的脚，这句话说的就是我上次做项目时干的事。

为了赶进度，我一口气接了三个需求，每个都说「很快的」。结果第一个做到一半发现依赖没到位，第二个改了两次方案，第三个直接烂尾。三个都没交好，还把原本稳的那一个拖延期了。

做人要安分守己，做项目也一样：一次做一件事，把它做完，比同时开五个头都停在半路强得多。', 152, 2, '2010-01-12 08:55', 1, 1, 1);
INSERT INTO "news" ("n_id", "n_title", "n_author", "n_key", "n_content", "n_hit", "n_re", "n_date", "n_iscmd", "c_id", "BlogID") VALUES (7, '真正厉害的鸡', 'admin', '高手从来不露声色 —— 越是厉害的人，越不需要证明自己。', '高手从来不露声色。

我见过一个同事，需求评审时几乎不发言，只在最后提了一个问题：这里的数据一致性谁来保证？后来评审重开三次，每次都是围绕这个问题。

厉害的人不需要在会议上抢话筒。他们把功夫下在会前：把方案想到能落地，把风险数清楚，把该问的问题问在关键处。

声量大不等于能力强。这是我这几年的第一条职场笔记。', 180, 2, '2010-01-05 19:22', 1, 2, 1);
INSERT INTO "news" ("n_id", "n_title", "n_author", "n_key", "n_content", "n_hit", "n_re", "n_date", "n_iscmd", "c_id", "BlogID") VALUES (8, '我的一天', '小红', '一天天 —— 记录普通一天里的琐碎与确定。', '我的一天是你的，你的一天怎么样啊？

早上七点起床，先把昨天没写完的代码提交了。上午开了两个会，中间抽空把测试跑了一遍。中午和同事吃饭，聊到他们团队在做的新东西。

下午写文档，写到一半发现思路不对，推翻重来。傍晚跑完步，回家看了两集剧。

普通的一天，没什么值得写的，但正是这些普通的日子攒成了这一整年。', 77, 2, '2009-12-28 21:40', 0, 2, 1);
INSERT INTO "news" ("n_id", "n_title", "n_author", "n_key", "n_content", "n_hit", "n_re", "n_date", "n_iscmd", "c_id", "BlogID") VALUES (9, '提醒：使用须知', '丹丹', '使用须知 —— 借阅与就诊的几条硬性规定。', '使用须知。

一、图书借阅期限为三十天，逾期按日计费。
二、珍本、特殊药品等须按规定手续审批。
三、证件不得转借他人，就诊时必须携带。
四、如遇明天的会议改期了，请以新的通知为准。

以上几条不是建议，是规定。请各位务必遵守。', 51, 0, '2009-12-21 10:15', 0, 2, 1);
INSERT INTO "news" ("n_id", "n_title", "n_author", "n_key", "n_content", "n_hit", "n_re", "n_date", "n_iscmd", "c_id", "BlogID") VALUES (10, '大连，我最喜欢的城市', 'hsm', '大连 —— 海风、有轨电车和干净的下坡路。', '大连,我最喜欢的城市。

第一次去是夏天，从火车站出来就闻到海的味道。城市不大，但街道干净，坡道多，走路像在慢慢爬一座山。

有轨电车叮叮当当开过去，车厢是旧的，木头座椅，坐上去像回到上个世纪。海边到了傍晚全是散步的人，谁也不着急。

后来又去了两次，每次都住在同一个地方。好的城市就是这样，去过还想再去。', 119, 2, '2009-12-14 17:08', 1, 7, 4);
INSERT INTO "news" ("n_id", "n_title", "n_author", "n_key", "n_content", "n_hit", "n_re", "n_date", "n_iscmd", "c_id", "BlogID") VALUES (11, '这部电影非常好看', 'wjn', '电影好看 —— 一部值得看两遍的片子。', '这部电影非常好看！

好看到什么程度：前半段我以为自己在看一部普通的悬疑片，后半段才发现前面每一个镜头都不是白给的。散场以后在路边站了五分钟才缓过来。

不剧透，只说一句：如果你喜欢那种看完需要缓一缓的电影，别错过它。', 68, 1, '2009-12-07 22:31', 0, 6, 2);
INSERT INTO "news" ("n_id", "n_title", "n_author", "n_key", "n_content", "n_hit", "n_re", "n_date", "n_iscmd", "c_id", "BlogID") VALUES (12, '你不理财，财不理你', 'zfq', '理财 —— 从记账开始，先搞清楚钱去哪了。', '你不理财，财不理你。

我理财的第一步不是买什么，而是记账。记了三个月才看清：真正花钱的地方不是我以为的大件，而是那些「才几十块」的日常。

第二步是分账户。工资到账先转出固定比例到另一个账户，剩下的才是能花的。这个动作看起来简单，但它把「省钱」变成了「看不见的钱自动存下来」。

我不理财，财不理我。这句反过来说也一样成立。', 143, 3, '2009-11-29 09:45', 1, 5, 3);
INSERT INTO "news" ("n_id", "n_title", "n_author", "n_key", "n_content", "n_hit", "n_re", "n_date", "n_iscmd", "c_id", "BlogID") VALUES (13, '今天非常大的郁闷', 'wjn', '郁闷 —— 有些情绪写下来就会轻一点。', '今天非常大的郁闷。

事情不大：一份做了两周的方案被推翻，理由是方向变了。理智上我理解，情感上还是不舒服。

晚上把这件事写下来，写完发现好受了一点。写出来的好处是，它从一团雾变成了几行字，而几行字是可以被处理的。

明天继续。', 45, 1, '2009-11-22 23:02', 0, 1, 2);
INSERT INTO "news" ("n_id", "n_title", "n_author", "n_key", "n_content", "n_hit", "n_re", "n_date", "n_iscmd", "c_id", "BlogID") VALUES (14, '天气真不错', 'zfq', '天气 —— 晴朗的日子适合出门走走。', '天气真不错。

早上推开窗就看到太阳，风不大，楼下有人在遛狗。这种天气坐在屋里写代码总觉得亏了什么。

中午果断出去走了二十分钟，什么也没干，就晒了会儿太阳。回来以后下午的效率反而更高。

好天气是免费的东西里最划算的一种。', 39, 1, '2009-11-15 12:20', 0, 1, 3);
INSERT INTO "news" ("n_id", "n_title", "n_author", "n_key", "n_content", "n_hit", "n_re", "n_date", "n_iscmd", "c_id", "BlogID") VALUES (15, '网页设计的第一课', 'mingrifdw', '网页设计 —— 先把内容组织好，再谈好看。', '网页设计的第一课不是配色，是结构。

很多人上手就调字体和阴影，结果内容一团乱，怎么调都不好看。正确的顺序是：先想清楚页面上最重要的信息是什么，把它放在视线最先落下的位置；再想清楚次要信息放哪里；最后才用样式去强化这个层级。

结构立住了，朴素的黑白灰也不会难看。结构立不住，再贵的配色也救不回来。

另外一条：不要为了效果牺牲可读性。正文对比度不够、字号小于 14px、行宽超过 40 个汉字，这些都是硬伤。', 165, 2, '2009-11-08 15:36', 1, 3, 1);

-- replay（26 条）
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (1, '开心果', '天气', '今天天气真好啦', '2010-02-19 10:12', 1);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (2, '小平', '回应标题', '我买了新房子', '2010-02-19 15:40', 1);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (3, '小科', '回应标题', '我喜欢你的文章', '2010-02-20 09:05', 1);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (4, 'mmz赞', '说的太好了', '说的太好了，态度确实决定一切。', '2010-02-14 20:18', 2);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (5, '天下第三', '踩你', '执行力这块说到点子上了。', '2010-02-15 08:30', 2);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (6, '果果', '我相信', '我相信明天会更好。', '2010-02-04 19:50', 3);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (7, 'nsw', '天气不错', '写得很实在，尤其是 SQL 注入那条。', '2010-02-05 11:26', 3);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (8, '小巧玲珑', '朋友', '人世间有你这个朋友是我的福气！！', '2010-02-06 16:02', 3);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (9, 'fandawei', '我的博客', '我的博客 very good~!', '2010-02-07 22:41', 3);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (10, '明明', '顺序图', '讲得比教材清楚。', '2010-01-27 13:15', 4);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (11, '洋洋', 'rfd', '搬起石头砸自己的脚', '2010-01-13 09:48', 6);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (12, '小科', '深有同感', '一次做一件事，说得太对了。', '2010-01-14 21:07', 6);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (13, '开心果', '高手', '声量大不等于能力强，记下了。', '2010-01-06 10:33', 7);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (14, '小红', '我的一天', '我的一天是你的，你的一天怎么样啊', '2009-12-29 08:20', 8);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (15, '红红', '我的一天', '天天都这样，普通但踏实。', '2009-12-30 20:55', 8);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (16, 'hsm', '大连', '大连确实好，海边傍晚最舒服。', '2009-12-15 18:30', 10);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (17, '小科', '同好', '我也喜欢大连的有轨电车。', '2009-12-16 09:12', 10);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (18, 'wjn', '电影', '真的好看，我看的时候也站了五分钟。', '2009-12-08 20:40', 11);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (19, 'zfq', '理财', '记账三个月，看完真的吓了一跳。', '2009-11-30 10:25', 12);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (20, '小东', '分账户', '分账户这招我也在用，确实有效。', '2009-12-01 14:18', 12);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (21, '红红', '支持', '写下来就好了，明天继续。', '2009-11-23 09:02', 13);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (22, '小科', '天气', '那天天气是真不错。', '2009-11-16 12:44', 14);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (23, '明明', '结构', '先结构后样式，这条我一直记着。', '2009-11-09 16:20', 15);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (24, '平平', '可读性', '对比度那条被我说中过好几次。', '2009-11-10 11:08', 15);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (25, '坤', '无标题', '鸡你太美', '2026-12-22 15:34', 7);
INSERT INTO "replay" ("r_id", "r_nick", "r_title", "r_content", "r_date", "n_id") VALUES (26, '测试读者', '无标题', '这是一条用于接口测试的评论内容。', '2026-12-24 22:56', 1);

-- message（10 条）
INSERT INTO "message" ("id", "nickname", "title", "homepage", "content", "mdate", "hf") VALUES (1, '小科', '留言标题', 'http://www.ming.com', '你好，博主的文章写得很实用，特来留言支持一下。', '2010-02-20 09:12', '谢谢支持，欢迎常来。');
INSERT INTO "message" ("id", "nickname", "title", "homepage", "content", "mdate", "hf") VALUES (2, '小平', '留言标题', 'http://www.ming.com', '今天天气真好，出来逛逛顺便看看你的博客。', '2010-02-19 14:36', '');
INSERT INTO "message" ("id", "nickname", "title", "homepage", "content", "mdate", "hf") VALUES (3, '洋洋', 'rfd', 'http://www.ming.com', '搬起石头砸自己的脚，说的是我自己。', '2010-02-17 20:05', '吃一堑长一智，下次先做一件。');
INSERT INTO "message" ("id", "nickname", "title", "homepage", "content", "mdate", "hf") VALUES (4, '开心果', '天气', '', '今天天气真好啦！', '2010-02-15 10:48', '');
INSERT INTO "message" ("id", "nickname", "title", "homepage", "content", "mdate", "hf") VALUES (5, 'nsw', '留言', '', '路过踩踩，博客内容不错。', '2010-02-12 16:22', '欢迎常来踩踩。');
INSERT INTO "message" ("id", "nickname", "title", "homepage", "content", "mdate", "hf") VALUES (6, '小巧玲珑', '朋友', '', '人世间有你这个朋友是我的福气！！', '2010-02-09 21:30', '我也是。');
INSERT INTO "message" ("id", "nickname", "title", "homepage", "content", "mdate", "hf") VALUES (7, 'fandawei', '我的博客', '', '我的博客 very good~!', '2010-02-06 19:15', '');
INSERT INTO "message" ("id", "nickname", "title", "homepage", "content", "mdate", "hf") VALUES (8, '果果', '我相信', '', '我相信明天会更好。', '2010-02-03 08:40', '会的。');
INSERT INTO "message" ("id", "nickname", "title", "homepage", "content", "mdate", "hf") VALUES (9, '天下第三', '踩你', '', '踩你一派胡言', '2010-01-30 13:52', '欢迎不同意见，具体说说哪一段？');
INSERT INTO "message" ("id", "nickname", "title", "homepage", "content", "mdate", "hf") VALUES (10, 'mmz赞', '说的太好了', '', '说的太好了，收藏了。', '2010-01-27 22:11', '');

-- link（5 条）
INSERT INTO "link" ("l_id", "l_name", "l_url") VALUES (1, '土豆网', 'http://www.tudou.com');
INSERT INTO "link" ("l_id", "l_name", "l_url") VALUES (2, '明日科技', 'http://www.mingrisoft.com');
INSERT INTO "link" ("l_id", "l_name", "l_url") VALUES (3, '博客园', 'https://www.cnblogs.com');
INSERT INTO "link" ("l_id", "l_name", "l_url") VALUES (4, 'MDN 文档', 'https://developer.mozilla.org');
INSERT INTO "link" ("l_id", "l_name", "l_url") VALUES (5, 'Vue 官方文档', 'https://cn.vuejs.org');

-- picture（4 条）
INSERT INTO "picture" ("PictureID", "Subject", "ImageUrl", "BlogID") VALUES (1, '大连', '00002417.jpg', 4);
INSERT INTO "picture" ("PictureID", "Subject", "ImageUrl", "BlogID") VALUES (2, '雪山', '雪山.jpg', 1);
INSERT INTO "picture" ("PictureID", "Subject", "ImageUrl", "BlogID") VALUES (3, '花朵', 'image001.jpg', 1);
INSERT INTO "picture" ("PictureID", "Subject", "ImageUrl", "BlogID") VALUES (4, 'picture', 'title.jpg.jpg', 2);

-- tb_message（5 条）
INSERT INTO "tb_message" ("MessageID", "FriendName", "Sex", "Birthday", "QQ", "Email", "MobilePhone", "Address", "BlogID") VALUES (1, '李红', '男', '1983-03-03', '323232135', 'lihong@163.com', '13555555555', '吉林长春', 1);
INSERT INTO "tb_message" ("MessageID", "FriendName", "Sex", "Birthday", "QQ", "Email", "MobilePhone", "Address", "BlogID") VALUES (2, '张耀庭', '男', '1985-08-09', '68966991', 'yaoting@sina.com', '13009203042', '长春市', 1);
INSERT INTO "tb_message" ("MessageID", "FriendName", "Sex", "Birthday", "QQ", "Email", "MobilePhone", "Address", "BlogID") VALUES (3, '王海', '男', '1992-12-12', '498765', 'wjn@163.com', '13687654345', '上海市', 2);
INSERT INTO "tb_message" ("MessageID", "FriendName", "Sex", "Birthday", "QQ", "Email", "MobilePhone", "Address", "BlogID") VALUES (4, '张勤', '女', '1987-06-01', '123456', 'zfq@sina.com', '13009203042', '北京市', 3);
INSERT INTO "tb_message" ("MessageID", "FriendName", "Sex", "Birthday", "QQ", "Email", "MobilePhone", "Address", "BlogID") VALUES (5, '何思明', '男', '1985-08-09', '214696969', 'hsm@163.com', '13812345678', '大连市', 4);

-- article_reaction（2 条）
INSERT INTO "article_reaction" ("id", "n_id", "visitor_id", "kind", "created_at") VALUES (1, 1, 'efe8527c-3464-4d7a-8c24-b301c4e02555', 'like', '2026-12-24 22:52');
INSERT INTO "article_reaction" ("id", "n_id", "visitor_id", "kind", "created_at") VALUES (2, 1, 'efe8527c-3464-4d7a-8c24-b301c4e02555', 'bookmark', '2026-12-24 22:52');

-- ---------- 4. 创建索引 ----------
CREATE INDEX  idx_news_blog_date ON news(BlogID, n_date);
CREATE INDEX  idx_news_cat       ON news(c_id);
CREATE INDEX  idx_news_cmd       ON news(n_iscmd, n_date);
CREATE INDEX  idx_news_hit       ON news(n_hit);
CREATE INDEX  idx_news_re        ON news(n_re);
CREATE INDEX  idx_replay_news    ON replay(n_id, r_date);
CREATE INDEX  idx_replay_date    ON replay(r_date);
CREATE INDEX  idx_message_mdate  ON message(mdate);
CREATE INDEX  idx_picture_blog   ON picture(BlogID);
CREATE INDEX  idx_contact_blog   ON tb_message(BlogID);
CREATE INDEX  idx_session_expire ON session(expiresAt);
CREATE INDEX  idx_reaction_news_kind ON article_reaction(n_id, kind);
CREATE INDEX  idx_reaction_visitor   ON article_reaction(visitor_id, kind);

COMMIT;
PRAGMA foreign_keys = ON;
