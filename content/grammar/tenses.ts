import type { GrammarContent } from "../types";

/** From Present Simple to the future forms. */
export const TENSE_TOPICS: GrammarContent[] = [
  {
    slug: "present-simple", en: "Present Simple", ka: "Present Simple: აწმყო მარტივი", cefr: "A1",
    summary: "ჩვევები, ფაქტები და განრიგი.",
    explanation: `გამოიყენე იმისთვის, რაც **რეგულარულად** ხდება ან ზოგადად **სიმართლეა**.

- **+** *I work. She work**s**.*
- **−** *I **don't** work. She **doesn't** work.*
- **?** ***Do** you work? **Does** she work?*

*he, she, it*-თან ზმნას ემატება **-s**: *plays, goes, watches, studies*. უარყოფასა და კითხვაში **-s** უკვე *does*-შია, ამიტომ ზმნა საწყის ფორმაშია.

სიგნალური სიტყვები: *always, usually, every day, on Mondays*.`,
    examples: [["She works in a hospital.", "ის საავადმყოფოში მუშაობს."], ["We don't eat meat.", "ჩვენ ხორცს არ ვჭამთ."], ["Does he speak Georgian?", "ის ქართულად ლაპარაკობს?"], ["Water boils at 100 degrees.", "წყალი 100 გრადუსზე დუღს."]],
    mistakes: [["He work every day.", "He works every day.", "he-სთან ზმნას -s ემატება."], ["She doesn't likes tea.", "She doesn't like tea.", "doesn't-ის შემდეგ ზმნა -s-ის გარეშეა."], ["You like coffee?", "Do you like coffee?", "კითხვას დამხმარე ზმნა do სჭირდება."]],
    practice: [
      ["fill", "My sister ___ to school by bus. (go)", ["goes"], "ჩემი და სკოლაში ავტობუსით დადის.", "go, goes."],
      ["fill", "They ___ like cold weather. (negative)", ["don't", "do not"], "მათ ცივი ამინდი არ მოსწონთ.", "they-სთან უარყოფა არის don't."],
      ["choose", "___ your father drive?", "Does", "Do", "Is", "your father არის he, ამიტომ does."],
      ["choose", "She ___ TV in the evening.", "watches", "watch", "watchs", "-ch დაბოლოებას ემატება -es."],
      ["fix", "He don't understand.", "He doesn't understand.", "he-სთან doesn't."],
      ["fix", "Where you live?", "Where do you live?", "კითხვით სიტყვასაც სჭირდება do."],
    ],
    test: [
      ["The shop ___ at nine.", "opens", "open", "opening", "the shop არის it."],
      ["I ___ milk in my tea.", "don't take", "doesn't take", "not take", "I-სთან don't."],
      ["What time ___ the lesson start?", "does", "do", "is", "the lesson არის it."],
      ["He ___ two languages.", "studies", "studys", "study", "თანხმოვანი + y იცვლება -ies-ით."],
      ["___ they live near you?", "Do", "Does", "Are", "they-სთან do."],
    ],
  },
  {
    slug: "present-continuous", en: "Present Continuous", ka: "Present Continuous: აწმყო განგრძობითი", cefr: "A1",
    summary: "რა ხდება ახლა, ამ წუთში.",
    explanation: `ფორმა: **am / is / are + ზმნა-ing**.

- **+** *I am reading.*
- **−** *She isn't sleeping.*
- **?** *Are they coming?*

გამოიყენება:
1. ახლა მიმდინარე მოქმედებისთვის: *It is raining.*
2. დროებითი სიტუაციისთვის: *I am living with my aunt this month.*
3. დაგეგმილი მომავლისთვის: *We are meeting tomorrow.*

ქართულში *ვკითხულობ* ორივეს ნიშნავს: *I read* (ზოგადად) და *I am reading* (ახლა).

მდგომარეობის ზმნები (*know, like, want, need, understand*) ამ დროში ჩვეულებრივ **არ** იხმარება.`,
    examples: [["Be quiet, the baby is sleeping.", "ჩუმად, ბავშვს სძინავს."], ["What are you doing?", "რას აკეთებ?"], ["He isn't working today.", "ის დღეს არ მუშაობს."], ["I am seeing the dentist on Monday.", "ორშაბათს სტომატოლოგთან მივდივარ."]],
    mistakes: [["I reading a book now.", "I am reading a book now.", "am/is/are არ უნდა გამოტოვო."], ["I am wanting some water.", "I want some water.", "want მდგომარეობის ზმნაა."], ["She is always come late.", "She always comes late.", "ჩვევას Present Simple გამოხატავს."]],
    practice: [
      ["fill", "Look! It ___ snowing.", ["is"], "შეხედე! თოვს.", "it-თან is."],
      ["fill", "They are ___ football in the park. (play)", ["playing"], "ისინი პარკში ფეხბურთს თამაშობენ.", "play + ing."],
      ["choose", "Sorry, I can't talk. I ___.", "am driving", "drive", "drives", "მოქმედება ახლა მიმდინარეობს."],
      ["choose", "She ___ coffee every morning.", "drinks", "is drinking", "drink", "ყოველ დილით, ანუ ჩვევა."],
      ["fix", "Why you are crying?", "Why are you crying?", "კითხვაში are ქვემდებარის წინაა."],
      ["fix", "I am knowing the answer.", "I know the answer.", "know განგრძობითში არ იხმარება."],
    ],
    test: [
      ["What ___ now?", "are you reading", "you are reading", "do you reading", "კითხვის რიგია are + you + reading."],
      ["We ___ dinner at the moment.", "are having", "have", "has", "at the moment ნიშნავს ახლა."],
      ["He ___ French very well.", "understands", "is understanding", "understand", "understand მდგომარეობის ზმნაა."],
      ["The children ___ sleeping.", "aren't", "don't", "isn't", "children მრავლობითია: aren't."],
      ["I ___ my cousin on Saturday. It's arranged.", "am meeting", "meets", "meeting", "დაგეგმილი შეხვედრა."],
    ],
  },
  {
    slug: "past-simple", en: "Past Simple", ka: "Past Simple: წარსული მარტივი", cefr: "A2",
    summary: "დასრულებული მოქმედება წარსულში.",
    explanation: `გამოიყენე, როცა მოქმედება **დასრულდა** და დრო ცნობილია: *yesterday, last week, in 2015, two days ago*.

- წესიერი ზმნა: **+ed** (*worked, lived, studied, stopped*)
- არაწესიერი ზმნა: უნდა დაიმახსოვრო (*go, went; see, saw; buy, bought; have, had*)
- **−** ***didn't** + საწყისი ფორმა*: *I didn't go.*
- **?** ***Did** + ქვემდებარე + საწყისი ფორმა*: *Did you go?*

*be* ზმნა: **was** (*I, he, she, it*) და **were** (*you, we, they*). მას *did* არ სჭირდება: *Were you at home?*`,
    examples: [["We visited Svaneti last summer.", "გასულ ზაფხულს სვანეთში ვიყავით."], ["She didn't call me.", "მან არ დამირეკა."], ["Did you see the news?", "ახალი ამბები ნახე?"], ["They were at home yesterday.", "ისინი გუშინ სახლში იყვნენ."]],
    mistakes: [["I didn't went to work.", "I didn't go to work.", "didn't-ის შემდეგ ზმნა საწყის ფორმაშია."], ["He buyed a car.", "He bought a car.", "buy არაწესიერი ზმნაა: bought."], ["We was tired.", "We were tired.", "we-სთან were."]],
    practice: [
      ["fill", "I ___ a good film last night. (see)", ["saw"], "წუხელ კარგი ფილმი ვნახე.", "see, saw."],
      ["fill", "She ___ to music for an hour. (listen)", ["listened"], "ის ერთი საათი მუსიკას უსმენდა.", "წესიერი ზმნა: listen + ed."],
      ["choose", "Where ___ you yesterday?", "were", "was", "did", "you-სთან were."],
      ["choose", "Did they ___ the bus?", "miss", "missed", "missing", "did-ის შემდეგ საწყისი ფორმა."],
      ["fix", "Did you bought bread?", "Did you buy bread?", "did უკვე წარსულია, ზმნა საწყის ფორმაშია."],
      ["fix", "She goed home early.", "She went home early.", "go, went."],
    ],
    test: [
      ["They ___ in Batumi two years ago.", "lived", "live", "have lived", "ago ითხოვს Past Simple-ს."],
      ["I ___ hungry, so I didn't eat.", "wasn't", "didn't", "weren't", "be ზმნის უარყოფაა wasn't."],
      ["Who ___ you that ring?", "gave", "give", "gived", "give, gave."],
      ["He ___ his keys on Monday.", "lost", "losed", "loses", "lose, lost."],
      ["___ it cold in Moscow?", "Was", "Were", "Did", "it-თან was."],
    ],
  },
  {
    slug: "past-continuous", en: "Past Continuous", ka: "Past Continuous: წარსული განგრძობითი", cefr: "A2",
    summary: "რა მიმდინარეობდა წარსულის კონკრეტულ მომენტში.",
    explanation: `ფორმა: **was / were + ზმნა-ing**.

გამოიყენება:
1. წარსულის კონკრეტულ მომენტში მიმდინარე მოქმედებისთვის: *At eight I was cooking.*
2. **ფონისთვის**, რომელსაც მოკლე მოქმედება წყვეტს:

> *I **was walking** home **when** it **started** to rain.*

გრძელი მოქმედება: Past Continuous. მოკლე მოვლენა: Past Simple.

**while** ხშირად გრძელ მოქმედებას ახლავს, **when** მოკლეს.`,
    examples: [["What were you doing at nine?", "ცხრაზე რას აკეთებდი?"], ["While I was sleeping, someone called.", "სანამ მეძინა, ვიღაცამ დარეკა."], ["They weren't listening.", "ისინი არ უსმენდნენ."], ["It was snowing all morning.", "მთელი დილა თოვდა."]],
    mistakes: [["I was watch TV when you called.", "I was watching TV when you called.", "was-ის შემდეგ ზმნას -ing სჭირდება."], ["When I was breaking the cup, she laughed.", "When I broke the cup, she laughed.", "გატეხვა მოკლე მოვლენაა."], ["They was playing outside.", "They were playing outside.", "they-სთან were."]],
    practice: [
      ["fill", "She ___ cooking when the lights went out.", ["was"], "ის საჭმელს ამზადებდა, როცა შუქი ჩაქრა.", "she-სთან was."],
      ["fill", "We were ___ when it began to rain. (run)", ["running"], "დავრბოდით, როცა წვიმა დაიწყო.", "ბოლო თანხმოვანი ორმაგდება: running."],
      ["choose", "I ___ a shower when the phone rang.", "was taking", "took", "take", "გრძელი მოქმედება მიმდინარეობდა."],
      ["choose", "While he was driving, he ___ a deer.", "saw", "was seeing", "sees", "დანახვა მოკლე მოვლენაა."],
      ["fix", "What did you doing at midnight?", "What were you doing at midnight?", "ამ დროს were + -ing სჭირდება.", ["What did you do at midnight?"]],
      ["fix", "The sun shining when we arrived.", "The sun was shining when we arrived.", "was გამოტოვებულია."],
    ],
    test: [
      ["At 10 p.m. I ___.", "was studying", "studied yesterday", "am studying", "წარსულის კონკრეტული მომენტი."],
      ["They ___ when I came in.", "were arguing", "was arguing", "argue", "they-სთან were."],
      ["I cut my finger while I ___ onions.", "was chopping", "chopped", "chop", "while-ის შემდეგ მიმდინარე მოქმედებაა."],
      ["Was she ___ to you?", "talking", "talked", "talk", "was + -ing."],
      ["He fell asleep while he ___ TV.", "was watching", "watches", "is watching", "ფონი წარსულში."],
    ],
  },
  {
    slug: "present-perfect", en: "Present Perfect", ka: "Present Perfect: აწმყო სრული", cefr: "B1",
    summary: "წარსული, რომელიც აწმყოს უკავშირდება.",
    explanation: `ფორმა: **have / has + მესამე ფორმა** (*done, seen, worked*).

გამოიყენება:
1. **გამოცდილება**, დრო უცნობია: *I have been to Paris.*
2. **შედეგი ახლა**: *I have lost my keys.* (და ახლაც არ მაქვს)
3. **დღემდე გრძელდება**: *She has lived here for ten years.*

- **for** + პერიოდი: *for two hours*
- **since** + საწყისი წერტილი: *since 2010*
- **just, already, yet, ever, never** ხშირად ახლავს ამ დროს.

თუ დრო დასახელებულია (*yesterday, in 2012*), გამოიყენე **Past Simple**.`,
    examples: [["Have you ever tried khinkali?", "ხინკალი ოდესმე გაგისინჯავს?"], ["I have already finished.", "უკვე დავასრულე."], ["We have known each other since school.", "ერთმანეთს სკოლიდან ვიცნობთ."], ["He hasn't called yet.", "მას ჯერ არ დაურეკავს."]],
    mistakes: [["I have seen him yesterday.", "I saw him yesterday.", "yesterday კონკრეტული დროა, გვჭირდება Past Simple."], ["I live here since 2015.", "I have lived here since 2015.", "დღემდე გაგრძელებულ მოქმედებას Present Perfect სჭირდება."], ["She has work here for a year.", "She has worked here for a year.", "has-ის შემდეგ მესამე ფორმაა."]],
    practice: [
      ["fill", "I have never ___ sushi. (eat)", ["eaten"], "სუში არასოდეს მიჭამია.", "eat, ate, eaten."],
      ["fill", "She has been a teacher ___ 2018.", ["since"], "ის 2018 წლიდან მასწავლებელია.", "საწყის წერტილთან since."],
      ["fill", "We have waited ___ an hour.", ["for"], "ერთი საათია ველოდებით.", "პერიოდთან for."],
      ["choose", "They ___ to Italy in 2019.", "went", "have gone", "have been", "2019 კონკრეტული დროა."],
      ["choose", "Have you done your homework ___?", "yet", "already yet", "ago", "კითხვის ბოლოს yet."],
      ["fix", "He have broken his arm.", "He has broken his arm.", "he-სთან has."],
    ],
    test: [
      ["I ___ my passport. I can't find it.", "have lost", "lose", "was losing", "შედეგი ახლაც ჩანს."],
      ["___ you ever been to London?", "Have", "Did", "Has", "Have you ever been."],
      ["She has ___ three emails today.", "written", "wrote", "writing", "write, wrote, written."],
      ["We ___ each other for years.", "have known", "know", "are knowing", "for + დღემდე გაგრძელებული."],
      ["When ___ you arrive?", "did", "have", "has", "when კონკრეტულ დროს კითხულობს: Past Simple."],
    ],
  },
  {
    slug: "past-perfect", en: "Past Perfect", ka: "Past Perfect: წარსული სრული", cefr: "B1",
    summary: "რა მოხდა უფრო ადრე, ვიდრე წარსულის სხვა მოვლენა.",
    explanation: `ფორმა: **had + მესამე ფორმა** ყველა პირთან.

როცა წარსულის ორ მოვლენას ვყვებით, **უფრო ადრინდელი** Past Perfect-ში დგას:

> *When we arrived, the film **had started**.* ჯერ ფილმი დაიწყო, მერე მივედით.

შეადარე:
- *When we arrived, the film **started**.* მივედით და ამის შემდეგ დაიწყო.

თუ რიგი *before* ან *after* სიტყვით ნათელია, Past Simple-იც საკმარისია. ქართულში მსგავსი აზრია: *მივედით, ფილმი უკვე დაწყებული იყო.*`,
    examples: [["She had never flown before that day.", "იმ დღემდე ის არასოდეს გაფრენილა."], ["I was tired because I hadn't slept.", "დაღლილი ვიყავი, რადგან არ მეძინა."], ["Had you met him before the party?", "წვეულებამდე შეხვედრილი იყავი?"], ["By noon they had finished the work.", "შუადღისთვის სამუშაო დაესრულებინათ."]],
    mistakes: [["When I got there, they already left.", "When I got there, they had already left.", "წასვლა უფრო ადრე მოხდა."], ["She had ate before I came.", "She had eaten before I came.", "had-ის შემდეგ მესამე ფორმაა: eaten."], ["Yesterday I had gone to the shop.", "Yesterday I went to the shop.", "ერთ მოვლენას Past Simple ჰყოფნის."]],
    practice: [
      ["fill", "He couldn't enter because he had ___ his key. (forget)", ["forgotten"], "ვერ შევიდა, რადგან გასაღები დარჩენოდა.", "forget, forgot, forgotten."],
      ["fill", "The train ___ left when we reached the station.", ["had"], "როცა სადგურზე მივედით, მატარებელი უკვე წასული იყო.", "უფრო ადრინდელი მოვლენა: had left."],
      ["choose", "I recognised her because I ___ her photo.", "had seen", "see", "have seen", "ფოტოს ნახვა უფრო ადრე მოხდა."],
      ["choose", "After she ___ dinner, she went for a walk.", "had finished", "has finished", "finishes", "ჯერ დაასრულა, მერე გავიდა."],
      ["fix", "They were hungry because they hadn't ate.", "They were hungry because they hadn't eaten.", "მესამე ფორმაა eaten."],
      ["fix", "He has already gone when I called.", "He had already gone when I called.", "called წარსულია, ამიტომ had."],
    ],
    test: [
      ["The garden was wet because it ___.", "had rained", "has rained", "rains", "წვიმა უფრო ადრე იყო."],
      ["By the time I was ten, we ___ three times.", "had moved", "have moved", "move", "წარსულის მომენტამდე."],
      ["She said she ___ the film before.", "had seen", "has see", "sees", "ნახვა საუბარზე ადრე იყო."],
      ["I ___ my homework, so I was worried.", "hadn't done", "haven't done", "didn't did", "წარსულის მომენტამდე შეუსრულებელი."],
      ["___ they met before the wedding?", "Had", "Have", "Did", "Had + ქვემდებარე + met."],
    ],
  },
  {
    slug: "future-forms", en: "Future forms", ka: "მომავლის ფორმები", cefr: "A2",
    summary: "will, going to და Present Continuous.",
    explanation: `ინგლისურში მომავალს რამდენიმე ფორმა აქვს.

| ფორმა | როდის | მაგალითი |
|---|---|---|
| **will** | ახლა მიღებული გადაწყვეტილება, დაპირება, ვარაუდი | *I'll help you.* |
| **be going to** | განზრახვა ან აშკარა ნიშანი | *Look at the clouds. It's going to rain.* |
| **Present Continuous** | უკვე შეთანხმებული გეგმა | *I'm flying on Friday.* |

*when, if, before, after, as soon as* სიტყვების შემდეგ მომავალს **აწმყოთი** გამოვხატავთ: *I'll call you **when I arrive**.*`,
    examples: [["The phone is ringing. I'll answer it.", "ტელეფონი რეკავს. მე ვუპასუხებ."], ["We are going to buy a house.", "სახლის ყიდვას ვაპირებთ."], ["She is starting a new job next week.", "შემდეგ კვირას ახალ სამსახურს იწყებს."], ["I'll text you when I get home.", "მოგწერ, როცა სახლში მივალ."]],
    mistakes: [["I will to help you.", "I will help you.", "will-ის შემდეგ to არ იხმარება."], ["I'll call you when I will arrive.", "I'll call you when I arrive.", "when-ის შემდეგ აწმყოა."], ["She going to study law.", "She is going to study law.", "is არ უნდა გამოტოვო."]],
    practice: [
      ["fill", "It's cold. I ___ close the window. (decision now)", ["will", "'ll"], "ცივა. ფანჯარას დავხურავ.", "ახლა მიღებული გადაწყვეტილება: will."],
      ["fill", "They are ___ to get married in June.", ["going"], "ისინი ივნისში დაქორწინებას აპირებენ.", "be going to."],
      ["choose", "Look at that dark sky! It ___.", "is going to rain", "will to rain", "rains", "აშკარა ნიშანია: going to."],
      ["choose", "I'll wait until she ___.", "comes", "will come", "coming", "until-ის შემდეგ აწმყოა."],
      ["fix", "He will goes to Paris.", "He will go to Paris.", "will-ის შემდეგ საწყისი ფორმა."],
      ["fix", "We are going visit Kakheti.", "We are going to visit Kakheti.", "to გამოტოვებულია."],
    ],
    test: [
      ["Don't worry, I ___ tell anyone.", "won't", "don't", "am not", "დაპირება: won't."],
      ["We ___ the doctor at four. It's booked.", "are seeing", "will to see", "see to", "შეთანხმებული ვიზიტი."],
      ["If it ___, we'll stay home.", "rains", "will rain", "is going rain", "if-ის შემდეგ აწმყოა."],
      ["What ___ do after school? (your plan)", "are you going to", "you going to", "will you to", "are you going to do."],
      ["I think Georgia ___ win.", "will", "is", "does", "ვარაუდი think-თან: will."],
    ],
  },
];
