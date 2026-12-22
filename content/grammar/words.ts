import type { GrammarContent } from "../types";

/** Parts of speech, from the word itself to prepositions. */
export const WORD_TOPICS: GrammarContent[] = [
  {
    slug: "parts-of-speech", en: "Parts of speech", ka: "მეტყველების ნაწილები", cefr: "A1",
    summary: "რა როლს ასრულებს სიტყვა წინადადებაში.",
    explanation: `ინგლისურში სიტყვის როლს ხშირად მისი **ადგილი** განსაზღვრავს. ერთი და იგივე სიტყვა შეიძლება არსებითი სახელიც იყოს და ზმნაც.

| ნაწილი | რას აღნიშნავს | მაგალითი |
|---|---|---|
| noun | საგანი, ადამიანი, იდეა | *book, Nino, love* |
| verb | მოქმედება ან მდგომარეობა | *run, be* |
| adjective | როგორია საგანი | *red, happy* |
| adverb | როგორ, როდის, სად | *quickly, now* |
| pronoun | ცვლის სახელს | *she, it* |
| preposition | კავშირი სიტყვებს შორის | *in, at* |

მარტივი თხრობითი წინადადების რიგია **ქვემდებარე + ზმნა + დამატება**: *She reads books.* ქართულისგან განსხვავებით, ამ რიგს თავისუფლად ვერ შეცვლი.`,
    examples: [["I work in a bank.", "მე ბანკში ვმუშაობ."], ["My work is interesting.", "ჩემი სამსახური საინტერესოა."], ["She sings beautifully.", "ის ლამაზად მღერის."], ["It is a beautiful song.", "ეს ლამაზი სიმღერაა."]],
    mistakes: [["She sings beautiful.", "She sings beautifully.", "ზმნას ზმნიზედა აღწერს, არა ზედსართავი სახელი."], ["Books reads she.", "She reads books.", "თხრობით წინადადებაში ჯერ ქვემდებარეა, შემდეგ ზმნა."], ["He is a very kindness man.", "He is a very kind man.", "არსებითი სახელის წინ ზედსართავი გვჭირდება: kind."]],
    practice: [
      ["choose", "What part of speech is 'happy' in 'a happy child'?", "adjective", "noun", "adverb", "happy აღწერს ბავშვს, ანუ არსებით სახელს."],
      ["choose", "What part of speech is 'slowly' in 'He walks slowly'?", "adverb", "adjective", "verb", "slowly აღწერს როგორ დადის, ანუ ზმნას."],
      ["choose", "In 'I need some water', the word 'water' is a ___.", "noun", "verb", "preposition", "water აქ საგანია."],
      ["choose", "In 'I water the flowers', the word 'water' is a ___.", "verb", "noun", "adjective", "აქ water მოქმედებაა: რწყვა."],
      ["fill", "He drives very ___. (careful)", ["carefully"], "ის ძალიან ფრთხილად მართავს.", "ზმნას აღწერს ზმნიზედა: careful + ly."],
      ["fix", "Tennis plays my brother.", "My brother plays tennis.", "მოქმედი პირი წინადადების თავში დგას."],
    ],
    test: [
      ["Which word is a verb?", "bring", "brown", "bread", "bring ნიშნავს მოტანას, მოქმედებაა."],
      ["Which word is a preposition?", "under", "ugly", "often", "under აჩვენებს ადგილს: ქვეშ."],
      ["She speaks English ___.", "well", "good", "goodness", "ზმნას აღწერს ზმნიზედა well."],
      ["Which sentence has the right word order?", "We eat dinner at seven.", "At seven dinner we eat.", "Eat we dinner at seven.", "ქვემდებარე, ზმნა, დამატება, დრო."],
      ["It was a ___ answer.", "quick", "quickly", "quickness", "არსებითი სახელის წინ ზედსართავია."],
    ],
  },
  {
    slug: "nouns", en: "Nouns", ka: "არსებითი სახელები", cefr: "A1",
    summary: "მრავლობითი რიცხვი, თვლადი და უთვლადი სახელები.",
    explanation: `მრავლობითი რიცხვი უმეტესად **-s** დაბოლოებით იწარმოება: *book, books*.

- **-s, -x, -ch, -sh** ბოლოზე: **-es** (*box, boxes*)
- თანხმოვანი + **y**: **-ies** (*city, cities*)
- გამონაკლისები: *man, men; woman, women; child, children; person, people; foot, feet; tooth, teeth*

**თვლადი** სახელი შეგიძლია დაითვალო: *one apple, two apples*. **უთვლად** სახელს მრავლობითი არ აქვს: *water, money, information, advice, news*.

რიცხვის შემდეგ ინგლისურში **მრავლობითი** გვჭირდება, ქართულში კი მხოლობითია: *ორი წიგნი* არის *two books*.

**many** ახლავს თვლადს, **much** უთვლადს.`,
    examples: [["There are three children in the room.", "ოთახში სამი ბავშვია."], ["I need some information.", "ცოტა ინფორმაცია მჭირდება."], ["How much money do you have?", "რამდენი ფული გაქვს?"], ["How many cities have you visited?", "რამდენ ქალაქში ხარ ნამყოფი?"]],
    mistakes: [["I have two brother.", "I have two brothers.", "რიცხვის შემდეგ მრავლობითი გვჭირდება."], ["She gave me an advice.", "She gave me some advice.", "advice უთვლადია, a/an არ ახლავს."], ["The news are good.", "The news is good.", "news უთვლადია და მხოლობითად იხმარება."]],
    practice: [
      ["fill", "Two ___ are waiting outside. (woman)", ["women"], "გარეთ ორი ქალი ელოდება.", "woman-ის მრავლობითი არის women."],
      ["fill", "Tbilisi and Batumi are big ___. (city)", ["cities"], "თბილისი და ბათუმი დიდი ქალაქებია.", "თანხმოვანი + y იცვლება -ies-ით."],
      ["choose", "How ___ sugar do you want?", "much", "many", "few", "sugar უთვლადია, ამიტომ much."],
      ["choose", "How ___ friends came?", "many", "much", "little", "friends თვლადია, ამიტომ many."],
      ["fix", "I have four childs.", "I have four children.", "child-ის მრავლობითი არის children."],
      ["fix", "We need more informations.", "We need more information.", "information უთვლადია და -s არ ემატება."],
    ],
    test: [
      ["The plural of 'box' is ___.", "boxes", "boxs", "boxies", "-x დაბოლოებას ემატება -es."],
      ["My ___ hurt.", "feet", "foots", "feets", "foot-ის მრავლობითი არის feet."],
      ["There isn't ___ milk in the fridge.", "much", "many", "a few", "milk უთვლადია."],
      ["Which noun is uncountable?", "money", "coin", "bill", "money არ ითვლება, coin კი ითვლება."],
      ["These ___ are from Kutaisi.", "people", "persons", "peoples", "person-ის ჩვეულებრივი მრავლობითია people."],
    ],
  },
  {
    slug: "pronouns", en: "Pronouns", ka: "ნაცვალსახელები", cefr: "A1",
    summary: "I, me, my, mine, myself და მათი განსხვავება.",
    explanation: `ნაცვალსახელის ფორმა მის როლზეა დამოკიდებული.

| ვინ? (ქვემდებარე) | ვის? (დამატება) | ვისი? + სახელი | ვისი? მარტო |
|---|---|---|---|
| I | me | my | mine |
| you | you | your | yours |
| he | him | his | his |
| she | her | her | hers |
| it | it | its |  |
| we | us | our | ours |
| they | them | their | theirs |

ქართულში *ის* ერთია, ინგლისურში კი უნდა აირჩიო: **he** კაცი, **she** ქალი, **it** საგანი.

ინგლისურში ქვემდებარე არ გამოიტოვება: *ცივა* არის *It is cold.*`,
    examples: [["She called me yesterday.", "მან გუშინ დამირეკა."], ["This bag is mine.", "ეს ჩანთა ჩემია."], ["Their house is near ours.", "მათი სახლი ჩვენსასთან ახლოსაა."], ["It is raining.", "წვიმს."]],
    mistakes: [["Me and Ana are friends.", "Ana and I are friends.", "ქვემდებარე არის I, და თავაზიანობით ბოლოში დგას."], ["Is cold today.", "It is cold today.", "ამინდზე საუბრისას ქვემდებარე it აუცილებელია."], ["This is her's.", "This is hers.", "კუთვნილებით ნაცვალსახელებს აპოსტროფი არ აქვთ."]],
    practice: [
      ["fill", "Look at that man. Do you know ___?", ["him"], "შეხედე იმ კაცს. იცნობ მას?", "კაცი დამატების როლში არის him."],
      ["fill", "Anna has a dog. ___ name is Max. (the dog's)", ["its", "his"], "ანას ძაღლი ჰყავს. მისი სახელია მაქსი.", "ცხოველის კუთვნილება არის its, საყვარელ ცხოველზე his-იც ითქმის."],
      ["choose", "This is my book, and that one is ___.", "yours", "your", "you", "სახელის გარეშე გვჭირდება yours."],
      ["choose", "Can you help ___?", "us", "we", "our", "ზმნის შემდეგ დამატების ფორმაა: us."],
      ["fix", "Him is my uncle.", "He is my uncle.", "ქვემდებარის როლში არის he."],
      ["fix", "Give the keys to she.", "Give the keys to her.", "წინდებულის შემდეგ არის her."],
    ],
    test: [
      ["___ is very hot in here.", "It", "He", "There", "ტემპერატურაზე ვამბობთ it is hot."],
      ["We love ___ grandparents.", "our", "ours", "us", "არსებითი სახელის წინ არის our."],
      ["I saw ___ at the party.", "them", "they", "their", "ზმნის დამატებაა them."],
      ["The car is ___.", "theirs", "their", "them", "სახელის გარეშე არის theirs."],
      ["My sister and ___ live together.", "I", "me", "mine", "ქვემდებარის ნაწილია, ამიტომ I."],
    ],
  },
  {
    slug: "articles", en: "Articles", ka: "არტიკლები", cefr: "A1",
    summary: "a, an, the და როდის არ გვჭირდება არტიკლი.",
    explanation: `ქართულში არტიკლი არ გვაქვს, ამიტომ ეს თემა განსაკუთრებულ ყურადღებას ითხოვს.

- **a / an**: ერთი, დაუზუსტებელი საგანი, პირველი ხსენება. *I saw a dog.*
- **an** იხმარება ხმოვანი **ბგერის** წინ: *an apple, an hour*, მაგრამ *a university*.
- **the**: კონკრეტული საგანი, რომელიც ორივემ ვიცით. *The dog was black.*
- **არტიკლის გარეშე**: ზოგადად მრავლობითი და უთვლადი (*I like dogs. Water is important.*), ქვეყნებისა და ქალაქების უმეტესობა (*Georgia, Paris*).

პროფესიას a/an სჭირდება: *She is a doctor.*`,
    examples: [["I bought a jacket. The jacket is blue.", "ქურთუკი ვიყიდე. ქურთუკი ლურჯია."], ["He is an engineer.", "ის ინჟინერია."], ["The sun is bright today.", "მზე დღეს კაშკაშაა."], ["Cats sleep a lot.", "კატებს ბევრი სძინავთ."]],
    mistakes: [["She is teacher.", "She is a teacher.", "პროფესიის წინ a/an აუცილებელია."], ["I waited an long time.", "I waited a long time.", "long თანხმოვნით იწყება, ამიტომ a."], ["The life is beautiful.", "Life is beautiful.", "ზოგად ცნებას the არ სჭირდება."]],
    practice: [
      ["choose", "She works in ___ office.", "an", "a", "the an", "office ხმოვნით იწყება: an office."],
      ["choose", "He studies at ___ university.", "a", "an", "no article", "university იწყება ბგერით /j/, ამიტომ a."],
      ["fill", "Can you close ___ door, please?", ["the"], "კარს ვერ დახურავ?", "ორივემ ვიცით რომელ კარზეა საუბარი."],
      ["fill", "My father is ___ doctor.", ["a"], "მამაჩემი ექიმია.", "პროფესიას a ახლავს."],
      ["fix", "I live in the Tbilisi.", "I live in Tbilisi.", "ქალაქების სახელს არტიკლი არ სჭირდება."],
      ["fix", "It took a hour.", "It took an hour.", "hour-ში h არ გამოითქმის, ამიტომ an."],
    ],
    test: [
      ["I have ___ idea!", "an", "a", "the", "idea ხმოვნით იწყება."],
      ["___ moon is full tonight.", "The", "A", "An", "მთვარე ერთადერთია, ამიტომ the."],
      ["We drink ___ coffee every morning. (in general)", "no article", "a", "an", "ზოგადად ყავაზე საუბრისას არტიკლი არ გვჭირდება."],
      ["There is a cat in the garden. ___ cat is white.", "The", "A", "An", "მეორე ხსენებაზე უკვე ვიცით რომელი კატა."],
      ["He wants to be ___ actor.", "an", "a", "the", "actor ხმოვნით იწყება და პროფესიაა."],
    ],
  },
  {
    slug: "adjectives", en: "Adjectives", ka: "ზედსართავი სახელები", cefr: "A2",
    summary: "ადგილი წინადადებაში და შედარების ხარისხები.",
    explanation: `ზედსართავი **არ იცვლება** რიცხვის მიხედვით: *a red car, red cars*. დგას არსებითი სახელის წინ ან *be, look, feel* ზმნების შემდეგ.

**შედარება**

| | მოკლე სიტყვა | გრძელი სიტყვა |
|---|---|---|
| უფრო | *cheap**er*** than | ***more** expensive* than |
| ყველაზე | *the cheap**est*** | *the **most** expensive* |

- *big, bigger, the biggest* (ორმაგდება ბოლო თანხმოვანი)
- *happy, happier, the happiest*
- გამონაკლისები: *good, better, best; bad, worse, worst; far, further, furthest*

თანაბარი: **as ... as**: *She is as tall as her mother.*`,
    examples: [["This road is longer than that one.", "ეს გზა იმაზე გრძელია."], ["It is the most beautiful place in the country.", "ეს ქვეყნის ყველაზე ლამაზი ადგილია."], ["My coffee is not as hot as yours.", "ჩემი ყავა შენსავით ცხელი არ არის."], ["You look tired.", "დაღლილი ჩანხარ."]],
    mistakes: [["She is more taller than me.", "She is taller than me.", "more და -er ერთად არ იხმარება."], ["They are goods students.", "They are good students.", "ზედსართავს მრავლობითის -s არ ემატება."], ["He is the better player in the team.", "He is the best player in the team.", "მთელ ჯგუფში ყველაზე კარგი არის the best."]],
    practice: [
      ["fill", "My room is ___ than yours. (big)", ["bigger"], "ჩემი ოთახი შენსაზე დიდია.", "ბოლო თანხმოვანი ორმაგდება: bigger."],
      ["fill", "This is the ___ day of my life. (happy)", ["happiest"], "ეს ჩემი ცხოვრების ყველაზე ბედნიერი დღეა.", "y იცვლება i-ით: happiest."],
      ["choose", "Gold is ___ than silver.", "more expensive", "expensiver", "most expensive", "გრძელ სიტყვას წინ more ემატება."],
      ["choose", "The weather today is ___ than yesterday.", "worse", "badder", "more bad", "bad-ის შედარებითი ფორმაა worse."],
      ["fix", "She is as clever than her brother.", "She is as clever as her brother.", "as ... as წყვილია."],
      ["fix", "It is the most cheap hotel.", "It is the cheapest hotel.", "cheap მოკლე სიტყვაა: the cheapest."],
    ],
    test: [
      ["Which city is ___, Batumi or Kutaisi?", "older", "oldest", "more old", "ორს ვადარებთ: older."],
      ["That was the ___ film I have ever seen.", "best", "better", "goodest", "ever-თან აღმატებითი ხარისხია."],
      ["This soup smells ___.", "good", "well", "goodly", "smell ზმნას ზედსართავი მოსდევს."],
      ["My bag is as heavy ___ yours.", "as", "than", "like", "as heavy as."],
      ["The second test was ___ than the first.", "easier", "more easy", "easyer", "easy, easier: y იცვლება i-ით."],
    ],
  },
  {
    slug: "adverbs", en: "Adverbs", ka: "ზმნიზედები", cefr: "A2",
    summary: "როგორ, რამდენად ხშირად და სად დგას ზმნიზედა.",
    explanation: `ზმნიზედა აღწერს ზმნას, ზედსართავს ან მთელ წინადადებას. ხშირად იწარმოება **-ly** დაბოლოებით: *slow, slowly; easy, easily*.

გამონაკლისები: *good, **well**; fast, **fast**; hard, **hard**; late, **late***. ფრთხილად: **hardly** ნიშნავს *თითქმის არა*.

**სიხშირის ზმნიზედები**: *always, usually, often, sometimes, rarely, never*

- ჩვეულებრივი ზმნის **წინ**: *I always drink tea.*
- *be* ზმნის **შემდეგ**: *She is often late.*

*never* უკვე უარყოფაა, ამიტომ მეორე უარყოფა არ სჭირდება.`,
    examples: [["He speaks English well.", "ის ინგლისურად კარგად ლაპარაკობს."], ["We usually eat at home.", "ჩვეულებრივ სახლში ვჭამთ."], ["She is never angry.", "ის არასოდეს ბრაზობს."], ["I could hardly hear you.", "ძლივს მესმოდა შენი."]],
    mistakes: [["I don't never smoke.", "I never smoke.", "ინგლისურში ორმაგი უარყოფა არ იხმარება."], ["He works hardly.", "He works hard.", "hardly ნიშნავს თითქმის არას."], ["I drink always coffee.", "I always drink coffee.", "სიხშირის ზმნიზედა ზმნის წინ დგას."]],
    practice: [
      ["fill", "She closed the door ___. (quiet)", ["quietly"], "მან კარი ჩუმად მიხურა.", "ზმნას აღწერს quietly."],
      ["choose", "You play the piano very ___.", "well", "good", "goodly", "good-ის ზმნიზედა არის well."],
      ["choose", "He drives too ___.", "fast", "fastly", "faster", "fast ზმნიზედაც არის, fastly არ არსებობს."],
      ["choose", "They ___ late.", "are always", "always are", "be always", "be ზმნის შემდეგ დგას ზმნიზედა."],
      ["fix", "We go often to the cinema.", "We often go to the cinema.", "often ზმნის წინ დგას."],
      ["fix", "She sang beautiful at the concert.", "She sang beautifully at the concert.", "sang ზმნას აღწერს beautifully."],
    ],
    test: [
      ["I ___ eat meat. I am a vegetarian.", "never", "always", "often", "ვეგეტარიანელი ხორცს არასოდეს ჭამს."],
      ["The exam was hard, but she passed it ___.", "easily", "easy", "easier", "easy, easily."],
      ["He arrived ___, so he missed the start.", "late", "lately", "latter", "late ნიშნავს გვიან, lately კი ბოლო დროს."],
      ["Which sentence is correct?", "She is usually busy.", "She usually is busy often.", "Usually busy she is.", "be-ს შემდეგ დგას usually."],
      ["I was so tired that I could ___ walk.", "hardly", "hard", "harder", "hardly ნიშნავს ძლივს."],
    ],
  },
  {
    slug: "prepositions", en: "Prepositions", ka: "წინდებულები", cefr: "A1",
    summary: "in, on, at დროსა და ადგილთან.",
    explanation: `ქართულში კავშირს ბრუნვა და თანდებული გამოხატავს (*სახლში*), ინგლისურში კი წინდებული **სიტყვის წინ** დგას (*in the house*).

| | დრო | ადგილი |
|---|---|---|
| **in** | თვე, წელი, სეზონი: *in May, in 2020* | შიგნით, ქალაქი, ქვეყანა: *in Georgia* |
| **on** | დღე, თარიღი: *on Monday* | ზედაპირი: *on the table* |
| **at** | საათი: *at six, at night* | წერტილი: *at the bus stop, at work* |

მიმართულება: **to** (*go to school*), **into** (*into the room*), **from** (*from Batumi*).

*home*-ს წინდებული არ სჭირდება: *I go home.*`,
    examples: [["The meeting is at ten on Friday.", "შეხვედრა პარასკევს ათ საათზეა."], ["My birthday is in June.", "დაბადების დღე ივნისში მაქვს."], ["The keys are on the table.", "გასაღები მაგიდაზეა."], ["We walked to the station.", "სადგურამდე ფეხით წავედით."]],
    mistakes: [["I was born at 1998.", "I was born in 1998.", "წელთან in იხმარება."], ["See you in Monday.", "See you on Monday.", "დღესთან on იხმარება."], ["I go to home at six.", "I go home at six.", "home-ის წინ to არ გვჭირდება."]],
    practice: [
      ["fill", "The film starts ___ eight o'clock.", ["at"], "ფილმი რვა საათზე იწყება.", "საათთან at."],
      ["fill", "We have English ___ Tuesdays.", ["on"], "სამშაბათობით ინგლისური გვაქვს.", "დღესთან on."],
      ["fill", "It is very hot ___ August.", ["in"], "აგვისტოში ძალიან ცხელა.", "თვესთან in."],
      ["choose", "She lives ___ Kutaisi.", "in", "on", "at", "ქალაქთან in."],
      ["choose", "There is a picture ___ the wall.", "on", "in", "at", "კედელი ზედაპირია: on."],
      ["fix", "I am in work now.", "I am at work now.", "მყარი გამოთქმაა at work."],
    ],
    test: [
      ["My flight is ___ 5 May.", "on", "in", "at", "თარიღთან on."],
      ["He works ___ night.", "at", "in", "on", "მყარი გამოთქმაა at night."],
      ["The milk is ___ the fridge.", "in", "on", "at", "შიგნით არის: in."],
      ["Are you coming ___ the party?", "to", "at", "in", "მოძრაობის მიმართულებაა to."],
      ["We always ski ___ winter.", "in", "on", "at", "სეზონთან in."],
    ],
  },
];
