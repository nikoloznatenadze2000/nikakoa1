import { withOutline } from "./outline";

/** Material for the ten units of B1 in outline.ts, in the same order. */
export const B1 = withOutline("B1", [
  {
    category: "everyday-life",
    words: [
      ["graduate", "უნივერსიტეტის დამთავრება", "verb", "ˈɡrædʒueɪt", "🎓", "to finish your studies and get a degree", "She will graduate in June.", "ის ივნისში უნივერსიტეტს დაამთავრებს.", ["finish university"]],
      ["get married", "დაქორწინება", "phrase", "ɡet ˈmærid", "💍", "to become husband and wife", "They want to get married in spring.", "მათ გაზაფხულზე უნდათ დაქორწინება.", [], ["get divorced"]],
      ["move house", "სხვა სახლში გადასვლა", "phrase", "muːv haʊs", "📦", "to go and live in a different home", "We have to move house next month.", "მომავალ თვეში სხვა სახლში უნდა გადავიდეთ."],
      ["grow up", "გაზრდა, დიდობა", "verb", "ɡroʊ ʌp", "🌱", "to change from a child into an adult", "Children grow up so quickly.", "ბავშვები ისე სწრაფად იზრდებიან."],
      ["childhood", "ბავშვობა", "noun", "ˈtʃaɪldhʊd", "", "the time when you are a child", "He had a happy childhood in Kutaisi.", "მას ქუთაისში ბედნიერი ბავშვობა ჰქონდა.", [], ["old age"]],
      ["experience", "გამოცდილება", "noun", "ɪkˈspɪriəns", "", "what you know from things you have done", "Living alone was a useful experience.", "მარტო ცხოვრება სასარგებლო გამოცდილება იყო."],
      ["decision", "გადაწყვეტილება", "noun", "dɪˈsɪʒn", "", "a choice that you make after thinking", "Leaving my job was a hard decision.", "სამსახურიდან წასვლა რთული გადაწყვეტილება იყო.", ["choice"]],
      ["opportunity", "შესაძლებლობა", "noun", "ˌɑːpərˈtuːnəti", "", "a chance to do something good", "This job is a great opportunity.", "ეს სამსახური შესანიშნავი შესაძლებლობაა.", ["chance"]],
    ],
    choose: [
      ["I ___ dinner when the lights went out.", "was cooking", "cooked", "am cooking", "დაწყებული მოქმედება გრძელდებოდა, როცა სხვა რამ მოხდა: Past Continuous (was cooking)."],
      ["While we were walking home, it ___ to rain.", "started", "was starting", "starts", "მოკლე მოქმედება, რომელიც გრძელს წყვეტს, Past Simple-შია: started."],
      ["What ___ at nine o'clock last night?", "were you doing", "did you do", "are you doing", "წარსულის კონკრეტულ მომენტში მიმდინარე მოქმედებაზე ვკითხულობთ: were you doing."],
    ],
    fill: [
      ["She ___ for a bus when she met Levan. (wait)", ["was waiting"], "ის ავტობუსს ელოდებოდა, როცა ლევანს შეხვდა.", "ლოდინი გრძელდებოდა, როცა შეხვედრა მოხდა: was + waiting."],
      ["I was reading when somebody ___ on the door. (knock)", ["knocked"], "ვკითხულობდი, როცა ვიღაცამ კარზე დააკაკუნა.", "დაკაკუნება ერთჯერადი მოქმედებაა, რომელმაც კითხვა შეწყვიტა: Past Simple."],
    ],
    fix: [
      ["I was breaking my leg when I was skiing.", "I broke my leg when I was skiing.", "ფეხის მოტეხვა ერთ წამში მოხდა, ამიტომ Past Simple-ია საჭირო: broke.", ["I broke my leg while I was skiing.", "I broke my leg when skiing."]],
      ["They was living in Rustavi in 2010.", "They were living in Rustavi in 2010.", "they-სთან იხმარება were."],
    ],
    pairs: [
      ["I was sleeping when you called.", "მეძინა, როცა დარეკე.", ["I was sleeping when you rang."]],
      ["He was studying when the lights went out.", "ის მეცადინეობდა, როცა შუქი ჩაქრა.", ["She was studying when the lights went out.", "He was studying when the light went out.", "She was studying when the light went out."]],
      ["We met while we were studying in London.", "ერთმანეთი ლონდონში სწავლისას გავიცანით.", ["We met when we were studying in London."]],
      ["It was the best decision of my life.", "ეს ჩემი ცხოვრების საუკეთესო გადაწყვეტილება იყო.", ["This was the best decision of my life.", "That was the best decision of my life."]],
      ["What were you doing at midnight?", "რას აკეთებდი შუაღამისას?"],
      ["I grew up in a small village.", "პატარა სოფელში გავიზარდე.", ["I grew up in a little village."]],
    ],
    dialogue: {
      lines: "Presenter: Nata, you are a pilot now. Was that always your dream?\nNata: Not at all. I was working in a bank when I took my first flight in a small plane.\nPresenter: And that changed everything?\nNata: Yes. While we were flying over the mountains, I decided to leave my job.\nPresenter: What did your parents say?\nNata: They were worried at first, but now my father tells everybody about me.",
      gaps: [
        ["Presenter: Was that always your dream?\nNata: Not at all. I ___ in a bank when I took my first flight.", "was working", "am working", "have worked", "ფრენის დროს სამსახური გრძელდებოდა: was working."],
        ["Presenter: What did your parents say?\nNata: They ___ at first.", "were worried", "were flying", "were angry", "ნატა ამბობს: They were worried at first."],
      ],
    },
    reading: {
      text: "Nino Beridze was born in 1961 in a mountain village in Racha. Her parents were teachers, and the house was always full of books. When she was sixteen, she broke her arm and spent two weeks in hospital. While she was lying there, she watched the nurses and asked them hundreds of questions. One of them said, \"You should be a doctor.\" Nino never forgot those words.\n\nShe studied medicine in Tbilisi and graduated in 1985. She had the opportunity to stay in the capital, but she made a different decision. The nearest doctor to her village was forty kilometres away, so she went back. For more than thirty years she visited her patients on foot, on horseback and, later, in an old car. \"I was looking for a quiet life,\" she jokes. \"I didn't find it, but I found a useful one.\"",
      questions: [
        ["When did Nino first think about becoming a doctor?", "while she was in hospital", "when she graduated", "when she was a small child", "საავადმყოფოში ყოფნისას ერთ-ერთმა ექთანმა უთხრა: You should be a doctor."],
        ["Why did she go back to her village?", "There was no doctor nearby.", "She couldn't find a job in Tbilisi.", "Her parents were ill.", "The nearest doctor to her village was forty kilometres away."],
        ["What does Nino think about her life?", "It was not quiet, but it was useful.", "It was too difficult.", "It was quiet and easy.", "I didn't find it (a quiet life), but I found a useful one."],
      ],
    },
    speak: { question: "Tell me about an important moment in your life. What were you doing when it happened?", ka: "მომიყევი შენი ცხოვრების მნიშვნელოვან მომენტზე. რას აკეთებდი, როცა ეს მოხდა?", sample: "I was studying law when I got my first job in a small cafe. While I was working there, I understood that I loved cooking. I left university a year later, and now I have my own restaurant." },
    write: { prompt: "Write about a decision that changed your life. What was happening at that time, and what did you do?", ka: "დაწერე გადაწყვეტილებაზე, რომელმაც შენი ცხოვრება შეცვალა. რა ხდებოდა მაშინ და რა გააკეთე?", min: 50, sample: "Three years ago I was working in a shop and I wasn't happy. One evening, while I was waiting for the bus, I saw an advert for a programming course. I called them the next morning. It was a hard decision because the course was expensive and I was living alone. I studied every night after work. A year later I found a new job. Now I know that it is never too late to start again." },
  },
  {
    category: "education",
    words: [
      ["course", "კურსი", "noun", "kɔːrs", "📚", "a set of lessons about one subject", "I'm taking an online course in design.", "დიზაინის ონლაინკურსს გავდივარ."],
      ["notes", "ჩანაწერები", "noun", "noʊts", "📝", "words you write down to remember something", "Can I borrow your notes from the lecture?", "შეგიძლია ლექციის ჩანაწერები მათხოვო?"],
      ["memory", "მეხსიერება", "noun", "ˈmeməri", "🧠", "the ability to remember things", "My grandmother has an excellent memory.", "ბებიაჩემს შესანიშნავი მეხსიერება აქვს."],
      ["certificate", "სერტიფიკატი", "noun", "sərˈtɪfɪkət", "📜", "a document that shows you finished a course", "You get a certificate at the end.", "ბოლოს სერტიფიკატს მიიღებ."],
      ["revise", "გამეორება (გამოცდისთვის)", "verb", "rɪˈvaɪz", "", "to study something again before an exam", "I have to revise ten chapters tonight.", "ამაღამ ათი თავი უნდა გავიმეორო.", ["review"]],
      ["concentrate", "კონცენტრირება", "verb", "ˈkɑːnsntreɪt", "", "to give all your attention to one thing", "I can't concentrate with the TV on.", "ჩართული ტელევიზორით კონცენტრირებას ვერ ვახერხებ.", ["focus"]],
      ["skill", "უნარი", "noun", "skɪl", "", "something you can do well because you practised it", "Listening is an important skill.", "მოსმენა მნიშვნელოვანი უნარია.", ["ability"]],
      ["progress", "პროგრესი", "noun", "ˈprɑːɡres", "", "getting better at something, step by step", "You have made a lot of progress this year.", "წელს დიდი პროგრესი განიცადე.", ["improvement"]],
    ],
    choose: [
      ["I have studied English ___ three years.", "for", "since", "during", "for აღნიშნავს პერიოდის ხანგრძლივობას: three years."],
      ["She has lived in Batumi ___ 2019.", "since", "for", "from", "since მიუთითებს საწყის მომენტზე: 2019."],
      ["How long ___ your teacher?", "have you known", "do you know", "did you knew", "როცა მდგომარეობა წარსულში დაიწყო და ახლაც გრძელდება, ვამბობთ have you known."],
    ],
    fill: [
      ["We ___ friends since school. (be)", ["have been", "'ve been"], "სკოლიდან ვმეგობრობთ.", "მეგობრობა დღემდე გრძელდება: have + been."],
      ["He hasn't slept ___ yesterday morning.", ["since"], "მას გუშინდელი დილის შემდეგ არ სძინებია.", "yesterday morning საწყისი მომენტია, ამიტომ since."],
    ],
    fix: [
      ["I know him for ten years.", "I have known him for ten years.", "ნაცნობობა წარსულში დაიწყო და გრძელდება: Present Perfect.", ["I have known him for 10 years."]],
      ["She has worked here since two months.", "She has worked here for two months.", "two months ხანგრძლივობაა, ამიტომ for.", ["She has been working here for two months."]],
    ],
    pairs: [
      ["I have studied English for two years.", "ორი წელია ინგლისურს ვსწავლობ.", ["I have learned English for two years."]],
      ["How long have you lived here?", "რამდენი ხანია აქ ცხოვრობ?", ["How long have you been living here?"]],
      ["We have known each other since 2015.", "ერთმანეთს 2015 წლიდან ვიცნობთ."],
      ["You should take notes in class.", "გაკვეთილზე ჩანაწერები უნდა გააკეთო.", ["You should take notes in the lesson.", "You should take notes during the lesson.", "You should take notes during class."]],
      ["I haven't seen her since Monday.", "ორშაბათის შემდეგ ის არ მინახავს.", ["I haven't seen him since Monday."]],
      ["Sleep helps your memory.", "ძილი მეხსიერებას ეხმარება.", ["Sleep helps memory.", "Sleeping helps your memory."]],
    ],
    dialogue: {
      lines: "Clerk: Hello, how can I help you?\nGiorgi: I'd like to take an English course, but I can't decide which one.\nClerk: How long have you studied English?\nGiorgi: For about four years, but I haven't practised since last summer.\nClerk: Then I recommend our evening course. It has only eight students.\nGiorgi: That sounds good. Do I get a certificate at the end?\nClerk: Yes, if you pass the final test.",
      gaps: [
        ["Clerk: How long have you studied English?\nGiorgi: ___ about four years.", "For", "Since", "In", "four years ხანგრძლივობაა: for."],
        ["Giorgi: Do I get a certificate at the end?\nClerk: Yes, if you ___.", "pass the final test", "pay in the evening", "bring eight students", "სერტიფიკატის პირობა საბოლოო ტესტის ჩაბარებაა."],
      ],
    },
    reading: {
      text: "Have you ever read a page three times and then forgotten it? You are not alone. The good news is that memory is a skill, and you can train it.\n\nFirst, don't just read: test yourself. Close the book and say what you remember. It feels difficult, but this effort is exactly what helps your brain. Second, take breaks. Four short lessons on four days work better than one long lesson on Sunday. Third, use pictures. If you want to remember the word \"ladder\", imagine a tall red ladder in the middle of your kitchen. The stranger the picture is, the better it works.\n\nFinally, go to bed! While you sleep, your brain organises what you have learned. Students who study all night before an exam often do worse than students who revise a little and sleep well.",
      questions: [
        ["Why should you close the book?", "to check what you remember", "to rest your eyes", "to start a new page", "Close the book and say what you remember: ეს საკუთარი თავის შემოწმებაა."],
        ["Which plan is best, according to the article?", "short lessons on different days", "one long lesson at the weekend", "studying all night", "Four short lessons on four days work better than one long lesson."],
        ["What kind of picture is easiest to remember?", "a strange one", "a small one", "a black and white one", "The stranger the picture is, the better it works."],
      ],
    },
    speak: { question: "What advice would you give to someone who is starting to learn English?", ka: "რას ურჩევდი ადამიანს, რომელიც ინგლისურის სწავლას იწყებს?", sample: "I have studied English for three years, and my advice is simple. You should practise a little every day. Watch films with subtitles, write new words down and don't be afraid of mistakes." },
    write: { prompt: "A classmate has an important exam next week and feels nervous. Write a message with study advice.", ka: "შენს თანაკურსელს მომავალ კვირას მნიშვნელოვანი გამოცდა აქვს და ნერვიულობს. მისწერე რჩევები სწავლაზე.", min: 50, sample: "Hi Tornike, don't worry about the exam! You have worked hard since September and you know a lot. I think you should make a plan today. Revise one or two chapters every day and test yourself in the evening. Take short breaks and turn off your phone, because it is hard to concentrate with messages. Most importantly, sleep well the night before. I can help you on Thursday if you like. Good luck!" },
  },
  {
    category: "business",
    words: [
      ["interview", "გასაუბრება", "noun", "ˈɪntərvjuː", "👔", "a meeting where someone asks you questions for a job", "I have a job interview on Tuesday.", "სამშაბათს სამსახურის გასაუბრება მაქვს."],
      ["team", "გუნდი", "noun", "tiːm", "👥", "a group of people who work together", "Our team has six people.", "ჩვენს გუნდში ექვსი ადამიანია."],
      ["CV", "რეზიუმე", "noun", "ˌsiː ˈviː", "📄", "a document about your education and work", "Please attach your CV to the email.", "გთხოვთ, წერილს რეზიუმე დაურთოთ.", ["résumé"]],
      ["career", "კარიერა", "noun", "kəˈrɪr", "🪜", "the jobs you do during your working life", "She started her career as a journalist.", "მან კარიერა ჟურნალისტად დაიწყო."],
      ["reliable", "სანდო", "adjective", "rɪˈlaɪəbl", "", "that you can trust to do what they promise", "He is reliable and never misses a deadline.", "ის სანდოა და ვადას არასდროს აცდენს.", ["dependable"], ["unreliable"]],
      ["confident", "თავდაჯერებული", "adjective", "ˈkɑːnfɪdənt", "", "sure about your abilities", "She felt confident before the meeting.", "შეხვედრის წინ თავს თავდაჯერებულად გრძნობდა.", ["self-assured"], ["shy"]],
      ["patient", "მომთმენი", "adjective", "ˈpeɪʃnt", "", "able to wait without getting angry", "A good teacher is patient.", "კარგი მასწავლებელი მომთმენია.", [], ["impatient"]],
      ["apply for", "განაცხადის გაკეთება", "verb", "əˈplaɪ fɔːr", "", "to ask for a job officially, usually in writing", "I want to apply for this job.", "ამ სამსახურზე განაცხადის გაკეთება მინდა."],
    ],
    choose: [
      ["I ___ for this company since May.", "have been working", "am working", "worked", "მაისში დაწყებული საქმე ახლაც გრძელდება: have been working."],
      ["Your eyes are red. ___ you been crying?", "Have", "Are", "Did", "Present Perfect Continuous-ის კითხვა: Have you been + -ing."],
      ["He is tired because he ___ all day.", "has been driving", "is driving", "drives", "ახლანდელი დაღლილობის მიზეზი ხანგრძლივი მოქმედებაა: has been driving."],
    ],
    fill: [
      ["How long have you been ___ for a job? (look)", ["looking"], "რამდენი ხანია სამსახურს ეძებ?", "have been-ის შემდეგ ზმნას ემატება -ing."],
      ["It ___ raining since morning.", ["has been", "'s been"], "დილიდან წვიმს.", "it-თან იხმარება has: has been raining."],
    ],
    fix: [
      ["She has been work here for five years.", "She has been working here for five years.", "has been-ის შემდეგ ზმნას -ing სჭირდება: working.", ["She has worked here for five years."]],
      ["She has been knowing him for years.", "She has known him for years.", "know მდგომარეობის ზმნაა და -ing ფორმაში არ იხმარება.", ["She has known him for many years."]],
    ],
    pairs: [
      ["I have been waiting for an hour.", "ერთი საათია ველოდები.", ["I've been waiting for one hour."]],
      ["Have you been working all day?", "მთელი დღე მუშაობდი?"],
      ["We have been looking for a manager since June.", "ივნისიდან მენეჯერს ვეძებთ."],
      ["Why do you want to work here?", "რატომ გინდა აქ მუშაობა?", ["Why would you like to work here?"]],
      ["What are your strengths?", "რა არის შენი ძლიერი მხარეები?", ["What are your strong points?"]],
      ["I work well in a team.", "გუნდში კარგად ვმუშაობ.", ["I work well as part of a team."]],
    ],
    dialogue: {
      lines: "Manager: Thank you for coming, Eka. Tell me about your present job.\nEka: I've been working in a hotel for three years. I manage a small team.\nManager: Why do you want to leave?\nEka: I like my job, but I'm looking for a bigger opportunity.\nManager: What are your strengths?\nEka: I'm patient with difficult guests, and my colleagues say I'm reliable.\nManager: Excellent. When can you start?",
      gaps: [
        ["Manager: Tell me about your present job.\nEka: I've ___ in a hotel for three years.", "been working", "worked at", "be working", "სამსახური გრძელდება: have been working."],
        ["Manager: Why do you want to leave?\nEka: I'm looking for ___.", "a bigger opportunity", "a smaller hotel", "a better team", "ეკა უფრო დიდ შესაძლებლობას ეძებს."],
      ],
    },
    reading: {
      text: "GREEN VALLEY HOTEL, BORJOMI\nWe are looking for a RECEPTIONIST\n\nOur family hotel has been welcoming guests for twenty years, and our team is growing. We need a friendly and reliable person to work at our front desk from 1 May.\n\nYou must speak good Georgian and English. Russian or German is useful but not necessary. You need at least one year of experience with customers, in a hotel, a shop or a restaurant. You should be patient, well organised and ready to work two weekends a month.\n\nWe offer a good salary, free meals, and a room in the hotel if you need one. We also pay for a language course every winter.\n\nTo apply, send your CV and a short letter to the manager before 10 April. Please do not phone the hotel. Interviews will be on 15 and 16 April.",
      questions: [
        ["Which language is NOT required?", "German", "English", "Georgian", "Russian or German is useful but not necessary."],
        ["Who can apply for this job?", "someone who worked in a shop for two years", "someone who can never work at weekends", "only someone with hotel experience", "საკმარისია ერთი წლის გამოცდილება მომხმარებლებთან, მათ შორის მაღაზიაში."],
        ["How should people apply?", "by sending a CV and a letter", "by phoning the hotel", "by coming on 10 April", "Send your CV and a short letter. Please do not phone the hotel."],
      ],
    },
    speak: { question: "This is a job interview. Tell me about yourself and your strengths.", ka: "ეს გასაუბრებაა. მომიყევი შენსა და შენს ძლიერ მხარეებზე.", sample: "I have been working as an accountant for two years. I'm reliable and well organised, and I work well in a team. I'd like to work here because I want to learn new skills." },
    write: { prompt: "You want the receptionist job at Green Valley Hotel. Write a short letter to the manager.", ka: "გინდა Green Valley-ის სასტუმროში მიმღებში მუშაობა. მისწერე მენეჯერს მოკლე სამოტივაციო წერილი.", min: 60, sample: "Dear Manager, I am writing to apply for the job of receptionist at Green Valley Hotel. I have been working in a busy restaurant in Tbilisi for two years, so I have a lot of experience with customers. I speak Georgian and English well, and I am learning German. My colleagues say that I am patient and reliable. I would like to work in your hotel because I love meeting people from other countries. I can start on 1 May. I look forward to your answer. Kind regards, Lika Maisuradze" },
  },
  {
    category: "finance",
    words: [
      ["budget plan", "ბიუჯეტის გეგმა", "noun", "ˈbʌdʒɪt plæn", "📊", "a plan of how much you will spend and save", "Make a budget plan at the start of the month.", "თვის დასაწყისში ბიუჯეტის გეგმა შეადგინე."],
      ["rent", "ქირა", "noun", "rent", "🔑", "money you pay every month to live in a flat", "The rent is due on the first of the month.", "ქირა თვის პირველ რიცხვშია გადასახდელი."],
      ["lottery", "ლატარია", "noun", "ˈlɑːtəri", "🎟️", "a game in which you buy a ticket and may win money", "He buys a lottery ticket every week.", "ის ყოველ კვირას ლატარიის ბილეთს ყიდულობს."],
      ["wallet", "საფულე", "noun", "ˈwɑːlɪt", "👛", "a small case for money and cards", "I left my wallet at home.", "საფულე სახლში დამრჩა."],
      ["debt", "ვალი", "noun", "det", "", "money that you must pay back", "They paid the whole debt in two years.", "მათ მთელი ვალი ორ წელიწადში გადაიხადეს."],
      ["afford", "ფინანსურად გაწვდომა", "verb", "əˈfɔːrd", "", "to have enough money for something", "We can't afford a new car this year.", "წელს ახალ მანქანას ვერ გავწვდებით."],
      ["lend", "სესხება (სხვისთვის)", "verb", "lend", "", "to give something for a time and get it back later", "Could you lend me twenty lari?", "შეგიძლია ოცი ლარი მასესხო?", [], ["borrow"]],
      ["discount", "ფასდაკლება", "noun", "ˈdɪskaʊnt", "", "a lower price than usual", "Students get a ten percent discount.", "სტუდენტებს ათპროცენტიანი ფასდაკლება აქვთ.", ["price cut"]],
    ],
    choose: [
      ["If I ___ more money, I would travel every month.", "had", "have", "would have", "მეორე ტიპის პირობითში if-ის შემდეგ Past Simple-ია: had."],
      ["What would you do if you ___ your job?", "lost", "lose", "would lose", "წარმოსახვითი სიტუაცია: if + Past Simple (lost)."],
      ["If I were you, I ___ that expensive phone.", "wouldn't buy", "didn't buy", "won't buy", "If I were you-ს მოსდევს would / wouldn't + ზმნა."],
    ],
    fill: [
      ["If we lived closer, we ___ to work. (walk)", ["would walk", "'d walk"], "უფრო ახლოს რომ ვცხოვრობდეთ, სამსახურში ფეხით ვივლიდით.", "შედეგის ნაწილში: would + ზმნის საწყისი ფორმა."],
      ["If she ___ the answer, she would tell us. (know)", ["knew"], "პასუხი რომ იცოდეს, გვეტყოდა.", "if-ის შემდეგ Past Simple: knew. ლაპარაკი ახლანდელ დროზეა."],
    ],
    fix: [
      ["If I would have a garden, I would grow tomatoes.", "If I had a garden, I would grow tomatoes.", "if-ის ნაწილში would არ იხმარება: If I had."],
      ["If I were you, I will talk to him.", "If I were you, I would talk to him.", "If I were you-ს მეორე ნაწილში would მოსდევს."],
    ],
    pairs: [
      ["If I were you, I would save more.", "შენს ადგილას მეტს დავზოგავდი.", ["If I were you, I would save more money."]],
      ["What would you buy if you won the lottery?", "რას იყიდდი, ლატარია რომ მოგეგო?"],
      ["If I had a car, I would drive to work.", "მანქანა რომ მქონდეს, სამსახურში მანქანით ვივლიდი.", ["If I had a car, I would go to work by car."]],
      ["We can't afford a holiday this year.", "წელს დასვენებას ვერ გავწვდებით.", ["We can't afford a vacation this year.", "This year we can't afford a holiday."]],
      ["Could you lend me some money?", "შეგიძლია ცოტა ფული მასესხო?", ["Can you lend me some money?", "Could you lend me a little money?", "Can you lend me a little money?"]],
      ["I spend too much on coffee.", "ყავაში ზედმეტად ბევრს ვხარჯავ.", ["I spend too much money on coffee."]],
    ],
    dialogue: {
      lines: "Clerk: Good morning. You'd like to ask about a loan, is that right?\nSandro: Yes. I want to open a small bakery. If I borrowed twenty thousand lari, how much would I pay every month?\nClerk: If you took it for three years, you would pay about seven hundred.\nSandro: That's a lot. What if I took it for five years?\nClerk: Then you'd pay less each month, but more in total.\nSandro: I see. I'd like to think about it.",
      gaps: [
        ["Sandro: If I ___ twenty thousand lari, how much would I pay?", "borrowed", "borrow", "would borrow", "მეორე ტიპის პირობითი: if + Past Simple."],
        ["Sandro: What if I took it for five years?\nClerk: Then you'd pay less each month, but ___.", "more in total", "nothing at the end", "for only three years", "გრძელვადიან სესხზე ყოველთვიური თანხა მცირდება, ჯამური კი იზრდება."],
      ],
    },
    reading: {
      text: "Most of us know how much we earn. Far fewer of us know where the money goes. Last month I decided to find out. For thirty days I wrote down everything I bought, even a bottle of water.\n\nThe results surprised me. My rent and food were almost the same as I expected. The problem was the small things: coffee on the way to work, taxis when I was late, and an app that I had stopped using a year ago but was still paying for. Together they cost more than my electricity, gas and water bills.\n\nIf I stopped all of this tomorrow, I would save enough for a week by the sea. But I don't think I would be happy without my morning coffee. So I made a simple rule. Before I pay for something small, I ask one question: \"Would I notice if I didn't buy it?\" If the answer is no, I put the wallet away.",
      questions: [
        ["What did the writer do for a month?", "wrote down every purchase", "stopped buying coffee", "saved for a holiday", "I wrote down everything I bought, even a bottle of water."],
        ["What was the surprise?", "Small things cost a lot together.", "The rent was very high.", "Food was cheaper than expected.", "Together they cost more than my electricity, gas and water bills."],
        ["What does the writer do now?", "asks a question before small purchases", "never takes a taxi", "has given up coffee", "ავტორი საკუთარ თავს ეკითხება: Would I notice if I didn't buy it?"],
      ],
    },
    speak: { question: "What would you do if you won a million lari?", ka: "რას იზამდი, მილიონი ლარი რომ მოგეგო?", sample: "If I won a million lari, I would buy a house for my parents first. Then I would travel for a year. I wouldn't stop working, but I would choose a job that I really love." },
    write: { prompt: "What would you do if you had a lot of money and free time? Write about three things and explain why.", ka: "რას გააკეთებდი, ბევრი ფული და თავისუფალი დრო რომ გქონდეს? დაწერე სამ რამეზე და ახსენი, რატომ.", min: 60, sample: "If I had a lot of money and free time, I would do three things. First, I would pay my family's debts, because they have always helped me. Second, I would open a free library in my village. There is no quiet place for children to read there. Third, I would learn to fly a small plane. It is an expensive hobby and I can't afford it now. I wouldn't buy an expensive car or a huge house. I think I would be happier with a simple life and interesting plans." },
  },
  {
    category: "communication",
    words: [
      ["newspaper", "გაზეთი", "noun", "ˈnuːzpeɪpər", "📰", "printed pages with news, sold every day or week", "My grandfather reads a newspaper every morning.", "ბაბუაჩემი ყოველ დილით გაზეთს კითხულობს."],
      ["journalist", "ჟურნალისტი", "noun", "ˈdʒɜːrnəlɪst", "🎤", "a person who writes or reports news", "The journalist asked a difficult question.", "ჟურნალისტმა რთული კითხვა დასვა.", ["reporter"]],
      ["earthquake", "მიწისძვრა", "noun", "ˈɜːrθkweɪk", "🏚️", "a sudden shaking of the ground", "The earthquake damaged forty houses.", "მიწისძვრამ ორმოცი სახლი დააზიანა."],
      ["headline", "სათაური (გაზეთში)", "noun", "ˈhedlaɪn", "", "the title of a news story", "The headline was not true.", "სათაური სიმართლეს არ შეესაბამებოდა."],
      ["event", "მოვლენა, ღონისძიება", "noun", "ɪˈvent", "", "something important that happens", "The concert was the biggest event of the year.", "კონცერტი წლის უდიდესი მოვლენა იყო."],
      ["source", "წყარო", "noun", "sɔːrs", "", "the place or person that information comes from", "Always check the source of a story.", "ყოველთვის შეამოწმე ამბის წყარო."],
      ["opinion", "მოსაზრება", "noun", "əˈpɪnjən", "", "what someone thinks about something", "That is your opinion, not a fact.", "ეს შენი მოსაზრებაა და არა ფაქტი.", ["view"], ["fact"]],
      ["publish", "გამოქვეყნება", "verb", "ˈpʌblɪʃ", "", "to print a text or put it online for everyone", "They publish the news every hour.", "ისინი ახალ ამბებს ყოველ საათში აქვეყნებენ."],
    ],
    choose: [
      ["The bridge ___ in 1980.", "was built", "built", "is built", "ხიდი თვითონ არ აშენებს: ვნებითი გვარი, წარსული დრო."],
      ["English ___ all over the world.", "is spoken", "speaks", "is speaking", "ზოგადი ფაქტი შემსრულებლის გარეშე: is + spoken."],
      ["The photos were taken ___ a famous journalist.", "by", "from", "with", "შემსრულებელს ვნებით გვარში by-ით ვასახელებთ."],
    ],
    fill: [
      ["Two people ___ in the accident yesterday. (injure)", ["were injured"], "გუშინ ავარიაში ორი ადამიანი დაშავდა.", "მრავლობითი და წარსული: were + injured."],
      ["This newspaper is ___ in Kutaisi. (print)", ["printed"], "ეს გაზეთი ქუთაისში იბეჭდება.", "ვნებითი გვარი: is + ზმნის მესამე ფორმა."],
    ],
    fix: [
      ["The letter was wrote by hand.", "The letter was written by hand.", "ვნებით გვარში საჭიროა მესამე ფორმა: written."],
      ["Three men was arrested last night.", "Three men were arrested last night.", "men მრავლობითია: were."],
    ],
    pairs: [
      ["The news was published this morning.", "ახალი ამბავი დღეს დილით გამოქვეყნდა."],
      ["Where was this photo taken?", "სად არის ეს ფოტო გადაღებული?", ["Where was this picture taken?"]],
      ["The road was closed because of snow.", "გზა თოვლის გამო დაიკეტა.", ["The road was closed due to snow."]],
      ["Nobody was hurt in the fire.", "ხანძარში არავინ დაშავებულა.", ["Nobody was injured in the fire.", "No one was hurt in the fire.", "No one was injured in the fire."]],
      ["This story is not true.", "ეს ამბავი სიმართლე არ არის.", ["This story isn't true."]],
      ["The museum was opened in 1960.", "მუზეუმი 1960 წელს გაიხსნა.", ["The museum opened in 1960."]],
    ],
    dialogue: {
      lines: "Presenter: Good evening. Here is the news at six o'clock.\nPresenter: The main road to Kazbegi was closed this morning because of heavy snow. Forty drivers were helped by the police, and nobody was hurt.\nPresenter: In Batumi, a new children's library was opened today. More than two hundred books were given by local families.\nPresenter: And finally, sport. The match between Tbilisi and Kutaisi was stopped after an hour because of strong wind. It will be played again on Sunday.",
      gaps: [
        ["The main road to Kazbegi ___ this morning because of heavy snow.", "was closed", "closed the police", "is opened", "გზა თოვლის გამო დაიკეტა: was closed."],
        ["The match ___ again on Sunday.", "will be played", "was played", "is stopped", "მატჩი კვირას ხელახლა ჩატარდება: will be played."],
      ],
    },
    reading: {
      text: "Read these two sentences. \"The new park was opened on Saturday.\" \"The new park is the ugliest place in the city.\" The first is a fact: you can check it. The second is an opinion: other people may disagree.\n\nIn a good newspaper, facts and opinions are kept apart. News is on the front page, and opinions are printed in a special section with the writer's name. On social media, however, everything is mixed together. A photo from 2015 is shared as if it was taken yesterday. A joke is copied without the smile and becomes \"news\".\n\nBefore you share a story, ask three questions. Who wrote it? Where did the information come from? Is the same event reported by anyone else? If a headline makes you very angry or very happy, be extra careful. Strong feelings make us click, and some headlines are written for exactly that reason.",
      questions: [
        ["Which sentence is a fact?", "The library was built in 1990.", "The library is boring.", "The library should be bigger.", "ფაქტის შემოწმება შეიძლება. დანარჩენი ორი მოსაზრებაა."],
        ["What problem with social media is described?", "Facts and opinions are mixed.", "There are too few photos.", "People never read the news there.", "On social media, everything is mixed together."],
        ["Why are some headlines written to make us angry?", "so that we click on them", "so that we check the facts", "so that we buy a newspaper", "Strong feelings make us click."],
      ],
    },
    speak: { question: "Tell me about a news story you heard this week. What happened?", ka: "მომიყევი ახალი ამბავი, რომელიც ამ კვირაში გაიგე. რა მოხდა?", sample: "This week I read that an old theatre in my city was opened again. It was closed for ten years. It was repaired by local builders, and the first concert was held on Friday." },
    write: { prompt: "Write a short news report about something that happened in your town. Say what happened, where, when and why.", ka: "დაწერე მოკლე საინფორმაციო ტექსტი შენს ქალაქში მომხდარზე: რა, სად, როდის და რატომ მოხდა.", min: 60, sample: "Old bridge opened again. The old bridge in the centre of Gori was opened again on Monday after two years of work. It was closed in 2024 because it was too dangerous for cars. The bridge was repaired by a local company, and new lights were added. More than three hundred people came to the opening, and a concert was given by students from the music school. \"I crossed this bridge every day as a child,\" said one visitor. Cars are not allowed on the bridge at weekends." },
  },
  {
    category: "everyday-life",
    words: [
      ["forest", "ტყე", "noun", "ˈfɔːrɪst", "🌲", "a large area covered with trees", "We walked in the forest for hours.", "ტყეში საათობით ვსეირნობდით.", ["woods"]],
      ["rubbish", "ნაგავი", "noun", "ˈrʌbɪʃ", "🗑️", "things that you throw away", "Please put your rubbish in the bin.", "გთხოვთ, ნაგავი ურნაში ჩააგდოთ.", ["garbage", "trash"]],
      ["recycle", "გადამუშავება", "verb", "ˌriːˈsaɪkl", "♻️", "to use old materials to make new things", "We recycle glass and paper.", "ჩვენ მინასა და ქაღალდს გადასამუშავებლად ვაბარებთ."],
      ["wildlife", "ველური ბუნება", "noun", "ˈwaɪldlaɪf", "🦌", "animals and plants that live in nature", "This park is famous for its wildlife.", "ეს პარკი ველური ბუნებითაა ცნობილი."],
      ["pollution", "დაბინძურება", "noun", "pəˈluːʃn", "", "damage to air, water or land by dirty materials", "Air pollution is a problem in big cities.", "ჰაერის დაბინძურება დიდი ქალაქების პრობლემაა."],
      ["protect", "დაცვა", "verb", "prəˈtekt", "", "to keep someone or something safe", "We must protect our rivers.", "ჩვენი მდინარეები უნდა დავიცვათ.", ["defend"], ["harm"]],
      ["waste", "ფუჭად ხარჯვა", "verb", "weɪst", "", "to use more of something than you need", "Don't waste water.", "წყალს ფუჭად ნუ დახარჯავ.", [], ["save"]],
      ["environment", "გარემო", "noun", "ɪnˈvaɪrənmənt", "", "the air, water and land around us", "Plastic bags are bad for the environment.", "პლასტიკის პარკები გარემოსთვის საზიანოა."],
    ],
    choose: [
      ["The river is brown. The water ___ be dirty.", "must", "can't", "might not", "ნიშანი თვალსაჩინოა, თითქმის დარწმუნებული ვართ: must be."],
      ["I'm not sure, but it ___ rain later.", "might", "must", "can't", "I'm not sure გაურკვევლობას გამოხატავს: might."],
      ["That ___ be a wolf. There are no wolves here!", "can't", "must", "could", "დარწმუნებული ვართ, რომ შეუძლებელია: can't be."],
    ],
    fill: [
      ["The lights are on. They ___ be at home. (it's almost certain)", ["must"], "შუქი ანთია. სახლში უნდა იყვნენ.", "თითქმის დარწმუნებული დასკვნა: must."],
      ["She isn't here. She might ___ at work. (be)", ["be"], "აქ არ არის. შეიძლება სამსახურშია.", "მოდალურ ზმნას მოსდევს საწყისი ფორმა to-ს გარეშე."],
    ],
    fix: [
      ["It might to snow tomorrow.", "It might snow tomorrow.", "might-ის შემდეგ to არ იწერება.", ["It may snow tomorrow.", "It could snow tomorrow."]],
      ["He mustn't be at home; his car isn't here.", "He can't be at home; his car isn't here.", "უარყოფითი დასკვნა can't-ით გამოიხატება. mustn't აკრძალვაა.", ["He can't be home; his car isn't here."]],
    ],
    pairs: [
      ["This river must be very old.", "ეს მდინარე ძალიან ძველი უნდა იყოს."],
      ["It might rain this evening.", "შეიძლება ამ საღამოს იწვიმოს.", ["It may rain this evening.", "It might rain tonight.", "It could rain this evening."]],
      ["You can't be serious!", "არ შეიძლება, სერიოზულად ამბობდე!"],
      ["We should recycle more plastic.", "მეტი პლასტიკი უნდა გადავამუშაოთ."],
      ["There could be bears in this forest.", "ამ ტყეში შეიძლება დათვები იყოს.", ["There might be bears in this forest.", "There may be bears in this forest."]],
      ["Don't waste water.", "წყალს ფუჭად ნუ დახარჯავ.", ["Do not waste water."]],
    ],
    dialogue: {
      lines: "Anna: Today we're talking about water. Luka, how much water does one person use at home every day?\nLuka: It might surprise you. In many cities it's about a hundred and fifty litres.\nAnna: That must be mostly for drinking and cooking.\nLuka: No, that's only a small part. Most of it goes to the shower and the toilet.\nAnna: So what can we do?\nLuka: Take shorter showers and repair old taps. One bad tap could waste twenty litres a day.",
      gaps: [
        ["Luka: It ___ surprise you. It's about a hundred and fifty litres.", "might", "must to", "can't", "ლუკა ვარაუდს გამოთქვამს: might."],
        ["Anna: So what can we do?\nLuka: Take ___ and repair old taps.", "shorter showers", "longer showers", "less medicine", "რჩევაა უფრო მოკლე შხაპი და ონკანების შეკეთება."],
      ],
    },
    reading: {
      text: "Ten years ago nobody wanted to walk along the Tsisa river. There were plastic bottles in the trees, old tyres in the water, and no fish. \"It smelled terrible in summer,\" says Tamar, who has lived there all her life. \"Visitors asked if it was safe to open a window.\"\n\nThen a local school started a small project. Every Saturday, thirty children and their parents collected rubbish. In the first month they filled two hundred bags. A nearby factory was dropping dirty water into the river, so the students wrote to the newspaper. The story was published, and the factory had to change.\n\nToday the fish are back, and so are the birds. Last spring a biologist found the tracks of an otter in the mud. \"It might be only one animal,\" she said, \"but an otter can't live in dirty water. This river must be healthy again.\" The Saturday group still meets, but now they mostly have picnics.",
      questions: [
        ["What was the river like ten years ago?", "dirty and without fish", "clean but dangerous", "popular with visitors", "There were plastic bottles, old tyres, and no fish."],
        ["Why did the factory change?", "The students' story appeared in the newspaper.", "The children collected its rubbish.", "The factory was sold.", "The students wrote to the newspaper. The story was published."],
        ["Why are the otter's tracks good news?", "They show that the water is clean.", "They show that there are many otters.", "Otters collect rubbish.", "An otter can't live in dirty water."],
      ],
    },
    speak: { question: "What environmental problem do you see in your city, and what could people do about it?", ka: "რა ეკოლოგიურ პრობლემას ხედავ შენს ქალაქში და რისი გაკეთება შეუძლიათ ადამიანებს?", sample: "Air pollution is a big problem in my city. There are too many cars. People could use buses or bicycles more often, and the city should plant more trees. It might take years, but we must start now." },
    write: { prompt: "Choose one environmental problem in your area. Describe it and suggest two ways to solve it.", ka: "აირჩიე ერთი ეკოლოგიური პრობლემა შენს მხარეში. აღწერე და შესთავაზე მოგვარების ორი გზა.", min: 60, sample: "The biggest environmental problem in my area is plastic rubbish near the lake. People have picnics there at weekends and leave bottles and bags behind. It is bad for the wildlife and it looks terrible. I think there are two ways to solve this problem. First, the city could put more bins near the lake, because now there is only one. Second, schools could organise a cleaning day every month. When children help to clean a place, they protect it later. It might not solve everything, but it would be a good start." },
  },
  {
    category: "communication",
    words: [
      ["wedding", "ქორწილი", "noun", "ˈwedɪŋ", "👰", "the day when two people marry, and the party for it", "Three hundred guests came to the wedding.", "ქორწილში სამასი სტუმარი მოვიდა."],
      ["fireworks", "ფოიერვერკი", "noun", "ˈfaɪərwɜːrks", "🎆", "things that explode with bright colours in the sky", "We watched the fireworks at midnight.", "შუაღამისას ფოიერვერკს ვუყურებდით."],
      ["toast", "სადღეგრძელო", "noun", "toʊst", "🥂", "words you say before people drink together", "My uncle made a toast to peace.", "ბიძაჩემმა მშვიდობის სადღეგრძელო თქვა."],
      ["costume", "კოსტიუმი (ტრადიციული)", "noun", "ˈkɑːstuːm", "🎭", "special clothes for a holiday, dance or play", "The dancers wore a national costume.", "მოცეკვავეებს ეროვნული კოსტიუმი ეცვათ."],
      ["celebrate", "აღნიშვნა, ზეიმი", "verb", "ˈselɪbreɪt", "", "to do something special on an important day", "How do you celebrate New Year?", "როგორ აღნიშნავ ახალ წელს?"],
      ["tradition", "ტრადიცია", "noun", "trəˈdɪʃn", "", "something people have done for many years", "Making churchkhela is an old tradition.", "ჩურჩხელის კეთება ძველი ტრადიციაა.", ["custom"]],
      ["guest", "სტუმარი", "noun", "ɡest", "", "a person you invite to your home or party", "In Georgia, a guest is a gift from God.", "საქართველოში სტუმარი ღვთისაა.", ["visitor"], ["host"]],
      ["ancestor", "წინაპარი", "noun", "ˈænsestər", "", "a person in your family who lived long ago", "Our ancestor built this tower.", "ეს კოშკი ჩვენმა წინაპარმა ააშენა."],
    ],
    choose: [
      ["The woman ___ lives next door is a dancer.", "who", "which", "where", "ადამიანზე ვამბობთ who."],
      ["This is the church ___ my parents got married.", "where", "which", "who", "ადგილზე, სადაც რაღაც მოხდა, ვამბობთ where."],
      ["Khinkali is a dish ___ comes from the mountains.", "that", "who", "where", "საგანზე ვამბობთ that ან which."],
    ],
    fill: [
      ["The man ___ car is outside is my uncle.", ["whose"], "კაცი, რომლის მანქანაც გარეთ დგას, ბიძაჩემია.", "კუთვნილებას whose გამოხატავს."],
      ["I know a place ___ you can hear old songs.", ["where"], "ვიცი ადგილი, სადაც ძველ სიმღერებს მოისმენ.", "place-ს მოსდევს where."],
    ],
    fix: [
      ["My aunt, which lives in Gori, is a nurse.", "My aunt, who lives in Gori, is a nurse.", "ადამიანზე which არ იხმარება: who."],
      ["This is the song that I love it.", "This is the song that I love.", "that უკვე ცვლის song-ს, ამიტომ it ზედმეტია.", ["This is the song I love.", "This is the song which I love."]],
    ],
    pairs: [
      ["This is the house where I was born.", "ეს ის სახლია, სადაც დავიბადე."],
      ["The person who leads the feast is called the tamada.", "ადამიანს, რომელიც სუფრას უძღვება, თამადა ჰქვია."],
      ["Do you know anyone who speaks Greek?", "იცნობ ვინმეს, ვინც ბერძნულად ლაპარაკობს?", ["Do you know anybody who speaks Greek?", "Do you know someone who speaks Greek?"]],
      ["We celebrate New Year with our family.", "ახალ წელს ოჯახთან ერთად აღვნიშნავთ.", ["We celebrate New Year with family.", "We celebrate the New Year with our family."]],
      ["It is a tradition that everyone loves.", "ეს ტრადიციაა, რომელიც ყველას უყვარს.", ["This is a tradition that everyone loves.", "It is a tradition everyone loves.", "It is a tradition which everyone loves.", "It is a tradition that everybody loves."]],
      ["The guests danced all night.", "სტუმრები მთელი ღამე ცეკვავდნენ.", ["The guests danced the whole night.", "The guests were dancing all night."]],
    ],
    dialogue: {
      lines: "Mia: Levan, how was the wedding in India?\nLevan: Amazing! It lasted three days. The groom, who is an old friend of mine, arrived on a white horse.\nMia: A horse? What did you wear?\nLevan: They gave me a long orange costume that was made of silk.\nMia: Was it very different from a Georgian wedding?\nLevan: Yes and no. The colours were different, but there was a big table where everybody ate, sang and told stories. I felt at home.",
      gaps: [
        ["Levan: The groom, ___ is an old friend of mine, arrived on a white horse.", "who", "which", "whose", "groom ადამიანია: who."],
        ["Mia: Was it very different from a Georgian wedding?\nLevan: Yes and no. There was a big table ___ everybody ate and sang.", "where", "who", "what", "მაგიდა აქ ადგილია, სადაც ყველა შეიკრიბა: where."],
      ],
    },
    reading: {
      text: "A visitor who sits down at a Georgian table for the first time often makes the same mistake: they eat too much in the first ten minutes. They don't know that a supra can last six hours, and that the best dishes might still be in the kitchen.\n\nA supra is a feast, but it is not only about food. The most important person is the tamada, who leads the evening. He or she makes toasts to peace, to parents, to children, and to people who are no longer with us. Each toast is a small speech, and a good tamada can make guests laugh and cry in the same minute. Nobody drinks before the toast is finished.\n\nBetween the toasts people sing, often in three voices. One of these songs, \"Chakrulo\", has travelled further than any guest: in 1977 it was sent into space on the Voyager spacecraft. The supra is a place where strangers become friends, so come hungry, but eat slowly.",
      questions: [
        ["What mistake do first-time visitors make?", "They eat too much at the beginning.", "They arrive too late.", "They sing too loudly.", "They eat too much in the first ten minutes."],
        ["What does the tamada do?", "leads the evening and makes toasts", "cooks the food", "teaches the guests to dance", "The tamada, who leads the evening, makes toasts."],
        ["What happened to the song \"Chakrulo\" in 1977?", "It was sent into space.", "It was written.", "It was forgotten.", "In 1977 it was sent into space on the Voyager spacecraft."],
      ],
    },
    speak: { question: "Explain a Georgian tradition to a foreign friend. What happens, and why is it important?", ka: "აუხსენი უცხოელ მეგობარს ერთი ქართული ტრადიცია. რა ხდება და რატომ არის მნიშვნელოვანი?", sample: "In Georgia we have a tradition that is called mekvle. The mekvle is the first person who enters your house after midnight on New Year. This person brings sweets and good luck for the whole year." },
    write: { prompt: "A foreign friend is coming to Georgia for a holiday or family celebration. Write to them and explain what will happen.", ka: "უცხოელი მეგობარი საქართველოში დღესასწაულზე ან ოჯახურ ზეიმზე ჩამოდის. მისწერე და აუხსენი, რა მოხდება.", min: 60, sample: "Hi Tom, I'm so happy that you are coming to us for New Year! Let me explain what will happen. On 31 December the whole family cooks together. We make satsivi, which is cold chicken in walnut sauce, and gozinaki, a sweet that is made of honey and nuts. At midnight there are fireworks everywhere. After that we wait for the first guest, who brings luck to the house. This year it will be you! Bring some sweets and a big smile. Don't eat before you come, because the table will be full. See you soon!" },
  },
  {
    category: "relationships",
    words: [
      ["proud", "ამაყი", "adjective", "praʊd", "🏆", "very pleased about something you or your family did", "I'm proud of my daughter.", "ჩემი ქალიშვილით ვამაყობ.", [], ["ashamed"]],
      ["jealous", "ეჭვიანი, შურიანი", "adjective", "ˈdʒeləs", "😒", "unhappy because someone has what you want", "He was jealous of his brother's success.", "მას ძმის წარმატების შურდა.", ["envious"]],
      ["embarrassed", "დარცხვენილი", "adjective", "ɪmˈbærəst", "😳", "feeling shy or silly in front of others", "I was embarrassed when I forgot her name.", "დავირცხვინე, როცა მისი სახელი დამავიწყდა."],
      ["lonely", "მარტოსული", "adjective", "ˈloʊnli", "🥺", "sad because you have no one to talk to", "She felt lonely in the new city.", "ახალ ქალაქში თავს მარტოსულად გრძნობდა."],
      ["apologise", "ბოდიშის მოხდა", "verb", "əˈpɑːlədʒaɪz", "", "to say that you are sorry", "You should apologise to your sister.", "დას ბოდიში უნდა მოუხადო.", ["say sorry"]],
      ["forgive", "პატიება", "verb", "fərˈɡɪv", "", "to stop being angry with someone", "Please forgive me for being late.", "გთხოვ, მაპატიე დაგვიანება.", ["pardon"]],
      ["get on with", "კარგი ურთიერთობის ქონა", "verb", "ɡet ˈɑːn wɪð", "", "to have a good relationship with someone", "I get on with all my cousins.", "ყველა ბიძაშვილთან კარგი ურთიერთობა მაქვს.", ["get along with"]],
      ["fall out", "წაჩხუბება", "verb", "fɔːl aʊt", "", "to argue and stop being friends", "They often fall out over money.", "ისინი ფულის გამო ხშირად ჩხუბდებიან.", ["quarrel"], ["make up"]],
    ],
    choose: [
      ["They had an argument, but they ___ the next day.", "made up", "fell out", "broke down", "make up ნიშნავს შერიგებას."],
      ["My grandparents ___ me after my mother went abroad.", "looked after", "looked for", "looked like", "look after ნიშნავს ზრუნვას, look for კი ძებნას."],
      ["I really ___ my uncle. I want to be like him.", "look up to", "look down on", "fall out with", "look up to ნიშნავს ვინმეს პატივისცემასა და აღფრთოვანებას."],
    ],
    fill: [
      ["Do you get ___ with your boss?", ["on", "along"], "უფროსთან კარგი ურთიერთობა გაქვს?", "get on (with) ნიშნავს კარგ ურთიერთობას. ამერიკულში: get along."],
      ["Tea and Irakli have broken ___. They aren't a couple now.", ["up"], "თეა და ირაკლი დაშორდნენ. ახლა წყვილი აღარ არიან.", "break up ნიშნავს დაშორებას."],
    ],
    fix: [
      ["She takes after to her mother.", "She takes after her mother.", "take after-ს პირდაპირ მოსდევს ადამიანი, to-ს გარეშე."],
      ["I fell out my best friend.", "I fell out with my best friend.", "ვისთან იჩხუბე, with-ით ვამბობთ: fall out with.", ["My best friend and I fell out."]],
    ],
    pairs: [
      ["I get on well with my sister.", "დასთან კარგი ურთიერთობა მაქვს.", ["I get along well with my sister."]],
      ["Why did you fall out with him?", "რატომ წაეჩხუბე მას?", ["Why did you fall out with her?"]],
      ["I am sorry that I shouted at you.", "ბოდიში, რომ გიყვირე.", ["I am sorry I shouted at you.", "I'm sorry for shouting at you."]],
      ["They argued, but they made up quickly.", "იჩხუბეს, მაგრამ მალე შერიგდნენ.", ["They argued but quickly made up.", "They argued, but they soon made up.", "They argued, but soon made up."]],
      ["Who looks after your children?", "ვინ უვლის შენს შვილებს?", ["Who takes care of your children?", "Who looks after your kids?"]],
      ["He is proud of his son.", "ის თავისი შვილით ამაყობს.", ["She is proud of her son."]],
    ],
    dialogue: {
      lines: "Kate: Hi, Dato. Can we talk about yesterday?\nDato: I don't know. You told everybody my secret, Kate.\nKate: I know, and I'm really sorry. I didn't think. I was embarrassed all night.\nDato: I was angry because I trusted you.\nKate: You're right. I won't do it again. Can you forgive me?\nDato: All right. I don't want to fall out with my best friend.\nKate: Thank you. Let me buy you lunch.",
      gaps: [
        ["Dato: You told everybody my secret, Kate.\nKate: I know, and I'm really ___.", "sorry", "proud", "jealous", "ქეითი ბოდიშს იხდის."],
        ["Kate: Can you forgive me?\nDato: All right. I don't want to ___ my best friend.", "fall out with", "look after", "get on with", "დათოს მეგობართან ჩხუბი არ უნდა: fall out with."],
      ],
    },
    reading: {
      text: "Zaza and Guram grew up in the same street in Telavi. They went to the same school, supported the same football team and once shared one pair of skis for a whole winter. Then, when they were twenty-five, they fell out. Zaza had borrowed some money and was slow to pay it back. Guram said something cruel in front of other people. Neither of them apologised.\n\nThirty years passed. They lived three streets apart and crossed the road when they saw each other. Then one morning Guram found an old photograph: two boys with one pair of skis, laughing. He looked at it for a long time, put it in his pocket and walked to Zaza's house.\n\nZaza opened the door. Guram didn't know what to say, so he gave him the photograph. Zaza looked at it, disappeared into the house and came back with an envelope. On it, in old blue ink, were the words \"For Guram\". The money was inside. \"I had it ready the next week,\" he said. \"I was too proud to bring it.\"",
      questions: [
        ["Why did the two friends fall out?", "because of money and cruel words", "because of a pair of skis", "because of football", "Zaza was slow to pay the money back, and Guram said something cruel."],
        ["What made Guram go to Zaza's house?", "an old photograph", "a letter from Zaza", "a football match", "Guram found an old photograph."],
        ["What do we learn from the envelope?", "Zaza had wanted to pay long ago.", "Zaza never had the money.", "Guram owed Zaza money.", "I had it ready the next week: ფული დიდი ხანია მზად ჰქონდა, მაგრამ სიამაყემ შეუშალა ხელი."],
      ],
    },
    speak: { question: "You forgot your best friend's birthday. Apologise and explain what happened.", ka: "საუკეთესო მეგობრის დაბადების დღე დაგავიწყდა. მოუხადე ბოდიში და აუხსენი, რა მოხდა.", sample: "I'm so sorry that I forgot your birthday. I was working all weekend and I didn't look at the calendar. I feel terrible. Please forgive me, and let me invite you to dinner on Friday." },
    write: { prompt: "You had an argument with a friend. Write a message: apologise, explain why it happened, and suggest how to make up.", ka: "მეგობართან იჩხუბე. მისწერე: მოუხადე ბოდიში, ახსენი მიზეზი და შესთავაზე შერიგება.", min: 60, sample: "Dear Ani, I want to apologise for what I said on Saturday. I was tired after work, and I was a little jealous because you were spending a lot of time with your new colleagues. That is not a good reason to shout at a friend, and I am really sorry. We have always got on so well, and I don't want to lose you because of one stupid evening. Can we meet on Thursday? I will bring your favourite cake, and I promise to listen more than I talk. I hope you can forgive me. Love, Nutsa" },
  },
  {
    category: "technology",
    words: [
      ["laptop", "ლეპტოპი", "noun", "ˈlæptɑːp", "💻", "a small computer that you can carry", "My laptop is very slow today.", "ჩემი ლეპტოპი დღეს ძალიან ნელია."],
      ["charger", "დამტენი", "noun", "ˈtʃɑːrdʒər", "🔌", "a thing that puts power into a phone or computer", "Have you got a phone charger?", "ტელეფონის დამტენი გაქვს?"],
      ["headphones", "ყურსასმენი", "noun", "ˈhedfoʊnz", "🎧", "you wear them on your ears to listen to music", "He wears headphones on the bus.", "ავტობუსში ყურსასმენი უკეთია."],
      ["connection", "კავშირი, ინტერნეტკავშირი", "noun", "kəˈnekʃn", "", "the link between a device and the internet", "The connection is bad in the mountains.", "მთაში კავშირი ცუდია."],
      ["update", "განახლება", "verb", "ˌʌpˈdeɪt", "", "to make a program newer and better", "You need to update this app.", "ეს აპლიკაცია უნდა განაახლო."],
      ["delete", "წაშლა", "verb", "dɪˈliːt", "", "to remove something from a phone or computer", "Don't delete my photos!", "ჩემი ფოტოები არ წაშალო!", ["remove"], ["save"]],
      ["search", "ძებნა", "verb", "sɜːrtʃ", "", "to look for information", "You can search for any word here.", "აქ ნებისმიერი სიტყვის ძებნა შეგიძლია.", ["look for"]],
      ["share", "გაზიარება", "verb", "ʃer", "", "to let other people see or use something", "Never share your password.", "პაროლი არასდროს გააზიარო."],
    ],
    choose: [
      ["He said that he ___ a new phone.", "wanted", "want", "is wanting", "ირიბ მეტყველებაში Present Simple იქცევა Past Simple-ად: wanted."],
      ["She ___ me that the app was free.", "told", "said", "spoke", "told-ს მოსდევს ადამიანი (me), said-ს პირდაპირ არა."],
      ["They asked where I ___.", "lived", "did I live", "do live", "ირიბ კითხვაში სიტყვათა რიგი ჩვეულებრივია და დრო უკან იწევს: where I lived."],
    ],
    fill: [
      ["\"I can help you.\" He said he ___ help me.", ["could"], "მან თქვა, რომ ჩემი დახმარება შეეძლო.", "ირიბ მეტყველებაში can იქცევა could-ად."],
      ["\"I will call you.\" She said she ___ call me.", ["would"], "მან თქვა, რომ დამირეკავდა.", "ირიბ მეტყველებაში will იქცევა would-ად."],
    ],
    fix: [
      ["He said me that he was busy.", "He told me that he was busy.", "როცა ვასახელებთ, ვის უთხრა, ვიყენებთ told-ს.", ["He said that he was busy.", "He said to me that he was busy.", "He told me he was busy."]],
      ["She asked me what did I want.", "She asked me what I wanted.", "ირიბ კითხვაში did არ იხმარება."],
    ],
    pairs: [
      ["She said that the internet was slow.", "მან თქვა, რომ ინტერნეტი ნელი იყო."],
      ["He told me that he was busy.", "მან მითხრა, რომ დაკავებული იყო.", ["He told me he was busy.", "She told me that she was busy.", "She told me she was busy."]],
      ["They asked me where I worked.", "მათ მკითხეს, სად ვმუშაობდი."],
      ["Turn it off and turn it on again.", "გამორთე და ისევ ჩართე.", ["Switch it off and switch it on again.", "Turn it off and on again.", "Switch it off and on again."]],
      ["I need to update my laptop.", "ლეპტოპი უნდა განვაახლო.", ["I have to update my laptop.", "I must update my laptop."]],
      ["Never share your password.", "პაროლი არასდროს გააზიარო.", ["Never share your passwords."]],
    ],
    dialogue: {
      lines: "Assistant: Tech support, good afternoon. How can I help?\nIrakli: Hello. My laptop has no internet connection. I called yesterday, and your colleague said that it was a problem with the cable.\nAssistant: Did he ask you to check the cable?\nIrakli: Yes. He told me to change it, but nothing happened.\nAssistant: All right. Please turn the box off, wait ten seconds and turn it on again.\nIrakli: One moment. Oh, it's working! He didn't tell me that.",
      gaps: [
        ["Irakli: Your colleague ___ that it was a problem with the cable.", "said", "told", "asked", "ადამიანი არ არის დასახელებული, ამიტომ said that."],
        ["Assistant: Please turn the box off, ___ and turn it on again.", "wait ten seconds", "change the cable", "call my colleague", "ინსტრუქცია: turn off, wait ten seconds, turn on again."],
      ],
    },
    reading: {
      text: "\"You won't last two days,\" my brother said when I told him about my plan: one week without the internet. No messages, no maps, no videos. I put my phone in a drawer on Sunday evening and gave him the key.\n\nMonday was awful. I reached for my pocket about a hundred times. On the bus I didn't know where to look, so I looked at people. Almost all of them were looking at their phones. On Tuesday I got lost and asked an old man for help. He said that he was going the same way, and he told me the history of every building in the street.\n\nBy Thursday something had changed. I was sleeping better, and I finished a book for the first time in a year. But it wasn't all wonderful. I missed a friend's party because the invitation was online, and I couldn't pay a bill.\n\nWhen my brother gave the phone back, there were 214 messages. Only six of them were important. I haven't left the internet, but now the phone sleeps in the drawer every night.",
      questions: [
        ["What did the writer's brother think?", "that the plan would fail quickly", "that the plan was excellent", "that a week was too short", "You won't last two days: ძმას არ სჯეროდა, რომ გამოუვიდოდა."],
        ["What was a disadvantage of the week offline?", "missing a party", "sleeping badly", "reading too much", "I missed a friend's party because the invitation was online."],
        ["What does the writer do now?", "puts the phone away at night", "never uses the internet", "answers every message", "Now the phone sleeps in the drawer every night."],
      ],
    },
    speak: { question: "Are smartphones good or bad for children? Give one argument for and one against.", ka: "სმარტფონი ბავშვებისთვის კარგია თუ ცუდი? მოიყვანე ერთი არგუმენტი მომხრე და ერთი მოწინააღმდეგე.", sample: "On the one hand, children can search for information and call their parents. On the other hand, they often sleep badly and find it hard to concentrate. I think a phone is fine, but only for an hour a day." },
    write: { prompt: "What are the advantages and disadvantages of social media? Write about both sides and give your opinion.", ka: "რა დადებითი და უარყოფითი მხარე აქვს სოციალურ ქსელებს? დაწერე ორივეზე და გამოთქვი შენი აზრი.", min: 70, sample: "Social media is part of our lives now, but is it good for us? On the one hand, it helps us to stay in touch with friends who live abroad. My aunt told me that she saw her grandson's first steps online. It is also a quick way to share news and find a job. On the other hand, it takes a lot of time, and not everything that people publish is true. Some of my friends say that they feel lonely after an hour of looking at perfect photos. In my opinion, social media is useful if we control it. I have deleted two apps, and I don't miss them." },
  },
  {
    category: "travel",
    words: [
      ["luggage", "ბარგი", "noun", "ˈlʌɡɪdʒ", "🛄", "the bags you take when you travel", "Our luggage arrived two days later.", "ჩვენი ბარგი ორი დღის შემდეგ ჩამოვიდა.", ["baggage"]],
      ["map", "რუკა", "noun", "mæp", "🗺️", "a drawing that shows where places are", "We couldn't find the street on the map.", "ქუჩა რუკაზე ვერ ვიპოვეთ."],
      ["police station", "პოლიციის განყოფილება", "noun", "pəˈliːs ˌsteɪʃn", "🚓", "the building where police officers work", "I reported it at the police station.", "ამის შესახებ პოლიციის განყოფილებაში განვაცხადე."],
      ["connecting flight", "შემაერთებელი რეისი", "noun", "kəˈnektɪŋ flaɪt", "🛬", "a second plane that you take to finish your journey", "The connecting flight leaves from gate nine.", "შემაერთებელი რეისი მეცხრე გასასვლელიდან გადის."],
      ["refund", "თანხის დაბრუნება", "noun", "ˈriːfʌnd", "", "money that is given back to you", "The airline gave us a full refund.", "ავიაკომპანიამ თანხა სრულად დაგვიბრუნა."],
      ["miss", "დაგვიანება, გაცდენა", "verb", "mɪs", "", "to be too late for a bus, train or plane", "Hurry up, or we will miss the train!", "იჩქარე, თორემ მატარებელზე დაგვაგვიანდება!", [], ["catch"]],
      ["cancel", "გაუქმება", "verb", "ˈkænsl", "", "to decide that something planned will not happen", "They had to cancel the flight.", "მათ რეისის გაუქმება მოუწიათ.", ["call off"]],
      ["damage", "დაზიანება", "verb", "ˈdæmɪdʒ", "", "to harm or break something", "Be careful not to damage the camera.", "ფრთხილად, კამერა არ დააზიანო."],
    ],
    choose: [
      ["When we got to the station, the train ___.", "had left", "has left", "leaves", "მატარებელი ჩვენს მისვლამდე გავიდა: Past Perfect (had left)."],
      ["I couldn't pay because I ___ my wallet at home.", "had left", "have left", "was leaving", "საფულის დარჩენა გადახდის მცდელობაზე ადრე მოხდა: had left."],
      ["She had never ___ by plane before that day.", "travelled", "travel", "travelling", "had-ის შემდეგ საჭიროა მესამე ფორმა: travelled."],
    ],
    fill: [
      ["The film had already ___ when we arrived. (begin)", ["begun"], "როცა მივედით, ფილმი უკვე დაწყებული იყო.", "begin, began, begun: Past Perfect-ში მესამე ფორმაა."],
      ["He was sad because he ___ lost his passport.", ["had", "'d"], "მოწყენილი იყო, რადგან პასპორტი დაკარგული ჰქონდა.", "დაკარგვა უფრო ადრე მოხდა: had + lost."],
    ],
    fix: [
      ["After we had ate, we went to the beach.", "After we had eaten, we went to the beach.", "had-ის შემდეგ მესამე ფორმაა საჭირო: eaten.", ["After we ate, we went to the beach."]],
      ["The bus has gone when I arrived.", "The bus had gone when I arrived.", "წარსულ მოქმედებაზე უფრო ადრე მომხდარი: had gone.", ["The bus had already gone when I arrived."]],
    ],
    pairs: [
      ["The plane had already left when we arrived.", "როცა მივედით, თვითმფრინავი უკვე გაფრენილი იყო."],
      ["I had never seen the sea before.", "მანამდე ზღვა არასდროს მენახა."],
      ["I would like a refund, please.", "თანხის დაბრუნება მსურს, თუ შეიძლება.", ["I'd like a refund, please.", "I would like to get a refund, please."]],
      ["My luggage has not arrived.", "ჩემი ბარგი არ ჩამოსულა.", ["My luggage hasn't arrived yet.", "My luggage has not arrived yet.", "My baggage has not arrived."]],
      ["Our flight was cancelled because of fog.", "ჩვენი რეისი ნისლის გამო გაუქმდა.", ["Our flight was canceled because of fog.", "Our flight was cancelled due to fog.", "Our flight was canceled due to fog.", "Our flight was cancelled because of the fog."]],
      ["I want to make a complaint.", "საჩივრის შეტანა მინდა.", ["I want to complain.", "I would like to make a complaint."]],
    ],
    dialogue: {
      lines: "Clerk: Good evening, sir. Can I help you?\nLevan: I hope so. I've missed my flight to London. My first plane was two hours late.\nClerk: I see. When you landed, had the London flight already left?\nLevan: Yes, the gate had closed ten minutes before I got there.\nClerk: Don't worry. I can put you on the first flight tomorrow, at seven.\nLevan: And where will I sleep tonight?\nClerk: We'll pay for a hotel. Here is a ticket for dinner, too.",
      gaps: [
        ["Levan: The gate ___ ten minutes before I got there.", "had closed", "has closed", "will close", "გასასვლელი მის მისვლამდე დაიკეტა: Past Perfect."],
        ["Levan: And where will I sleep tonight?\nClerk: ___", "We'll pay for a hotel.", "At seven tomorrow.", "The gate is closed.", "კითხვა ღამის გასათევზეა: კომპანია სასტუმროს გადაიხდის."],
      ],
    },
    reading: {
      text: "Subject: Problems with booking 4471\n\nDear Sir or Madam,\n\nI am writing to complain about my stay at your hotel from 3 to 6 August. I had booked a quiet double room with a sea view, and I had paid the full price in advance.\n\nWhen we arrived, the receptionist told us that our room had been given to another guest. We were put in a small room above the kitchen. It was noisy until midnight, and the air conditioning did not work. I reported this twice, but nobody came to repair it. On the last day we were also asked to pay for breakfast, although it was included in the price.\n\nI understand that mistakes happen. However, we did not get what we had paid for. I would therefore like a refund of half the price of the room, which is 240 lari, and the 60 lari that we paid for breakfast. I have attached copies of the booking and the bill.\n\nI look forward to hearing from you within ten days.\n\nYours faithfully,\nMaia Kiknadze",
      questions: [
        ["Why didn't the family get the room they had booked?", "It had been given to someone else.", "They arrived too late.", "They hadn't paid for it.", "Our room had been given to another guest."],
        ["How much money does the writer want back in total?", "300 lari", "240 lari", "60 lari", "240 ლარი ოთახისთვის და 60 ლარი საუზმისთვის: სულ 300."],
        ["What is the tone of the email?", "polite but firm", "rude and angry", "friendly and funny", "ავტორი ამბობს I understand that mistakes happen, მაგრამ თანხის დაბრუნებას მკაფიოდ ითხოვს."],
      ],
    },
    speak: { question: "Your flight was cancelled and you want your money back. What do you say to the airline?", ka: "შენი რეისი გაუქმდა და თანხის დაბრუნება გინდა. რას ეტყვი ავიაკომპანიას?", sample: "Good morning. My flight to Rome was cancelled yesterday, and I had already paid for a hotel there. I would like a full refund for the ticket, please. Could you tell me how long it will take?" },
    write: { prompt: "You bought something online, but it arrived late and damaged. Write a polite email and ask for a refund.", ka: "ონლაინ რაღაც იყიდე, მაგრამ დაგვიანებით და დაზიანებული მოვიდა. დაწერე თავაზიანი წერილი და მოითხოვე თანხის დაბრუნება.", min: 70, sample: "Dear Sir or Madam, I am writing about a suitcase that I ordered from your website on 2 May. You had promised to deliver it in five days, but it arrived two weeks later. I had already left for my holiday, so I had to buy another one. When I opened the box yesterday, I also saw that one wheel was broken. I have attached two photos. I would like a full refund of 180 lari, please. Could you also tell me how to send the suitcase back? I look forward to hearing from you soon. Yours faithfully, Giorgi Tsereteli" },
  },
]);
