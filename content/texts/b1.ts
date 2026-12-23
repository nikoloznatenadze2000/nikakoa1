import type { ReadingContent } from "../types";

export const B1_TEXTS: ReadingContent[] = [
  {
    slug: "job-interview", kind: "DIALOGUE", cefr: "B1", en: "The job interview", ka: "გასაუბრება სამსახურზე",
    body: `Interviewer: Thank you for coming, Irakli. Could you tell me a little about yourself?

Irakli: Of course. I've been working as a receptionist for three years. Before that, I studied tourism in Batumi.

Interviewer: Why would you like to leave your current job?

Irakli: I enjoy it, but it's a very small hotel. I'd like to learn more and take on more responsibility.

Interviewer: Can you describe a difficult situation you have dealt with?

Irakli: Last summer our booking system stopped working, and two families arrived for the same room. I apologised, called a hotel across the road and paid for their taxi. One of the families came back this year.

Interviewer: That's impressive. What would you say is your weakness?

Irakli: I used to find it hard to ask for help. Now I ask earlier, because it saves everybody time.

Interviewer: Do you have any questions for us?

Irakli: Yes. What would my first month look like?

Interviewer: Good question. You would spend two weeks with an experienced colleague. We'll let you know our decision by Thursday.`,
    bodyKa: `ინტერვიუერი: გმადლობთ, რომ მობრძანდით, ირაკლი. შეგიძლიათ ცოტა რამ მიამბოთ თქვენ შესახებ?

ირაკლი: რა თქმა უნდა. სამი წელია, ადმინისტრატორად ვმუშაობ. მანამდე ბათუმში ტურიზმს ვსწავლობდი.

ინტერვიუერი: რატომ გსურთ ამჟამინდელი სამსახურის დატოვება?

ირაკლი: მომწონს, მაგრამ ძალიან პატარა სასტუმროა. მინდა მეტი ვისწავლო და მეტი პასუხისმგებლობა ავიღო.

ინტერვიუერი: შეგიძლიათ აღწეროთ რთული სიტუაცია, რომელსაც გაუმკლავდით?

ირაკლი: გასულ ზაფხულს დაჯავშნის სისტემა გაითიშა და ერთსა და იმავე ნომერში ორი ოჯახი მოვიდა. ბოდიში მოვიხადე, გზის გადაღმა სასტუმროში დავრეკე და ტაქსის ფული გადავუხადე. ერთ-ერთი ოჯახი წელს ისევ დაბრუნდა.

ინტერვიუერი: შთამბეჭდავია. რას იტყოდით, რა არის თქვენი სუსტი მხარე?

ირაკლი: ადრე დახმარების თხოვნა მიჭირდა. ახლა უფრო ადრე ვითხოვ, რადგან ეს ყველას დროს უზოგავს.

ინტერვიუერი: კითხვები ხომ არ გაქვთ ჩვენთან?

ირაკლი: დიახ. როგორი იქნებოდა ჩემი პირველი თვე?

ინტერვიუერი: კარგი კითხვაა. ორ კვირას გამოცდილ კოლეგასთან ერთად გაატარებდით. გადაწყვეტილებას ხუთშაბათამდე შეგატყობინებთ.`,
    grammar: "**Present Perfect Continuous** აჩვენებს, რაც წარსულში დაიწყო და დღესაც გრძელდება: *I**'ve been working** ... **for** three years.* ***used to*** ძველ ჩვევას აღწერს: *I **used to** find it hard* (ახლა აღარ).",
    questions: [["Why does Irakli want a new job?", "He wants to learn more.", "He doesn't like hotels.", "He lives too far away.", "I'd like to learn more and take on more responsibility."], ["What happened when the booking system failed?", "Two families had the same room.", "The hotel closed.", "He lost his job.", "two families arrived for the same room."], ["How has Irakli changed?", "He asks for help earlier.", "He works alone.", "He takes fewer risks.", "Now I ask earlier, because it saves everybody time."], ["What will happen by Thursday?", "He will hear the decision.", "He will start work.", "He will meet a colleague.", "We'll let you know our decision by Thursday."]],
    words: ["colleague", "enjoy", "summer"],
  },
  {
    slug: "dancing-goats", kind: "ARTICLE", cefr: "B1", en: "The dancing goats", ka: "მოცეკვავე თხები",
    body: `Nobody knows exactly who discovered coffee, but there is a popular legend about it. According to the story, a young Ethiopian goatherd called Kaldi noticed that his goats were behaving strangely. They had eaten the red berries of a certain bush, and instead of sleeping, they danced all night.

Kaldi took the berries to a monastery. A monk thought they were dangerous and threw them into the fire. Soon a wonderful smell filled the room. The monks collected the roasted beans, put them in hot water and drank it. That night they stayed awake through their long prayers without any difficulty.

The legend was probably invented centuries later, but part of it is true: coffee plants do grow wild in the forests of Ethiopia. From there the drink travelled to Yemen, then to Istanbul, and finally to the rest of the world.

Today more than two billion cups are drunk every day. So if you are reading this with a coffee in your hand, you may want to thank a goat.`,
    bodyKa: `ზუსტად არავინ იცის, ვინ აღმოაჩინა ყავა, მაგრამ ამაზე პოპულარული ლეგენდა არსებობს. ამბის მიხედვით, ახალგაზრდა ეთიოპელმა მეთხემ, სახელად კალდიმ, შენიშნა, რომ მისი თხები უცნაურად იქცეოდნენ. მათ ერთი ბუჩქის წითელი კენკრა ეჭამათ და ძილის ნაცვლად მთელი ღამე ცეკვავდნენ.

კალდიმ კენკრა მონასტერში წაიღო. ბერმა ის საშიშად ჩათვალა და ცეცხლში მოისროლა. მალე ოთახი შესანიშნავმა სურნელმა აავსო. ბერებმა მოხალული მარცვლები შეაგროვეს, ცხელ წყალში ჩაყარეს და დალიეს. იმ ღამეს ხანგრძლივი ლოცვის დროს სულ არ გასჭირვებიათ სიფხიზლე.

ლეგენდა ალბათ საუკუნეების შემდეგ მოიგონეს, მაგრამ მისი ნაწილი სიმართლეა: ყავის მცენარე ეთიოპიის ტყეებში მართლაც ველურად იზრდება. იქიდან სასმელი იემენში მოხვდა, შემდეგ სტამბოლში და ბოლოს დანარჩენ მსოფლიოში.

დღეს ყოველდღიურად ორ მილიარდზე მეტ ფინჯანს სვამენ. ასე რომ, თუ ამას ყავით ხელში კითხულობ, იქნებ თხისთვის მადლობის გადახდა გინდოდეს.`,
    grammar: "**Past Perfect** უფრო ადრინდელ მოქმედებას აჩვენებს: *They **had eaten** the berries, and ... they danced.* ხაზგასმა **do**-თი: *coffee plants **do** grow wild* (მართლაც იზრდება).",
    questions: [["What did Kaldi notice?", "His goats were behaving strangely.", "His goats were ill.", "Some goats were lost.", "his goats were behaving strangely."], ["Why did the monk throw the berries into the fire?", "He thought they were dangerous.", "He wanted to roast them.", "He was cold.", "A monk thought they were dangerous."], ["Which part of the legend is true?", "Coffee grows wild in Ethiopia.", "Goats can dance.", "Monks invented the drink.", "coffee plants do grow wild in the forests of Ethiopia."], ["Where did coffee travel first from Ethiopia?", "to Yemen", "to Istanbul", "to Italy", "From there the drink travelled to Yemen."]],
    words: ["coffee", "dangerous", "dance"],
  },
  {
    slug: "a-year-in-lisbon", kind: "STORY", cefr: "B1", en: "A year in Lisbon", ka: "ერთი წელი ლისაბონში",
    body: `When I moved to Lisbon, I thought the language would be the biggest problem. I was wrong. The biggest problem was Sunday.

During the week I was busy with work. But on Sundays the other people in my building had lunch with their families, and I could hear them laughing through the wall. I used to call my mother and pretend that everything was fine.

One Sunday I decided to do something about it. I made far too much lobio, knocked on the door opposite and said, in terrible Portuguese, "I have a lot of food and no friends." The old man who opened the door looked at me, then at the pot. "Come in," he said. "We have the opposite problem."

I still live in Lisbon. My Portuguese has improved, although I still make mistakes. And if you walk past our building on a Sunday, you will probably hear us through the wall.`,
    bodyKa: `როცა ლისაბონში გადავედი, მეგონა, რომ ყველაზე დიდი პრობლემა ენა იქნებოდა. ვცდებოდი. ყველაზე დიდი პრობლემა კვირადღე იყო.

სამუშაო დღეებში საქმით ვიყავი დაკავებული. კვირაობით კი ჩემი კორპუსის სხვა მცხოვრებლები ოჯახებთან ერთად სადილობდნენ და კედლიდან მათი სიცილი მესმოდა. დედაჩემს ვურეკავდი ხოლმე და თავს ისე ვაჩვენებდი, თითქოს ყველაფერი კარგად იყო.

ერთ კვირას გადავწყვიტე, რამე მეღონა. ძალიან ბევრი ლობიო მოვხარშე, მოპირდაპირე კარზე დავაკაკუნე და საშინელი პორტუგალიურით ვთქვი: „ბევრი საჭმელი მაქვს და არც ერთი მეგობარი“. მოხუცმა, რომელმაც კარი გააღო, ჯერ მე შემომხედა, მერე ქვაბს. „შემოდი, - მითხრა. - ჩვენ პირიქით გვაქვს საქმე“.

დღემდე ლისაბონში ვცხოვრობ. ჩემი პორტუგალიური გაუმჯობესდა, თუმცა შეცდომებს კვლავ ვუშვებ. და თუ კვირას ჩვენს კორპუსს ჩაუვლით, კედლიდან, ალბათ, ჩვენს ხმას გაიგონებთ.`,
    grammar: "**would** წარსულში მომავალია: *I thought the language **would** be the biggest problem.* გრძნობის ზმნებთან **-ing**: *I could hear them **laughing***. დათმობა: ***although** I still make mistakes*.",
    questions: [["Why were Sundays difficult?", "The writer felt lonely.", "The shops were closed.", "There was too much work.", "სხვები ოჯახებთან ერთად იყვნენ, ავტორი კი მარტო."], ["What did the writer do one Sunday?", "took food to a neighbour", "went to a restaurant", "flew home", "I made far too much lobio, knocked on the door opposite."], ["What did the old man mean by 'the opposite problem'?", "They had many friends but little food.", "They had too much food.", "They didn't like guests.", "პირიქით: ბევრი მეგობარი, ცოტა საჭმელი."], ["How is life now?", "The writer has company on Sundays.", "The writer wants to leave.", "The writer speaks perfect Portuguese.", "you will probably hear us through the wall."]],
    words: ["improve", "building"],
  },
  {
    slug: "library-of-things", kind: "NEWS", cefr: "B1", en: "A library without books", ka: "ბიბლიოთეკა წიგნების გარეშე",
    body: `How often do you use your drill? If you are like most people, the answer is a few minutes a year. A new kind of library wants to change the way we think about owning things.

At the Library of Things, which opened in an old post office last spring, members can borrow almost anything except books: tents, ladders, sewing machines, even a chocolate fountain. Membership costs ten euros a month, and most items can be kept for a week.

"People come for a drill and stay for a chat," says Sofia Marks, who started the project with two neighbours. The library has already lent out more than three thousand items. Only nine have been broken, and one, a tent, has never been returned.

Similar projects have appeared in many cities. Supporters say they save money and reduce waste. Critics point out that they depend on volunteers, who may lose interest. For now, however, the biggest problem is popularity: there is a waiting list of five weeks for the chocolate fountain.`,
    bodyKa: `რამდენად ხშირად იყენებ დრელს? თუ უმეტესობას ჰგავხარ, პასუხია: წელიწადში რამდენიმე წუთი. ახალი ტიპის ბიბლიოთეკას სურს შეცვალოს ჩვენი დამოკიდებულება ნივთების ფლობისადმი.

„ნივთების ბიბლიოთეკაში“, რომელიც გასულ გაზაფხულზე ძველ ფოსტაში გაიხსნა, წევრებს თითქმის ყველაფრის თხოვება შეუძლიათ წიგნების გარდა: კარვების, კიბეების, საკერავი მანქანების და შოკოლადის შადრევნისაც კი. წევრობა თვეში ათი ევრო ღირს და ნივთების უმეტესობის დატოვება ერთი კვირით შეიძლება.

„ადამიანები დრელისთვის მოდიან და სასაუბროდ რჩებიან“, - ამბობს სოფია მარქსი, რომელმაც პროექტი ორ მეზობელთან ერთად დაიწყო. ბიბლიოთეკამ უკვე სამი ათასზე მეტი ნივთი გაათხოვა. მხოლოდ ცხრა გატეხეს, ერთი კი, კარავი, აღარ დაუბრუნებიათ.

მსგავსი პროექტები ბევრ ქალაქში გაჩნდა. მომხრეები ამბობენ, რომ ისინი ფულს ზოგავს და ნარჩენებს ამცირებს. კრიტიკოსები აღნიშნავენ, რომ ისინი მოხალისეებზეა დამოკიდებული, რომლებმაც შეიძლება ინტერესი დაკარგონ. თუმცა ჯერჯერობით ყველაზე დიდი პრობლემა პოპულარობაა: შოკოლადის შადრევანზე ხუთკვირიანი რიგია.`,
    grammar: "**Present Perfect** ახალ ამბებში შედეგს აჩვენებს: *has already **lent out**, have **appeared***. ვნებითი: *Only nine **have been broken**.* ***which*** და ***who*** დამატებით ინფორმაციას იწყებს მძიმის შემდეგ.",
    questions: [["What can people borrow?", "useful things", "only books", "money", "members can borrow almost anything except books."], ["What does 'People come for a drill and stay for a chat' suggest?", "The library is a social place.", "The drills are bad.", "People wait too long.", "ადამიანები საურთიერთოდაც მოდიან."], ["What worries the critics?", "It depends on volunteers.", "It is too expensive.", "Things are never returned.", "they depend on volunteers, who may lose interest."], ["What is the biggest problem now?", "It is too popular.", "It has no money.", "It has no building.", "the biggest problem is popularity."]],
    words: ["borrow", "neighbour", "save"],
  },
  {
    slug: "answer-to-a-complaint", kind: "BUSINESS", cefr: "B1", en: "An answer to a complaint", ka: "პასუხი საჩივარზე",
    body: `Subject: Your order 5518

Dear Mr Beridze,

Thank you for your message of 2 October. I am very sorry that your coffee machine arrived with a broken lid, and that nobody answered your first email.

I have looked into what happened. The machine was packed correctly, but the box was damaged during delivery. Your email was sent to an old address which we no longer check. This was our mistake, and we have now removed that address from our website.

A new machine was sent to you this morning and should arrive within three working days. You do not need to return the broken one. We have also refunded the delivery charge.

If there is anything else I can do, please reply directly to this email. It comes to me, not to a machine.

Yours sincerely, Nana Tsereteli, Customer Service Manager`,
    bodyKa: `თემა: თქვენი შეკვეთა 5518

ბატონო ბერიძე,

გმადლობთ 2 ოქტომბრის წერილისთვის. ძალიან ვწუხვარ, რომ თქვენი ყავის აპარატი გატეხილი თავსახურით მოვიდა და რომ თქვენს პირველ წერილს არავინ უპასუხა.

გავარკვიე, რა მოხდა. აპარატი სწორად იყო შეფუთული, მაგრამ ყუთი მიწოდებისას დაზიანდა. თქვენი წერილი ძველ მისამართზე გაიგზავნა, რომელსაც აღარ ვამოწმებთ. ეს ჩვენი შეცდომა იყო და ის მისამართი საიტიდან უკვე წავშალეთ.

ახალი აპარატი დღეს დილით გამოგიგზავნეთ და სამ სამუშაო დღეში უნდა მიიღოთ. გატეხილის დაბრუნება არ გჭირდებათ. მიწოდების საფასურიც დაგიბრუნეთ.

თუ კიდევ რამით შემიძლია დახმარება, გთხოვთ, პირდაპირ ამ წერილს უპასუხოთ. ის ჩემთან მოდის და არა მანქანასთან.

პატივისცემით, ნანა წერეთელი, მომხმარებელთა მომსახურების მენეჯერი`,
    grammar: "**ვნებითი გვარი** ყურადღებას ფაქტზე ამახვილებს და არა დამნაშავეზე: *the box **was damaged**, a new machine **was sent***. სანამ მიზეზს ახსნი, ბოდიში კონკრეტული იყოს: *I am very sorry **that**...*",
    questions: [["What was wrong with the machine?", "Its lid was broken.", "It was the wrong colour.", "It never arrived.", "your coffee machine arrived with a broken lid."], ["Why did nobody answer the first email?", "It went to an old address.", "The office was closed.", "It was too long.", "Your email was sent to an old address which we no longer check."], ["What should Mr Beridze do with the broken machine?", "nothing", "send it back", "repair it", "You do not need to return the broken one."], ["What did the company do about the delivery charge?", "gave the money back", "added it to the bill", "asked for it again", "We have also refunded the delivery charge."]],
    words: ["customer", "email"],
  },
  {
    slug: "cv-that-gets-read", kind: "PROFESSIONAL", cefr: "B1", en: "A CV that gets read", ka: "რეზიუმე, რომელსაც წაიკითხავენ",
    body: `Many employers look at a CV for less than a minute before they decide what to do with it. That sounds unfair, but it also tells you what to do: make the important things easy to find.

Keep it short. One page is enough if you have worked for less than ten years. Put your most recent job first, and leave out anything that doesn't help. Nobody needs to know which primary school you went to.

Write about results, not duties. "Responsible for sales" says very little. "Increased sales by 20 percent in one year" says a lot. If you don't have numbers, describe something that you improved.

Read the job advert carefully and use the same words. If the company is looking for "teamwork", don't make them guess that "I get on with people" means the same thing.

Finally, ask somebody else to check it. Your own mistakes are almost invisible to you, but they are the first thing a stranger will notice.`,
    bodyKa: `ბევრი დამსაქმებელი რეზიუმეს ერთ წუთზე ნაკლებ ხანს უყურებს, სანამ გადაწყვეტს, რა უქნას. ეს უსამართლოდ ჟღერს, მაგრამ იმასაც გკარნახობს, რა უნდა გააკეთო: მნიშვნელოვანი ადვილად საპოვნი გახადე.

მოკლედ დაწერე. ერთი გვერდი საკმარისია, თუ ათ წელზე ნაკლები გიმუშავია. ბოლო სამსახური პირველი დაწერე და გამოტოვე ყველაფერი, რაც არ გეხმარება. არავის სჭირდება იცოდეს, რომელ დაწყებით სკოლაში დადიოდი.

შედეგებზე წერე და არა მოვალეობებზე. „პასუხისმგებელი გაყიდვებზე“ ძალიან ცოტას ამბობს. „ერთ წელიწადში გაყიდვები 20 პროცენტით გავზარდე“ ბევრს ამბობს. თუ ციფრები არ გაქვს, აღწერე ის, რაც გააუმჯობესე.

ვაკანსია ყურადღებით წაიკითხე და იგივე სიტყვები გამოიყენე. თუ კომპანია „გუნდურ მუშაობას“ ეძებს, ნუ აიძულებ გამოიცნონ, რომ „ადამიანებთან კარგად ვურთიერთობ“ იმავეს ნიშნავს.

დაბოლოს, სხვას სთხოვე შემოწმება. საკუთარი შეცდომები შენთვის თითქმის უხილავია, უცნობი კი მათ პირველ რიგში შეამჩნევს.`,
    grammar: "ბრძანებითი რჩევისთვის: ***Keep** it short, **leave out**..., **ask** somebody*. პრეფიქსები **un-** და **in-** მნიშვნელობას უარყოფს: ***un**fair, **in**visible*.",
    questions: [["What is the main advice?", "Make important things easy to find.", "Write as much as possible.", "Use a nice colour.", "make the important things easy to find."], ["Which sentence is best for a CV?", "Increased sales by 20 percent", "Responsible for sales", "I like selling things", "შედეგი უფრო მეტს ამბობს, ვიდრე მოვალეობა."], ["Why should you use words from the advert?", "so that employers don't have to guess", "because it is the law", "to make the CV longer", "don't make them guess."], ["Why ask somebody else to check?", "We don't see our own mistakes.", "They know the employer.", "It is faster.", "Your own mistakes are almost invisible to you."]],
    words: ["improve"],
  },
  {
    slug: "wine-under-the-ground", kind: "ARTICLE", cefr: "B1", en: "Wine under the ground", ka: "ღვინო მიწის ქვეშ",
    body: `If you visit a traditional wine cellar in Georgia, you may not see any wine at all. You will see a clean floor with round holes in it. The wine is under your feet.

Georgians have made wine in large clay vessels called qvevri for thousands of years. In 2017 scientists announced that pieces of pottery found south of Tbilisi contained traces of wine from about 6000 BC. That makes it some of the oldest evidence of winemaking in the world.

The method is simple but needs patience. The grapes are pressed, and the juice goes into the qvevri, often together with the skins and stems. Then the vessel is closed and left under the ground, where the temperature hardly changes, for about six months. White grapes treated in this way give a wine that is deep yellow or even orange.

For a while it seemed that the qvevri would disappear, because factories preferred steel. But in 2013 UNESCO added the tradition to its list of cultural heritage, and today winemakers from Italy to California are burying clay in their gardens.`,
    bodyKa: `თუ საქართველოში ტრადიციულ მარანს ეწვევით, შეიძლება ღვინო საერთოდ ვერ დაინახოთ. დაინახავთ სუფთა იატაკს მრგვალი ხვრელებით. ღვინო თქვენს ფეხქვეშაა.

ქართველები ათასობით წელია, ღვინოს თიხის დიდ ჭურჭელში, ქვევრში აყენებენ. 2017 წელს მეცნიერებმა განაცხადეს, რომ თბილისის სამხრეთით ნაპოვნი თიხის ჭურჭლის ნატეხები დაახლოებით ჩვენს წელთაღრიცხვამდე 6000 წლის ღვინის კვალს შეიცავდა. ეს მეღვინეობის ერთ-ერთი უძველესი მტკიცებულებაა მსოფლიოში.

მეთოდი მარტივია, მაგრამ მოთმინებას მოითხოვს. ყურძენს წურავენ და წვენი ქვევრში ჩადის, ხშირად ჭაჭასთან ერთად. შემდეგ ჭურჭელს ხურავენ და დაახლოებით ექვსი თვით მიწის ქვეშ ტოვებენ, სადაც ტემპერატურა თითქმის არ იცვლება. ასე დამუშავებული თეთრი ყურძენი მუქ ყვითელ ან ნარინჯისფერ ღვინოსაც კი იძლევა.

ერთხანს ჩანდა, რომ ქვევრი გაქრებოდა, რადგან ქარხნები ფოლადს ამჯობინებდნენ. მაგრამ 2013 წელს იუნესკომ ეს ტრადიცია კულტურული მემკვიდრეობის სიაში შეიტანა და დღეს მეღვინეები იტალიიდან კალიფორნიამდე თიხას საკუთარ ბაღებში ფლავენ.`,
    grammar: "შემოკლებული განსაზღვრება: *pottery **found** south of Tbilisi* = *that was found*. პროცესს **ვნებითი გვარი** აღწერს: *The grapes **are pressed**, the vessel **is closed***.",
    questions: [["Where is the wine kept?", "in vessels under the ground", "in steel tanks", "in bottles on the wall", "The wine is under your feet."], ["Why is the pottery important?", "It shows very old winemaking.", "It is beautiful.", "It is still used.", "some of the oldest evidence of winemaking in the world."], ["Why is the vessel put under the ground?", "The temperature hardly changes there.", "It is hidden from guests.", "It is cheaper.", "where the temperature hardly changes."], ["What has happened since 2013?", "Interest in qvevri has grown abroad.", "Factories stopped using steel.", "The tradition disappeared.", "winemakers from Italy to California are burying clay."]],
    words: [],
  },
];
