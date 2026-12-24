import { MORE_LISTENING } from "./listening-more";
import type { ListeningContent } from "./types";

/** Original recordings. "Name: line" gives every speaker a separate voice; plain lines are narrated. */
export const LISTENING: ListeningContent[] = [
  {
    slug: "cafe-order", kind: "CONVERSATION", cefr: "A1", accent: "US", en: "Two coffees, please", ka: "ორი ყავა, გთხოვთ",
    transcript: "Emma: Good morning! What can I get you?\nJack: Two coffees, please. One with milk and one black.\nEmma: Anything to eat?\nJack: Yes, one piece of apple cake.\nEmma: That is nine dollars, please.\nJack: Here is ten. Keep the change.\nEmma: Thank you! Have a nice day.",
    transcriptKa: "ემა: დილა მშვიდობისა! რას ინებებთ?\nჯეკი: ორი ყავა, გთხოვთ. ერთი რძით და ერთი შავი.\nემა: საჭმელს ხომ არ ინებებთ?\nჯეკი: დიახ, ვაშლის ნამცხვრის ერთი ნაჭერი.\nემა: ცხრა დოლარი, გთხოვთ.\nჯეკი: აი, ათი. ხურდა დაიტოვეთ.\nემა: გმადლობთ! კარგ დღეს გისურვებთ.",
    questions: [
      ["How many coffees does Jack order?", "two", "one", "three", "ჯეკი ამბობს: Two coffees, please."],
      ["What does Jack eat?", "apple cake", "a sandwich", "nothing", "one piece of apple cake: ვაშლის ნამცხვარი."],
      ["How much does it cost?", "nine dollars", "ten dollars", "five dollars", "ფასი ცხრა დოლარია, ათი კი ჯეკმა გადაიხადა."],
    ],
    words: ["coffee", "apple", "cake"],
  },
  {
    slug: "lost-umbrella", kind: "EVERYDAY", cefr: "A1", accent: "GB", en: "Where is my umbrella?", ka: "სად არის ჩემი ქოლგა?",
    transcript: "Sophie: Dad, where is my umbrella? It is raining.\nHarry: Is it in your room?\nSophie: No. It is not under the bed, and it is not behind the door.\nHarry: What colour is it?\nSophie: It is yellow.\nHarry: Oh! There is a yellow umbrella in my car.\nSophie: That is mine! Can I have the keys, please?",
    transcriptKa: "სოფი: მამა, სად არის ჩემი ქოლგა? წვიმს.\nჰარი: შენს ოთახში ხომ არ არის?\nსოფი: არა. არც საწოლის ქვეშაა და არც კარის უკან.\nჰარი: რა ფერია?\nსოფი: ყვითელი.\nჰარი: ოჰ! ჩემს მანქანაში ყვითელი ქოლგაა.\nსოფი: ის ჩემია! შეგიძლია გასაღები მომცე?",
    questions: [
      ["What is the weather like?", "It is raining.", "It is sunny.", "It is snowing.", "სოფი ამბობს: It is raining."],
      ["What colour is the umbrella?", "yellow", "red", "blue", "It is yellow."],
      ["Where is the umbrella?", "in the car", "under the bed", "behind the door", "ქოლგა მამის მანქანაშია."],
    ],
    words: ["umbrella", "rain", "door", "bed"],
  },
  {
    slug: "weekend-plans", kind: "EVERYDAY", cefr: "A2", accent: "US", en: "Weekend plans", ka: "შაბათ-კვირის გეგმა",
    transcript: "Emma: Are you doing anything on Saturday?\nJack: I'm going to help my brother move. He found a new apartment downtown.\nEmma: That sounds tiring. What about Sunday?\nJack: Sunday is free. Why?\nEmma: A few of us are going hiking. We're leaving at eight.\nJack: Eight in the morning? On a Sunday?\nEmma: Come on! We'll be back by three, and there's a great pizza place near the trail.\nJack: Okay, you had me at pizza. I'll bring some water and snacks.",
    transcriptKa: "ემა: შაბათს რამეს აპირებ?\nჯეკი: ჩემს ძმას გადასვლაში უნდა დავეხმარო. ცენტრში ახალი ბინა იპოვა.\nემა: დამღლელი ჩანს. კვირას რას შვრები?\nჯეკი: კვირას თავისუფალი ვარ. რატომ?\nემა: რამდენიმენი სალაშქროდ მივდივართ. რვაზე გავდივართ.\nჯეკი: დილის რვაზე? კვირას?\nემა: კარგი რა! სამისთვის დავბრუნდებით, ბილიკთან კი შესანიშნავი პიცერიაა.\nჯეკი: კარგი, პიცამ დამარწმუნა. წყალსა და წასახემსებელს წამოვიღებ.",
    questions: [
      ["What is Jack doing on Saturday?", "helping his brother move", "going hiking", "eating pizza", "ჯეკი ძმას ახალ ბინაში გადასვლაში ეხმარება."],
      ["What time does the hiking group leave?", "at eight", "at three", "at nine", "We're leaving at eight. სამზე ბრუნდებიან."],
      ["What makes Jack agree?", "the pizza", "the weather", "his brother", "you had me at pizza ნიშნავს, რომ პიცამ დაარწმუნა."],
      ["What will Jack bring?", "water and snacks", "pizza", "a map", "I'll bring some water and snacks."],
    ],
    words: ["apartment"],
  },
  {
    slug: "city-library-news", kind: "NEWS", cefr: "A2", accent: "GB", en: "Local news: a new library", ka: "ადგილობრივი ამბები: ახალი ბიბლიოთეკა",
    transcript: "Good evening. This is the local news.\nA new library opened in the city centre this morning. More than five hundred people came to the opening.\nThe building has three floors, a small café and a quiet garden. Children can join free reading clubs every Saturday.\nThe old library closed two years ago because the roof was not safe.\nThe new library is open from nine to eight, Monday to Saturday.\nAnd now, the weather. Tomorrow will be cold but dry.",
    transcriptKa: "საღამო მშვიდობისა. ეს ადგილობრივი ამბებია.\nდღეს დილით ქალაქის ცენტრში ახალი ბიბლიოთეკა გაიხსნა. გახსნას ხუთასზე მეტი ადამიანი დაესწრო.\nშენობას სამი სართული, პატარა კაფე და წყნარი ბაღი აქვს. ბავშვებს ყოველ შაბათს უფასო მკითხველთა კლუბში გაწევრება შეუძლიათ.\nძველი ბიბლიოთეკა ორი წლის წინ დაიხურა, რადგან სახურავი უსაფრთხო არ იყო.\nახალი ბიბლიოთეკა ღიაა ცხრიდან რვამდე, ორშაბათიდან შაბათის ჩათვლით.\nახლა კი ამინდი. ხვალ ცივი, მაგრამ მშრალი დღე იქნება.",
    questions: [
      ["When did the new library open?", "this morning", "two years ago", "on Saturday", "A new library opened this morning."],
      ["Why did the old library close?", "The roof was not safe.", "It was too small.", "It had no books.", "მიზეზი: the roof was not safe."],
      ["When is the library closed?", "on Sundays", "on Saturdays", "on Mondays", "ღიაა ორშაბათიდან შაბათის ჩათვლით, ანუ კვირას დაკეტილია."],
      ["What will the weather be like tomorrow?", "cold and dry", "warm and wet", "cold and wet", "cold but dry."],
    ],
    words: ["weather", "building"],
  },
  {
    slug: "job-interview", kind: "INTERVIEW", cefr: "B1", accent: "US", en: "A job interview", ka: "გასაუბრება",
    transcript: "Emma: Thanks for coming in, Jack. Could you tell me a little about yourself?\nJack: Sure. I've worked in customer support for four years, most recently at a travel company.\nEmma: Why did you decide to leave?\nJack: I enjoyed it, but I had learned everything I could there. I'd like to manage a small team.\nEmma: Can you describe a difficult situation and how you handled it?\nJack: Last winter a storm cancelled two hundred flights in one night. Customers were angry, so we called each of them before they called us. Complaints fell by half.\nEmma: Impressive. Do you have any questions for me?\nJack: Yes. What would success look like in the first six months?\nEmma: Good question. We'd expect you to know the product and to reduce our reply time.",
    transcriptKa: "ემა: გმადლობთ, რომ მობრძანდით, ჯეკ. ცოტა რამეს მოგვიყვებით თქვენზე?\nჯეკი: რა თქმა უნდა. ოთხი წელია მომხმარებელთა მხარდაჭერაში ვმუშაობ, ბოლოს ტურისტულ კომპანიაში ვიყავი.\nემა: რატომ გადაწყვიტეთ წამოსვლა?\nჯეკი: მომწონდა, მაგრამ იქ უკვე ყველაფერი ვისწავლე, რაც შემეძლო. მცირე გუნდის მართვა მინდა.\nემა: შეგიძლიათ აღწეროთ რთული სიტუაცია და როგორ გაართვით თავი?\nჯეკი: შარშან ზამთარში ქარიშხლის გამო ერთ ღამეში ორასი რეისი გაუქმდა. მომხმარებლები გაბრაზებულები იყვნენ, ამიტომ ჩვენ დავურეკეთ თითოეულს, სანამ თავად დაგვირეკავდნენ. საჩივრები განახევრდა.\nემა: შთამბეჭდავია. ჩემთან კითხვები გაქვთ?\nჯეკი: დიახ. რა ჩაითვლება წარმატებად პირველ ექვს თვეში?\nემა: კარგი კითხვაა. ველით, რომ პროდუქტი გეცოდინებათ და პასუხის დროს შეამცირებთ.",
    questions: [
      ["How long has Jack worked in customer support?", "four years", "six months", "two years", "I've worked in customer support for four years."],
      ["Why does he want to leave his job?", "He wants to manage a team.", "The salary is low.", "He had a conflict.", "I'd like to manage a small team."],
      ["What did Jack's team do during the storm?", "called customers first", "closed the phone lines", "waited for complaints", "ისინი თავად ურეკავდნენ მომხმარებლებს."],
      ["What does Emma expect in the first six months?", "a shorter reply time", "two hundred new customers", "a new product", "to reduce our reply time: პასუხის დროის შემცირება."],
    ],
    words: ["customer", "manage", "complaint"],
  },
  {
    slug: "late-delivery", kind: "BUSINESS", cefr: "B1", accent: "GB", premium: true, en: "A late delivery", ka: "დაგვიანებული მიწოდება",
    transcript: "Harry: Good afternoon, Northway Supplies. Harry speaking.\nSophie: Hello, this is Sophie Lane from Bright Offices. I'm calling about an order that should have arrived on Tuesday.\nHarry: I'm sorry to hear that. Could you give me the order number?\nSophie: It's four seven one nine. We ordered twenty desks.\nHarry: Let me check. I see. Fifteen are ready, but five are still at the factory.\nSophie: That's a problem. We have new staff starting on Monday.\nHarry: I understand. I could send fifteen tomorrow and the rest next Wednesday, with no delivery charge.\nSophie: That would work. Could you confirm it by email?\nHarry: Of course. You'll have it within the hour.",
    transcriptKa: "ჰარი: შუადღე მშვიდობისა, „ნორთვეი საფლაის“. ჰარი გისმენთ.\nსოფი: გამარჯობა, სოფი ლეინი ვარ „ბრაით ოფისიდან“. შეკვეთის გამო გირეკავთ, რომელიც სამშაბათს უნდა მოსულიყო.\nჰარი: ვწუხვარ. შეკვეთის ნომერს მეტყვით?\nსოფი: ოთხი, შვიდი, ერთი, ცხრა. ოცი მაგიდა შევუკვეთეთ.\nჰარი: გადავამოწმებ. გასაგებია. თხუთმეტი მზადაა, ხუთი კი ჯერ ქარხანაშია.\nსოფი: ეს პრობლემაა. ორშაბათს ახალი თანამშრომლები იწყებენ.\nჰარი: მესმის. შემიძლია თხუთმეტი ხვალ გამოგიგზავნოთ, დანარჩენი კი შემდეგ ოთხშაბათს, მიწოდების საფასურის გარეშე.\nსოფი: ეს მოგვიხდებოდა. ელფოსტით დამიდასტურებთ?\nჰარი: რა თქმა უნდა. ერთ საათში მიიღებთ.",
    questions: [
      ["What did Sophie order?", "twenty desks", "fifteen chairs", "five computers", "We ordered twenty desks."],
      ["Why is the delay a problem?", "New staff start on Monday.", "The office is closing.", "The desks are too expensive.", "ორშაბათს ახალი თანამშრომლები იწყებენ."],
      ["What does Harry offer?", "two deliveries with no charge", "a full refund", "a cheaper desk", "ორ ნაწილად მიწოდება, საფასურის გარეშე."],
      ["What does Sophie ask for at the end?", "an email confirmation", "a phone call", "a new order number", "Could you confirm it by email?"],
    ],
    words: ["order", "email"],
  },
  {
    slug: "why-we-sleep", kind: "EDUCATIONAL", cefr: "B1", accent: "US", en: "Why do we sleep?", ka: "რატომ გვძინავს?",
    transcript: "Every night we lie still for hours and forget the world. It seems like a waste of time, so why do we do it?\nScientists have found that the brain is very busy during sleep. It sorts the memories of the day, keeps what is useful and lets the rest go.\nThe body works too. Muscles repair themselves, and the immune system becomes stronger.\nStudents who sleep well after studying remember more than students who stay awake all night.\nSo the next time you have an exam, close your book, turn off your phone, and go to bed.",
    transcriptKa: "ყოველ ღამე საათობით უძრავად ვწევართ და სამყარო გვავიწყდება. დროის კარგვად გვეჩვენება, მაშ რატომ ვაკეთებთ ამას?\nმეცნიერებმა აღმოაჩინეს, რომ ძილის დროს ტვინი ძალიან დატვირთულია. ის დღის მოგონებებს ახარისხებს, სასარგებლოს ინახავს, დანარჩენს კი უშვებს.\nსხეულიც მუშაობს. კუნთები აღდგება და იმუნური სისტემა ძლიერდება.\nსტუდენტებს, რომლებსაც სწავლის შემდეგ კარგად სძინავთ, უფრო მეტი ახსოვთ, ვიდრე მათ, ვინც მთელი ღამე ფხიზლობს.\nასე რომ, შემდეგ ჯერზე, როცა გამოცდა გექნება, დახურე წიგნი, გამორთე ტელეფონი და დაიძინე.",
    questions: [
      ["What does the brain do during sleep?", "sorts memories", "stops working", "learns new words", "It sorts the memories of the day."],
      ["What happens to the body?", "Muscles repair themselves.", "The immune system rests.", "It uses no energy.", "Muscles repair themselves."],
      ["Who remembers more?", "students who sleep after studying", "students who stay awake", "students who study in bed", "ვინც სწავლის შემდეგ იძინებს."],
      ["What is the speaker's advice before an exam?", "go to bed", "study all night", "drink coffee", "დასკვნა: go to bed."],
    ],
    words: ["sleep", "exam", "rest"],
  },
  {
    slug: "quarterly-results", kind: "BUSINESS", cefr: "B2", accent: "US", premium: true, en: "The quarterly results", ka: "კვარტალური შედეგები",
    transcript: "Emma: Let's look at the numbers. Revenue rose by twelve percent compared with the same quarter last year.\nJack: That's encouraging. What about profit?\nEmma: Profit was flat. Shipping costs went up sharply, and we hired eleven people.\nJack: So the growth paid for itself, but nothing more.\nEmma: Exactly. If shipping prices stay where they are, we'll need to review our suppliers.\nJack: Could we raise our own prices?\nEmma: We could, but our customers are sensitive to price. I'd rather renegotiate the shipping contract first.\nJack: Agreed. Let's prepare three offers and compare them before the end of the month.",
    transcriptKa: "ემა: ციფრებს გადავხედოთ. შემოსავალი შარშანდელ იმავე კვარტალთან შედარებით თორმეტი პროცენტით გაიზარდა.\nჯეკი: გამამხნევებელია. მოგება?\nემა: მოგება არ შეცვლილა. ტრანსპორტირების ხარჯი მკვეთრად გაიზარდა და თერთმეტი ადამიანი ავიყვანეთ.\nჯეკი: ანუ ზრდამ საკუთარი თავი დაფარა და მეტი არაფერი.\nემა: ზუსტად. თუ ტრანსპორტირების ფასი ასე დარჩება, მომწოდებლების გადახედვა მოგვიწევს.\nჯეკი: ჩვენი ფასების აწევა შეგვიძლია?\nემა: შეგვიძლია, მაგრამ ჩვენი მომხმარებელი ფასზე მგრძნობიარეა. მირჩევნია, ჯერ ტრანსპორტირების ხელშეკრულებაზე ხელახლა მოვილაპარაკოთ.\nჯეკი: გეთანხმები. მოვამზადოთ სამი შემოთავაზება და თვის ბოლომდე შევადაროთ.",
    questions: [
      ["What happened to revenue?", "It rose by twelve percent.", "It was flat.", "It fell sharply.", "Revenue rose by twelve percent."],
      ["Why didn't profit grow?", "Shipping costs and hiring increased.", "Customers left.", "Prices were cut.", "ხარჯი გაიზარდა: ტრანსპორტირება და ახალი თანამშრომლები."],
      ["Why doesn't Emma want to raise prices?", "Customers are sensitive to price.", "It is against the law.", "Suppliers would complain.", "our customers are sensitive to price."],
      ["What will they do next?", "compare three offers", "hire more people", "close a warehouse", "prepare three offers and compare them."],
    ],
    words: ["revenue", "profit", "supplier", "contract"],
  },
  {
    slug: "young-farmer", kind: "INTERVIEW", cefr: "B2", accent: "GB", en: "From the city to the vineyard", ka: "ქალაქიდან ვენახში",
    transcript: "Sophie: You gave up a career in advertising to grow grapes. Did your friends think you were mad?\nHarry: Most of them did. My mother still hopes it's a phase.\nSophie: What was the hardest part?\nHarry: Learning to wait. In advertising you see results within a week. A vine needs three years before it gives you anything worth drinking.\nSophie: Have you ever regretted it?\nHarry: Once. Hail destroyed almost the whole harvest in ten minutes. I sat in the mud and laughed, because there was nothing else to do.\nSophie: And yet you stayed.\nHarry: The neighbours turned up the next morning with tools and soup. I realised I had stopped being a visitor.",
    transcriptKa: "სოფი: სარეკლამო კარიერას თავი დაანებეთ, რომ ყურძენი მოგეყვანათ. მეგობრებს ხომ არ ეგონათ, რომ გაგიჟდით?\nჰარი: უმეტესობას ასე ეგონა. დედაჩემს კვლავ იმედი აქვს, რომ გადამივლის.\nსოფი: რა იყო ყველაზე რთული?\nჰარი: ლოდინის სწავლა. რეკლამაში შედეგს ერთ კვირაში ხედავ. ვაზს კი სამი წელი სჭირდება, სანამ დასალევად ღირებულ რამეს მოგცემს.\nსოფი: ოდესმე გინანიათ?\nჰარი: ერთხელ. სეტყვამ ათ წუთში თითქმის მთელი მოსავალი გაანადგურა. ტალახში ვიჯექი და ვიცინოდი, რადგან სხვა არაფერი მრჩებოდა.\nსოფი: და მაინც დარჩით.\nჰარი: მეზობლები მეორე დილით ხელსაწყოებითა და სუპით მოვიდნენ. მივხვდი, რომ სტუმარი აღარ ვიყავი.",
    questions: [
      ["What was Harry's previous job?", "advertising", "farming", "cooking", "a career in advertising."],
      ["What was the hardest thing to learn?", "patience", "using tools", "talking to neighbours", "Learning to wait: მოთმინება."],
      ["What destroyed the harvest?", "hail", "fire", "insects", "Hail destroyed almost the whole harvest."],
      ["What does Harry mean by 'I had stopped being a visitor'?", "The village had accepted him.", "He wanted to leave.", "He had bought the land.", "მეზობლებმა თავისიანად მიიღეს."],
    ],
    words: ["harvest", "regret", "neighbour"],
  },
  {
    slug: "city-trees", kind: "NEWS", cefr: "B2", accent: "US", en: "Cities plant trees against heat", ka: "ქალაქები სიცხეს ხეებით ებრძვიან",
    transcript: "Summers are getting hotter, and cities are feeling it first.\nConcrete and asphalt absorb heat during the day and release it at night, so a city centre can be several degrees warmer than the countryside around it.\nOne answer is surprisingly old: trees. A street with mature trees is cooler, quieter and more pleasant to walk along.\nBut planting is the easy part. Young trees need regular water for years, and many die because nobody was given the budget to look after them.\nExperts now advise cities to plant fewer trees and to care for them longer.",
    transcriptKa: "ზაფხული სულ უფრო ცხელი ხდება და ამას პირველად ქალაქები გრძნობენ.\nბეტონი და ასფალტი დღისით სითბოს შთანთქავს, ღამით კი გამოსცემს, ამიტომ ქალაქის ცენტრი შეიძლება გარშემო სოფლებზე რამდენიმე გრადუსით თბილი იყოს.\nერთი პასუხი მოულოდნელად ძველია: ხეები. ქუჩა ზრდასრული ხეებით უფრო გრილი, წყნარი და სასეირნოდ სასიამოვნოა.\nმაგრამ დარგვა ადვილი ნაწილია. ახალგაზრდა ხეს წლების განმავლობაში რეგულარული მორწყვა სჭირდება და ბევრი ხმება, რადგან მოვლის ბიუჯეტი არავის გამოუყვია.\nექსპერტები ახლა ქალაქებს ურჩევენ, ნაკლები ხე დარგონ და უფრო დიდხანს უვლიდნენ.",
    questions: [
      ["Why are city centres warmer at night?", "Concrete releases heat.", "There are more people.", "Lights are on.", "ბეტონი და ასფალტი ღამით სითბოს გამოსცემს."],
      ["Why do many young trees die?", "Nobody pays for their care.", "The soil is poisonous.", "People cut them down.", "მოვლის ბიუჯეტი არ არის გამოყოფილი."],
      ["What do experts advise?", "fewer trees and longer care", "more concrete", "planting only in winter", "plant fewer trees and care for them longer."],
    ],
    words: ["budget", "street", "summer"],
  },
  {
    slug: "loanwords-lecture", kind: "EDUCATIONAL", cefr: "C1", accent: "GB", premium: true, en: "How words travel", ka: "როგორ მოგზაურობენ სიტყვები",
    transcript: "Languages borrow words the way neighbours borrow sugar, except that nobody ever returns them.\nEnglish is a particularly shameless borrower. Its everyday vocabulary is largely Germanic, yet well over half of the dictionary comes from French and Latin.\nWhat is borrowed tells us who held power. After the Norman conquest, the animals in the field kept their English names, cow, sheep and pig, while the meat on the nobleman's table became beef, mutton and pork.\nBorrowing is often described as a threat to a language. The evidence points the other way. Languages rarely die because they take in words; they die because children stop hearing them at home.\nA language that borrows is, more often than not, a language that is busy living.",
    transcriptKa: "ენები სიტყვებს ისე სესხულობენ, როგორც მეზობლები შაქარს, ოღონდ უკან არავინ აბრუნებს.\nინგლისური განსაკუთრებით უსირცხვილო მსესხებელია. მისი ყოველდღიური ლექსიკა მეტწილად გერმანიკულია, ლექსიკონის ნახევარზე გაცილებით მეტი კი ფრანგულიდან და ლათინურიდან მოდის.\nნასესხები გვიყვება, ვის ხელში იყო ძალაუფლება. ნორმანთა დაპყრობის შემდეგ მინდვრის ცხოველებმა ინგლისური სახელები შეინარჩუნეს: cow, sheep და pig, დიდებულის სუფრაზე კი ხორცი beef, mutton და pork გახდა.\nსესხებას ხშირად ენის საფრთხედ აღწერენ. ფაქტები საპირისპიროს მიანიშნებს. ენები იშვიათად კვდება სიტყვების მიღების გამო; ისინი კვდება, რადგან ბავშვებს სახლში აღარ ესმით.\nენა, რომელიც სესხულობს, უმეტესად ის ენაა, რომელიც ცხოვრებითაა დაკავებული.",
    questions: [
      ["Where does much of the English dictionary come from?", "French and Latin", "Greek and Arabic", "Celtic languages", "well over half comes from French and Latin."],
      ["What do 'cow' and 'beef' illustrate?", "a difference in social power", "a change in diet", "a spelling reform", "მინდორში ინგლისური სახელი, დიდებულის სუფრაზე ფრანგული."],
      ["According to the speaker, why do languages die?", "Children stop hearing them at home.", "They borrow too many words.", "Schools teach grammar badly.", "they die because children stop hearing them at home."],
      ["What is the speaker's attitude to borrowing?", "It is a sign of life.", "It is a threat.", "It should be controlled.", "a language that is busy living."],
    ],
    words: ["borrow", "threat"],
  },
  {
    slug: "clear-writing", kind: "INTERVIEW", cefr: "C2", accent: "US", premium: true, en: "Against clever sentences", ka: "ჭკვიანური წინადადებების წინააღმდეგ",
    transcript: "Emma: You've edited novelists for thirty years. What do gifted writers get wrong?\nJack: They fall in love with the sentence and forget the reader. A brilliant line that stops the story is a brilliant mistake.\nEmma: Isn't that a recipe for bland prose?\nJack: Only if you confuse clarity with simplicity. Clear writing can be intricate. What it can't be is evasive.\nEmma: Evasive in what sense?\nJack: When a writer isn't sure what they mean, the grammar tends to give them away. The verbs go passive, the nouns pile up, and nobody is responsible for anything.\nEmma: So the cure is stylistic?\nJack: Quite the opposite. Nine times out of ten I don't fix the sentence at all. I ask what they were afraid to say.",
    transcriptKa: "ემა: ოცდაათი წელია რომანისტებს რედაქტირებთ. რაში ცდებიან ნიჭიერი მწერლები?\nჯეკი: წინადადება უყვარდებათ და მკითხველი ავიწყდებათ. ბრწყინვალე ფრაზა, რომელიც ამბავს აჩერებს, ბრწყინვალე შეცდომაა.\nემა: ეს უფერული პროზის რეცეპტი ხომ არ არის?\nჯეკი: მხოლოდ მაშინ, თუ სიცხადე სიმარტივეში აგერევა. ცხადი ტექსტი შეიძლება რთულიც იყოს. თავის ამრიდებელი კი ვერ იქნება.\nემა: რა აზრით?\nჯეკი: როცა მწერალი დარწმუნებული არ არის, რას გულისხმობს, გრამატიკა გასცემს. ზმნები ვნებითი ხდება, არსებითი სახელები გროვდება და არავინ არაფერზეა პასუხისმგებელი.\nემა: მაშ, წამალი სტილშია?\nჯეკი: პირიქით. ათიდან ცხრა შემთხვევაში წინადადებას საერთოდ არ ვასწორებ. ვეკითხები, რისი თქმის ეშინოდა.",
    questions: [
      ["What does Jack call 'a brilliant mistake'?", "a line that stops the story", "a simple sentence", "a passive verb", "A brilliant line that stops the story."],
      ["What distinction does Jack make?", "between clarity and simplicity", "between novels and essays", "between editors and critics", "Only if you confuse clarity with simplicity."],
      ["What reveals that a writer is unsure?", "the grammar", "the plot", "the title", "the grammar tends to give them away."],
      ["What does Jack usually do?", "asks what the writer was afraid to say", "rewrites the sentence", "removes the passage", "წინადადებას კი არ ასწორებს, კითხვას სვამს."],
    ],
    words: ["clarity", "evasive"],
  },
  ...MORE_LISTENING,
];
