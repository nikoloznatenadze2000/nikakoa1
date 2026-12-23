import type { GrammarContent } from "../types";

/** Modals, passive, conditionals and longer sentences. */
export const ADVANCED_TOPICS: GrammarContent[] = [
  {
    slug: "modal-verbs", en: "Modal verbs", ka: "მოდალური ზმნები", cefr: "A2",
    summary: "can, must, should, may და მათი მნიშვნელობა.",
    explanation: `მოდალური ზმნა სხვა ზმნას ახლავს და გამოხატავს შესაძლებლობას, ვალდებულებას, რჩევას ან ვარაუდს.

| ზმნა | მნიშვნელობა | მაგალითი |
|---|---|---|
| can / could | შემიძლია / შემეძლო | *I can swim.* |
| must / have to | აუცილებელია | *You must stop.* |
| mustn't | აკრძალულია | *You mustn't smoke here.* |
| don't have to | აუცილებელი არ არის | *You don't have to come.* |
| should | რჩევა | *You should rest.* |
| may / might | შესაძლოა | *It might snow.* |

მათ **-s არ ემატებათ** და შემდეგ **to-ს გარეშე** მოსდევთ ზმნა. გამონაკლისია *have to*.`,
    examples: [["She can speak three languages.", "მას სამ ენაზე შეუძლია ლაპარაკი."], ["You should see a doctor.", "ექიმთან უნდა მიხვიდე."], ["We don't have to hurry.", "აჩქარება აუცილებელი არ არის."], ["He might be at work.", "შესაძლოა სამსახურში იყოს."]],
    mistakes: [["He cans swim.", "He can swim.", "მოდალურ ზმნას -s არ ემატება."], ["You must to wear a seat belt.", "You must wear a seat belt.", "must-ის შემდეგ to არ გვჭირდება."], ["You mustn't pay, it's free.", "You don't have to pay, it's free.", "mustn't აკრძალვაა, აქ კი უბრალოდ აუცილებელი არ არის."]],
    practice: [
      ["fill", "You look ill. You ___ go to bed. (advice)", ["should", "ought to"], "ცუდად გამოიყურები. უნდა დაწვე.", "რჩევა: should."],
      ["fill", "When I was five, I ___ read. (ability)", ["could", "was able to"], "ხუთი წლის ასაკში კითხვა შემეძლო.", "can-ის წარსული არის could."],
      ["choose", "You ___ park here. It's not allowed.", "mustn't", "don't have to", "shouldn't to", "აკრძალვა: mustn't."],
      ["choose", "It's Sunday. I ___ work today.", "don't have to", "mustn't", "can't to", "აუცილებელი არ არის."],
      ["fix", "Can you to help me?", "Can you help me?", "can-ის შემდეგ to არ იხმარება."],
      ["fix", "She musts call her mother.", "She must call her mother.", "must-ს -s არ ემატება."],
    ],
    test: [
      ["Take an umbrella. It ___ rain.", "might", "must to", "can to", "შესაძლებლობა: might."],
      ["___ I open the window?", "May", "Must to", "Would", "ნებართვის თხოვნა."],
      ["Doctors ___ wear a uniform at work.", "have to", "has to", "must to", "doctors მრავლობითია: have to."],
      ["You ___ eat so much sugar.", "shouldn't", "don't should", "not should", "უარყოფა: shouldn't."],
      ["He isn't answering. He ___ be asleep. (I'm almost sure)", "must", "can", "should to", "მტკიცე ვარაუდი: must be."],
    ],
  },
  {
    slug: "passive-voice", en: "Passive voice", ka: "ვნებითი გვარი", cefr: "B1", premium: true,
    summary: "როცა მოქმედება უფრო მნიშვნელოვანია, ვიდრე შემსრულებელი.",
    explanation: `ფორმა: **be + მესამე ფორმა**. დროს მხოლოდ *be* გამოხატავს.

| დრო | აქტიური | ვნებითი |
|---|---|---|
| Present Simple | *They make wine here.* | *Wine **is made** here.* |
| Past Simple | *Someone stole my bag.* | *My bag **was stolen**.* |
| Present Perfect | *They have built a bridge.* | *A bridge **has been built**.* |
| Future | *They will open the road.* | *The road **will be opened**.* |

გამოიყენე, როცა შემსრულებელი უცნობია, უმნიშვნელოა ან აშკარაა. თუ დასახელება გვინდა, ვუმატებთ **by**-ს: *written by Rustaveli*.`,
    examples: [["This church was built in the sixth century.", "ეს ეკლესია მეექვსე საუკუნეში აშენდა."], ["English is spoken here.", "აქ ინგლისურად საუბრობენ."], ["The letter has been sent.", "წერილი გაგზავნილია."], ["The poem was written by Galaktion.", "ლექსი გალაკტიონის დაწერილია."]],
    mistakes: [["The house built in 1900.", "The house was built in 1900.", "be გამოტოვებულია."], ["The window was broke.", "The window was broken.", "მესამე ფორმაა broken."], ["It was made from my mother.", "It was made by my mother.", "შემსრულებელს by ახლავს."]],
    practice: [
      ["fill", "These phones ___ made in Korea.", ["are"], "ეს ტელეფონები კორეაში მზადდება.", "მრავლობითი აწმყო: are made."],
      ["fill", "The museum was ___ in 1985. (open)", ["opened"], "მუზეუმი 1985 წელს გაიხსნა.", "წესიერი ზმნის მესამე ფორმა."],
      ["choose", "My car ___ last night.", "was stolen", "stole", "is stolen", "წარსული ვნებითი: was stolen."],
      ["choose", "The results ___ tomorrow.", "will be announced", "will announce", "are announce", "მომავალი ვნებითი: will be + მესამე ფორმა."],
      ["fix", "The cake was ate by the dog.", "The cake was eaten by the dog.", "eat-ის მესამე ფორმაა eaten."],
      ["fix", "Two people was injured.", "Two people were injured.", "people მრავლობითია: were."],
    ],
    test: [
      ["Georgian wine ___ in many countries.", "is sold", "sells by", "sold", "აწმყო ვნებითი."],
      ["The road ___ been closed.", "has", "is", "was", "Present Perfect ვნებითი: has been closed."],
      ["'Hamlet' was written ___ Shakespeare.", "by", "from", "with", "ავტორს by ახლავს."],
      ["The house ___ at the moment.", "is being painted", "is painting", "paints", "ახლა მიმდინარე: is being painted."],
      ["Which sentence is passive?", "The door was locked.", "He locked the door.", "The door has a lock.", "be + მესამე ფორმა."],
    ],
  },
  {
    slug: "conditionals", en: "Conditionals", ka: "პირობითი წინადადებები", cefr: "B1", premium: true,
    summary: "ნულოვანი, პირველი, მეორე და მესამე ტიპი.",
    explanation: `| ტიპი | აზრი | if-ნაწილი | შედეგი |
|---|---|---|---|
| 0 | ყოველთვის სიმართლე | *If you heat ice,* | *it melts.* |
| 1 | რეალური მომავალი | *If it rains,* | *we will stay.* |
| 2 | წარმოსახვითი ახლა | *If I had money,* | *I would travel.* |
| 3 | შეუძლებელი წარსული | *If I had known,* | *I would have come.* |

**if-ნაწილში will და would არ იხმარება.**

მეორე ტიპში *be* ხშირად **were** ფორმითაა ყველა პირთან: *If I were you, I would wait.*

ქართული შესატყვისი: *რომ მქონდეს, ვიმოგზაურებდი* (2), *რომ მცოდნოდა, მოვიდოდი* (3).`,
    examples: [["If you study, you will pass.", "თუ ისწავლი, ჩააბარებ."], ["If I were you, I would apologise.", "შენს ადგილას ბოდიშს მოვიხდიდი."], ["If we had left earlier, we wouldn't have missed the train.", "უფრო ადრე რომ გავსულიყავით, მატარებელს არ გავაცდენდით."], ["If you mix blue and yellow, you get green.", "ლურჯსა და ყვითელს თუ შეურევ, მწვანეს მიიღებ."]],
    mistakes: [["If it will rain, we will stay home.", "If it rains, we will stay home.", "if-ნაწილში will არ იხმარება."], ["If I would be rich, I would travel.", "If I were rich, I would travel.", "if-ნაწილში would არ იხმარება."], ["If I knew, I would have told you yesterday.", "If I had known, I would have told you yesterday.", "წარსულის შეუძლებელი პირობა: had known."]],
    practice: [
      ["fill", "If she ___ hard, she will succeed. (work)", ["works"], "თუ ბევრს იმუშავებს, წარმატებას მიაღწევს.", "პირველი ტიპი: if + აწმყო."],
      ["fill", "If I had a car, I ___ drive to the sea.", ["would", "'d"], "მანქანა რომ მქონდეს, ზღვაზე წავიდოდი.", "მეორე ტიპი: would."],
      ["choose", "If you ___ me, I would have helped.", "had asked", "asked", "ask", "მესამე ტიპი: had + მესამე ფორმა."],
      ["choose", "If I ___ you, I would say yes.", "were", "am", "will be", "მყარი ფორმაა If I were you."],
      ["fix", "If he will call, tell me.", "If he calls, tell me.", "if-ის შემდეგ აწმყოა."],
      ["fix", "If I had time, I will help you.", "If I had time, I would help you.", "მეორე ტიპის შედეგი: would.", ["If I have time, I will help you."]],
    ],
    test: [
      ["If we ___ now, we'll catch the bus.", "leave", "will leave", "left", "პირველი ტიპი."],
      ["What would you do if you ___ a million dollars?", "won", "win", "would win", "მეორე ტიპი: Past Simple."],
      ["If plants don't get water, they ___.", "die", "died", "would die", "ზოგადი სიმართლე: ნულოვანი ტიპი."],
      ["She would have passed if she ___.", "had studied", "studied", "has studied", "მესამე ტიპი."],
      ["Unless you hurry, you ___ late.", "will be", "are being", "would been", "unless ნიშნავს if not-ს."],
    ],
  },
  {
    slug: "reported-speech", en: "Reported speech", ka: "ირიბი მეტყველება", cefr: "B1", premium: true,
    summary: "როგორ გადმოვცეთ სხვისი ნათქვამი.",
    explanation: `როცა *said, told, asked* წარსულშია, დრო ერთი ნაბიჯით **უკან** ინაცვლებს.

| პირდაპირი | ირიბი |
|---|---|
| *"I **am** tired."* | *She said she **was** tired.* |
| *"I **like** it."* | *He said he **liked** it.* |
| *"I **will** call."* | *She said she **would** call.* |
| *"I **have seen** it."* | *He said he **had seen** it.* |

იცვლება სიტყვებიც: *today, that day; tomorrow, the next day; here, there*.

**say** და **tell**: *said (that)...*, მაგრამ *told **me** (that)...*

კითხვა ჩვეულებრივი რიგით იწერება: *He asked where I **lived**.* კი/არა კითხვას ემატება **if**.`,
    examples: [["She said that she was busy.", "მან თქვა, რომ დაკავებული იყო."], ["He told me he would come.", "მითხრა, რომ მოვიდოდა."], ["They asked where I worked.", "მკითხეს, სად ვმუშაობდი."], ["She asked if I spoke French.", "მკითხა, ფრანგულად თუ ვლაპარაკობდი."]],
    mistakes: [["He said me the truth.", "He told me the truth.", "ადამიანთან tell იხმარება."], ["She asked where did I live.", "She asked where I lived.", "ირიბ კითხვაში did არ გვჭირდება."], ["He said he will help.", "He said he would help.", "will იცვლება would-ით."]],
    practice: [
      ["fill", "'I am hungry.' He said he ___ hungry.", ["was"], "მან თქვა, რომ შიოდა.", "am იცვლება was-ით."],
      ["fill", "'I will call you.' She said she ___ call me.", ["would"], "მან თქვა, რომ დამირეკავდა.", "will იცვლება would-ით."],
      ["choose", "She ___ me that she was leaving.", "told", "said", "spoke", "me-სთან told."],
      ["choose", "He asked me ___ I liked music.", "if", "that", "do", "კი/არა კითხვა: if."],
      ["fix", "They asked what was my name.", "They asked what my name was.", "ირიბ კითხვაში ჩვეულებრივი რიგია."],
      ["fix", "Ana said me goodbye.", "Ana said goodbye to me.", "say + რაღაც + to + ვიღაც."],
    ],
    test: [
      ["'I can swim.' He said he ___ swim.", "could", "can to", "would", "can იცვლება could-ით."],
      ["'I have finished.' She said she ___ finished.", "had", "has been", "was", "have იცვლება had-ით."],
      ["He asked where ___.", "I was going", "was I going", "did I go", "ირიბ კითხვაში ჩვეულებრივი რიგი."],
      ["She told me ___ worry.", "not to", "don't", "to not to", "ბრძანების უარყოფა: not to."],
      ["'We live here.' They said they lived ___.", "there", "this", "that", "here იცვლება there-ით."],
    ],
  },
  {
    slug: "relative-clauses", en: "Relative clauses", ka: "განსაზღვრებითი წინადადებები", cefr: "B1", premium: true,
    summary: "who, which, that, where და whose.",
    explanation: `განსაზღვრებითი წინადადება აზუსტებს, ვისზე ან რაზე ვლაპარაკობთ.

- **who**: ადამიანი. *The man who lives next door*
- **which**: საგანი. *The book which I bought*
- **that**: ორივე. *The film that we saw*
- **where**: ადგილი. *The town where I was born*
- **whose**: კუთვნილება. *The girl whose brother is a pilot*

თუ ნაცვალსახელი **დამატებაა**, შეიძლება გამოვტოვოთ: *The film (that) we saw.*

**მძიმეებით** ვუმატებთ დამატებით ინფორმაციას, აქ *that* არ იხმარება: *My mother, who is seventy, still works.*`,
    examples: [["The woman who called you is my aunt.", "ქალი, რომელმაც დაგირეკა, ჩემი დეიდაა."], ["This is the house where I grew up.", "ეს ის სახლია, სადაც გავიზარდე."], ["I know a boy whose father is a chef.", "ვიცნობ ბიჭს, რომლის მამაც მზარეულია."], ["The song you like is on the radio.", "სიმღერა, რომელიც მოგწონს, რადიოში გადის."]],
    mistakes: [["The man which called is here.", "The man who called is here.", "ადამიანთან who."], ["The film that I saw it was great.", "The film that I saw was great.", "it ზედმეტია, that უკვე ცვლის ფილმს."], ["My father, that is a doctor, helped.", "My father, who is a doctor, helped.", "მძიმეებს შორის that არ იხმარება."]],
    practice: [
      ["fill", "The girl ___ sits next to me is from Spain.", ["who", "that"], "გოგო, რომელიც ჩემ გვერდით ზის, ესპანელია.", "ადამიანი: who ან that."],
      ["fill", "That's the hospital ___ I was born.", ["where"], "ეს ის საავადმყოფოა, სადაც დავიბადე.", "ადგილი: where."],
      ["choose", "I met a man ___ wife is a judge.", "whose", "who", "which", "კუთვნილება: whose."],
      ["choose", "The phone ___ I bought is broken.", "which", "who", "where", "საგანი: which."],
      ["fix", "The people which live here are friendly.", "The people who live here are friendly.", "ადამიანებთან who.", ["The people that live here are friendly."]],
      ["fix", "The book that I read it was boring.", "The book that I read was boring.", "it ზედმეტია.", ["The book I read was boring.", "The book which I read was boring."]],
    ],
    test: [
      ["Paris, ___ is the capital of France, is expensive.", "which", "that", "who", "მძიმეებთან which."],
      ["The teacher ___ I like most is Mr Hall.", "that", "which", "whose", "ადამიანთან who ან that."],
      ["Do you remember the café ___ we met?", "where", "which", "who", "ადგილი: where."],
      ["In which sentence can you omit 'that'?", "The cake that she made was great.", "The man that helped me left.", "The dog that bit me ran away.", "აქ that დამატებაა, ქვემდებარე კი არის she."],
      ["Students ___ parents work late can stay here.", "whose", "who", "that", "კუთვნილება: whose."],
    ],
  },
  {
    slug: "phrasal-verbs", en: "Phrasal verbs", ka: "ფრაზული ზმნები", cefr: "B1",
    summary: "ზმნა + ნაწილაკი ახალი მნიშვნელობით.",
    explanation: `ფრაზული ზმნა არის **ზმნა + ნაწილაკი** (*up, off, out, on*), რომლის აზრი ხშირად ნაწილებით ვერ გამოიცნობა: *give up* ნიშნავს დანებებას.

ხშირი ზმნები:
- *get up* ადგომა, *turn on / off* ჩართვა / გამორთვა
- *look for* ძებნა, *look after* მოვლა
- *find out* გარკვევა, *give up* თავის დანებება
- *put off* გადადება, *run out of* გათავება

**გაყოფა**: ბევრ ზმნას შეგვიძლია ჩავურთოთ დამატება: *turn off the light* ან *turn the light off*. **ნაცვალსახელი ყოველთვის შუაშია**: *turn it off*.

*look for* და *look after* არ იყოფა.`,
    examples: [["Please turn off your phone.", "გთხოვ, ტელეფონი გამორთე."], ["I'm looking for my glasses.", "სათვალეს ვეძებ."], ["He gave up smoking.", "მან მოწევას თავი დაანება."], ["We have run out of milk.", "რძე გაგვითავდა."]],
    mistakes: [["Turn off it, please.", "Turn it off, please.", "ნაცვალსახელი შუაში დგას."], ["I'm looking my keys.", "I'm looking for my keys.", "ძებნა არის look for."], ["She looks for her baby brother every evening.", "She looks after her baby brother every evening.", "მოვლა არის look after."]],
    practice: [
      ["fill", "It's dark. Can you turn ___ the light?", ["on"], "ბნელა. შუქს ვერ აანთებ?", "ჩართვა: turn on."],
      ["fill", "Don't give ___! You can do it.", ["up"], "არ დანებდე! შეგიძლია.", "დანებება: give up."],
      ["choose", "Who looks ___ the children?", "after", "for", "at", "მოვლა: look after."],
      ["choose", "They put ___ the meeting until Monday.", "off", "on", "out", "გადადება: put off."],
      ["fix", "I threw away it.", "I threw it away.", "ნაცვალსახელი შუაში დგას."],
      ["fix", "I wake up me at seven.", "I wake up at seven.", "wake up აქ დამატებას არ ითხოვს."],
    ],
    test: [
      ["I need to find ___ when the shop opens.", "out", "up", "off", "გარკვევა: find out."],
      ["The music is loud. Please turn ___.", "it down", "down it", "it out", "ხმის დაწევა: turn it down."],
      ["The plane took ___ at noon.", "off", "up", "away", "აფრენა: take off."],
      ["We've run out ___ bread.", "of", "from", "off", "run out of."],
      ["Fill ___ this form, please.", "in", "on", "up", "ფორმის შევსება: fill in."],
    ],
  },
  {
    slug: "advanced-structures", en: "Advanced sentence structures", ka: "რთული წინადადებები", cefr: "C1", premium: true,
    summary: "ინვერსია, ხაზგასმა და მიმღეობური კონსტრუქციები.",
    explanation: `ეს კონსტრუქციები მეტყველებას სიზუსტესა და გამომსახველობას მატებს.

**ინვერსია** უარყოფითი ზმნიზედის შემდეგ, რიგი კითხვისნაირია:
> ***Never have I seen** such courage.*
> ***Not only did she win**, but she also set a record.*

**ხაზგასმა (cleft)**:
> ***It was** Ana **who** solved it.*
> ***What** I need **is** time.*

**მიმღეობური კონსტრუქცია** ამოკლებს წინადადებას, თუ ქვემდებარე ერთია:
> ***Having finished** the report, she went home.*

ფორმალურ სტილში პირობითიც ინვერსიით იწერება: ***Had I known**, I would have come.*`,
    examples: [["Rarely do we see such talent.", "ასეთ ნიჭს იშვიათად ვხვდებით."], ["What surprised me was his calm.", "მისმა სიმშვიდემ გამაკვირვა."], ["Walking home, I met an old friend.", "სახლისკენ მიმავალს ძველი მეგობარი შემხვდა."], ["Should you need help, call me.", "თუ დახმარება დაგჭირდება, დამირეკე."]],
    mistakes: [["Never I have seen this.", "Never have I seen this.", "never-ის შემდეგ დამხმარე ზმნა ქვემდებარის წინ დგას."], ["Walking home, the rain started.", "While I was walking home, the rain started.", "წვიმა არ დადიოდა: ქვემდებარე ერთი უნდა იყოს."], ["Not only she sings, but she also dances.", "Not only does she sing, but she also dances.", "not only-ს ინვერსია მოსდევს."]],
    practice: [
      ["fill", "Never ___ I heard such nonsense.", ["have", "had"], "ასეთი სისულელე არასოდეს მსმენია.", "ინვერსია: have + I."],
      ["fill", "___ I need is a holiday.", ["What", "All"], "დასვენება მჭირდება.", "ხაზგასმა: What I need is."],
      ["choose", "Not until midnight ___ home.", "did he come", "he came", "he did come", "not until-ის შემდეგ ინვერსია."],
      ["choose", "___ the letter, she began to cry.", "Having read", "Have read", "She read", "უფრო ადრინდელი მოქმედება: having read."],
      ["fix", "Had I knew, I would have helped.", "Had I known, I would have helped.", "had-ის შემდეგ მესამე ფორმა."],
      ["fix", "It was Luka which called.", "It was Luka who called.", "ადამიანთან who.", ["It was Luka that called."]],
    ],
    test: [
      ["Seldom ___ such an honest answer.", "do we hear", "we hear", "we do hear", "seldom ითხოვს ინვერსიას."],
      ["It is patience ___ matters most.", "that", "what", "who", "It is ... that."],
      ["___ by the news, he sat down.", "Shocked", "Shocking", "Having shock", "ვნებითი აზრი: shocked by."],
      ["No sooner had we sat down ___ the bell rang.", "than", "when that", "then", "no sooner ... than."],
      ["___ you require assistance, please ring the bell.", "Should", "Would", "If should", "ფორმალური პირობითი."],
    ],
  },
];
