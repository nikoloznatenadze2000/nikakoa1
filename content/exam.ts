import { clip } from "./audio";

/**
 * Practice papers for the English paper of the Georgian unified national exam: seven tasks, 70 points.
 * The structure follows the 2022-23 collection of the National Assessment and Examinations Center; every text is original.
 */
export interface ExamItem {
  /** The question. Gaps in a text have none. */
  prompt?: string;
  /** The right answer comes first here; the page sorts the options. Items without options pick from the task's `bank`. */
  options?: string[];
  answer: string;
  note: string;
}

export interface ExamTask {
  /** Task number in the paper, 1 to 7. */
  n: number;
  titleKa: string;
  aboutKa: string;
  points: number;
  /** Answers shared by all items: paragraph letters, a word list or lines of a dialogue. */
  bank?: string[];
  /** Read aloud on the page, never shown before the answers are checked. */
  script?: string;
  /** Paragraphs. "[3]" is the gap of the third item. */
  text?: string[];
  /** Whether the paragraphs carry the letters A, B, C. */
  lettered?: boolean;
  items: ExamItem[];
  essay?: { topic: string; min: number; max: number; sample: string };
}

export interface ExamPaper {
  id: string;
  titleKa: string;
  tasks: ExamTask[];
}

const choice = (prompt: string | undefined, options: string[], note: string): ExamItem => ({ prompt, options, answer: options[0]!, note });
const pick = (answer: string, note: string, prompt?: string): ExamItem => ({ prompt, answer, note });

export const EXAM_PAPERS: ExamPaper[] = [
  {
    id: "1",
    titleKa: "ვარიანტი 1",
    tasks: [
      {
        n: 1, points: 8, titleKa: "მოსმენა", aboutKa: "მოუსმინე ჩანაწერს და აირჩიე სწორი პასუხი. გამოცდაზე ჩანაწერი ორჯერ ისმინება, ამიტომ კითხვები მოსმენამდე წაიკითხე.",
        script: [
          "Hello everyone. My name is Laura, and today I want to tell you about the repair café in our town.",
          "Three years ago my old radio stopped working. It was not expensive, but it had belonged to my grandfather, so I didn't want to throw it away. I took it to a shop, and the man there laughed. He said that a new one would cost less than the repair. I went home angry. That evening I watched a video about people in the Netherlands who meet once a month and repair things together. I thought: why don't we do the same?",
          "First I needed a place. I asked the school, but it was closed at weekends. The sports centre wanted too much money. In the end the library gave us a room for free, because the director loved the idea.",
          "Then I needed people who could repair things. I put a notice in the supermarket and waited. For two weeks nobody called. Then my neighbour Peter, a retired bus driver, knocked on my door. He told me that he had repaired bicycles all his life. After him came a young engineer, and a woman who made clothes for the theatre.",
          "On the first Saturday I was very nervous. I expected about ten visitors. Forty came! They brought lamps, toasters, jackets, and even a doll without an arm. We didn't have enough chairs, and we ran out of tea in an hour, but everybody was happy to wait and talk.",
          "Not everything can be repaired, of course. Of every ten things that people bring, we save about seven. The most difficult are phones, because you can't open them easily. The easiest are clothes.",
          "People often ask me if we earn money. We don't. The visitors pay nothing, but there is a box by the door, and if they want, they can put some coins in it. We use that money to buy tools.",
          "What do I like most about the café? At first I thought it was saving things from the rubbish. Now I think it is the people. Last month a boy of fourteen came with his broken headphones. Peter didn't repair them. He showed the boy how to do it himself. Now the boy comes every month, and he helps other visitors.",
          "And my grandfather's radio? The young engineer opened it and found that one small wire was broken. The repair took five minutes. The radio is in my kitchen now, and I listen to it every morning.",
          "Next spring we want to open a second café in the next town. We already have the room and the tools, but we still need volunteers. So if you can repair something, or if you just make good tea, please come and talk to me after this. Thank you.",
        ].join("\n"),
        items: [
          choice("Why did Laura want to keep the old radio?", ["It had belonged to her grandfather.", "It was very expensive.", "It was almost new.", "She used it at work."], "ლაურა ამბობს: it had belonged to my grandfather. რადიო ძვირი არ იყო."),
          choice("What did the man in the shop tell Laura?", ["A new radio would be cheaper than the repair.", "He was too busy to help her.", "He wanted to buy the radio.", "She should learn to repair it."], "a new one would cost less than the repair: ახალი შეკეთებაზე იაფი დაჯდებოდა."),
          choice("Where did Laura get the idea of a repair café?", ["from a video", "from a neighbour", "from a newspaper", "from a trip abroad"], "I watched a video about people in the Netherlands. თვითონ იქ არ ყოფილა."),
          choice("Why does the café meet in the library?", ["The library does not ask for money.", "The library is near Laura's house.", "The library has the biggest room.", "The library is open every evening."], "the library gave us a room for free: ოთახი უფასოდ დაუთმეს."),
          choice("What was Peter's job before he retired?", ["a bus driver", "an engineer", "a shop assistant", "a tailor"], "a retired bus driver. ველოსიპედებს თავისთვის აკეთებდა, ინჟინერი კი სხვა ადამიანია."),
          choice("What happened on the first Saturday?", ["More people came than Laura had expected.", "Only a few people came.", "Visitors were angry about waiting.", "There was too much tea."], "ელოდა ათს, მოვიდა ორმოცი: I expected about ten visitors. Forty came!"),
          choice("What is the money in the box used for?", ["buying tools", "paying the volunteers", "paying for the room", "buying chairs"], "We use that money to buy tools: ამ ფულით ხელსაწყოებს ყიდულობენ."),
          choice("What does the second café still need?", ["people who will help", "a room", "tools", "a director"], "ოთახი და ხელსაწყოები უკვე აქვთ: we still need volunteers."),
        ],
      },
      {
        n: 2, points: 8, titleKa: "კითხვა: იპოვე აბზაცი", aboutKa: "წაიკითხე ტექსტი და იპოვე, რომელ აბზაცშია თითოეული კითხვის პასუხი. ერთ აბზაცს ორი კითხვაც შეიძლება შეესაბამებოდეს.",
        lettered: true, bank: ["A", "B", "C", "D", "E", "F"],
        text: [
          "Skerra is a small island in the north, and only eighty-four people live there. It has no airport, and the boat comes twice a week if the sea is calm. When I decided to work there as a teacher, my friends thought I was joking. The journey from my city took two days: a train, a bus, and four hours on a boat that never stopped moving.",
          "My house stood alone on a hill above the harbour. It had thick stone walls and tiny windows, and at first I thought it was ugly. After the first storm I understood why it was built like that, and I began to like it. The house had been empty for three years, but on the day I arrived somebody had lit the fire and left fresh bread on the table. I never found out who it was.",
          "There were nine pupils in the school, and they all sat in the same room. The youngest was six and the oldest was thirteen, so every evening I prepared several different lessons. It was hard work, but the older children helped the younger ones, and nobody was afraid to ask a question. I learned more about teaching there than I had at university.",
          "In December we had only five hours of daylight, and once the boat didn't come for three weeks. The shop ran out of milk, then coffee, then batteries. People weren't worried. They shared what they had and met every evening in the village hall to play music. An old fisherman taught me to play the violin, and he never laughed at my mistakes.",
          "There is no police station on Skerra, and nobody locks the door. If someone is very ill, a helicopter comes from the mainland, but usually Marit, the nurse, can help. She is also the postwoman, and she drives the only taxi. There are not enough people on the island to do all the work, so almost everyone does this.",
          "I had planned to stay for one year, and I kept my plan, although the children asked me to change it. I missed the cinema, my sister and, strangely, the noise of the traffic. Now I am back, and I lock my door again. But every summer I return to the island, and Marit meets me at the harbour with her taxi.",
        ],
        items: [
          pick("E", "მარიტი ექთანიც არის, ფოსტალიონიც და ტაქსის მძღოლიც.", "In which paragraph does the writer describe a person who has several jobs?"),
          pick("A", "The journey took two days: გზას ორი დღე დასჭირდა.", "In which paragraph does the writer say how long it took to get to the island?"),
          pick("B", "ვიღაცამ ცეცხლი დაანთო და პური დატოვა: I never found out who it was.", "In which paragraph does the writer mention help from an unknown person?"),
          pick("F", "I missed the cinema, my sister…: აქ miss მონატრებას ნიშნავს.", "In which paragraph does the writer say what she missed on the island?"),
          pick("D", "ვიოლინოზე დაკვრა ისწავლა: An old fisherman taught me to play the violin.", "In which paragraph does the writer say that she learned a new skill for her free time?"),
          pick("C", "იქ უფრო მეტი ისწავლა, ვიდრე უნივერსიტეტში: I learned more about teaching there than I had at university.", "In which paragraph does the writer compare her work with her studies?"),
          pick("D", "The shop ran out of milk, then coffee, then batteries. run out of ნიშნავს, რომ რაღაც გათავდა.", "In which paragraph does the writer mention things that people could not buy for a time?"),
          pick("B", "ჯერ სახლი მახინჯი ეგონა, მერე მოეწონა: I began to like it.", "In which paragraph does the writer change her opinion about a building?"),
        ],
      },
      {
        n: 3, points: 8, titleKa: "კითხვა: აირჩიე პასუხი", aboutKa: "წაიკითხე ტექსტი და აირჩიე ოთხიდან ერთი სწორი პასუხი.",
        text: [
          "Last August I flew to Edinburgh to start a summer course. It was my first trip abroad on my own, and my mother phoned me three times before I even reached the airport. I told her that I was nineteen and that nothing could go wrong.",
          "At Edinburgh Airport I picked up my black suitcase, found the right bus and felt very proud of myself. The feeling lasted until I opened the case in my room. Inside there were a man's shirts, a pair of black shoes and a thick pile of music. My own clothes, my books and my mother's home-made jam were somewhere else.",
          "I wanted to call the airport at once, but it was almost midnight and nobody answered. Then I noticed a card between the pages of the music. It said \"Daniel Reid, pianist\", and there was a phone number. My English was good on paper, but I had always been afraid of speaking it on the phone. I wrote down four sentences, practised them twice and called.",
          "Daniel didn't sound angry at all. He sounded relieved. He had a concert in Glasgow the next evening, and he couldn't play without his music. \"I've got your jam,\" he said, \"and I must admit it smells wonderful.\" We agreed to meet the next day at Glasgow station.",
          "I had to miss the first day of my course, and I was worried that my teacher would be annoyed. When I explained why I was not coming, she laughed and said that I was already having the best English lesson possible.",
          "Daniel was waiting under the big clock with my suitcase. He was much older than I had imagined, with white hair and a bright yellow scarf. He thanked me again and again and gave me a ticket for the concert. I had never listened to classical music for longer than five minutes, and I was sure I would fall asleep. Instead, I sat there for two hours and forgot where I was.",
          "After the concert I gave Daniel the jam. He still writes to me, and he always asks the same question: when is the next jar coming? As for me, I have tied a red ribbon to my suitcase. But sometimes I think that if I had done it earlier, I would have missed the best day of that summer.",
        ],
        items: [
          choice("How did the writer feel before the journey?", ["sure that everything would be fine", "afraid of flying", "sorry to leave home", "angry with the airport"], "nothing could go wrong: დარწმუნებული იყო, რომ ყველაფერი კარგად იქნებოდა."),
          choice("When did the writer notice the mistake?", ["in the room", "at the airport", "on the bus", "the next morning"], "ჩემოდანი ოთახში გახსნა და იქ მიხვდა: The feeling lasted until I opened the case in my room."),
          choice("How did the writer find Daniel's phone number?", ["It was on a card among his music.", "It was written on the suitcase.", "The airport gave it to the writer.", "The teacher knew it."], "a card between the pages of the music: ბარათი ნოტების ფურცლებს შორის იდო."),
          choice("Why did the writer prepare some sentences before the call?", ["Speaking English on the phone was frightening.", "Daniel did not speak English well.", "The writer wanted to complain.", "It was too late to talk for long."], "I had always been afraid of speaking it on the phone: ტელეფონზე ინგლისურად ლაპარაკის ეშინოდა."),
          choice("Why did Daniel need his suitcase quickly?", ["He was going to perform the next day.", "He was leaving the country.", "He had no warm clothes.", "He wanted to sell his music."], "He had a concert in Glasgow the next evening. perform ნიშნავს გამოსვლას."),
          choice("What did the teacher think about the writer's absence?", ["The meeting would be useful practice.", "The writer was not serious.", "The course should start later.", "Daniel should come to the lesson."], "the best English lesson possible: ეს შეხვედრა თვითონ იყო საუკეთესო გაკვეთილი."),
          choice("What happened at the concert?", ["The writer enjoyed it more than expected.", "The writer fell asleep.", "The writer left after five minutes.", "The writer sat next to Daniel."], "Instead სწორედ საპირისპიროს ნიშნავს: ეგონა, დაეძინებოდა, მაგრამ მოეწონა."),
          choice("What does the writer think about the mistake now?", ["It led to something good.", "It was Daniel's fault.", "It spoiled the whole summer.", "It could happen only once."], "შეცდომის გარეშე ზაფხულის საუკეთესო დღე არ ექნებოდა: I would have missed the best day."),
        ],
      },
      {
        n: 4, points: 12, titleKa: "ლექსიკა: ჩასვი სიტყვა", aboutKa: "შეავსე გამოტოვებული ადგილები სიიდან. თითო სიტყვა ერთხელ გამოიყენება, ორი კი ზედმეტია.",
        bank: ["careful", "changed", "dish", "friends", "immediately", "information", "knife", "meals", "money", "offer", "place", "salt", "spoil", "tired"],
        text: [
          "When I moved to another city to study, I could not cook at all. For the first month I ate ready-made [1] from the shop downstairs: pizza, burgers and more pizza. It was quick, but it was also unhealthy, and I began to feel [2] all the time. Then my flatmate Tom made me an [3]. \"If you wash the plates,\" he said, \"I'll teach you to cook a new [4] every week.\" I didn't need time to think. I agreed [5].",
          "We started with soup, because it is difficult to [6] it. Tom showed me how to hold a [7] safely when I cut vegetables. My first soup had too much [8] in it, and we both drank a litre of water afterwards, but we finished every bowl. By the end of the winter I could make ten different things, and I was spending half as much [9] on food.",
          "Something else [10] too. Other students started to join us on Fridays, and our small kitchen became the noisiest [11] in the building. Before that I hardly knew anybody there. Now I believe that cooking together is the easiest way to make [12].",
        ],
        items: [
          pick("meals", "ready-made meals: მზა კერძები. ჩამოთვლილია რამდენიმე, ამიტომ მრავლობითია."),
          pick("tired", "feel tired: თავს დაღლილად გრძნობს."),
          pick("offer", "make an offer: შესთავაზო. an მიუთითებს, რომ სიტყვა ხმოვნით იწყება."),
          pick("dish", "a new dish: ახალი კერძი. a-ს შემდეგ მხოლობითი რიცხვია საჭირო."),
          pick("immediately", "agreed immediately: მაშინვე დათანხმდა. ფიქრი არ დასჭირვებია."),
          pick("spoil", "to spoil: გაფუჭება. to-ს შემდეგ ზმნაა საჭირო."),
          pick("knife", "hold a knife: დანის დაჭერა."),
          pick("salt", "too much salt: ძალიან ბევრი მარილი, ამიტომ დალიეს ამდენი წყალი."),
          pick("money", "spend money on: ფულის დახარჯვა რაღაცაში."),
          pick("changed", "Something changed: რაღაც შეიცვალა. აქ წარსული დროის ზმნაა საჭირო."),
          pick("place", "the noisiest place: ყველაზე ხმაურიანი ადგილი."),
          pick("friends", "make friends: დამეგობრება."),
        ],
      },
      {
        n: 5, points: 12, titleKa: "გრამატიკა: შეავსე ტექსტი", aboutKa: "აირჩიე, რომელი სიტყვა აკლია: არტიკლი, წინდებული, კავშირი თუ ნაცვალსახელი.",
        text: [
          "My grandmother has lived in the same village [1] 1958. She says that [2] best thing about it is the silence. [3] she is over eighty, she still gets up at six and looks [4] two cows and a garden full [5] tomatoes.",
          "Every summer my cousins and I stay with her [6] a month. We used [7] complain, because there was nothing to do there. The village has no cinema, and you can use the internet only [8] you climb the hill.",
          "But last year [9] changed. Grandmother asked us to write down her stories, [10] nobody had ever recorded. Every evening we sat with her [11] it got dark, and by August we had filled three notebooks. This winter we are going to turn them [12] a small book.",
        ],
        items: [
          choice(undefined, ["since", "for", "from", "during"], "Present Perfect-თან დაწყების მომენტს since აჩვენებს: since 1958. for ხანგრძლივობასთან დგას."),
          choice(undefined, ["the", "a", "an", "some"], "აღმატებით ხარისხთან ყოველთვის the დგას: the best thing."),
          choice(undefined, ["Although", "Because", "Despite", "But"], "although: თუმცა, მიუხედავად იმისა, რომ. despite-ის შემდეგ წინადადება არ მოდის."),
          choice(undefined, ["after", "up", "down", "forward"], "look after: მოვლა."),
          choice(undefined, ["of", "with", "from", "by"], "full of: რაღაცით სავსე."),
          choice(undefined, ["for", "since", "while", "until"], "ხანგრძლივობა: for a month, ერთი თვით."),
          choice(undefined, ["to", "for", "at", "of"], "used to + ზმნა: ადრე ასე ხდებოდა, ახლა აღარ."),
          choice(undefined, ["if", "unless", "so", "than"], "only if: მხოლოდ იმ შემთხვევაში, თუ. unless უარყოფაა, „თუ არა“."),
          choice(undefined, ["something", "anything", "somewhere", "everywhere"], "დადებით წინადადებაში something: რაღაც შეიცვალა."),
          choice(undefined, ["which", "who", "what", "whose"], "which საგანს მიემართება: ამბები, რომლებიც. who ადამიანზე ითქმის."),
          choice(undefined, ["until", "by", "during", "to"], "until + წინადადება: სანამ არ დაბნელდა."),
          choice(undefined, ["into", "on", "at", "off"], "turn into: რაღაცად ქცევა."),
        ],
      },
      {
        n: 6, points: 6, titleKa: "საუბარი: აღადგინე დიალოგი", aboutKa: "ჩასვი დიალოგში გამოტოვებული ფრაზები. ორი ფრაზა ზედმეტია.",
        bank: ["How are you?", "How long does it take to get there?", "How often do you train?", "No, I've never tried it.", "No, you can borrow them.", "The first lesson is free.", "Weren't you afraid?", "Yes, I'd love that."],
        text: [
          "Kate: Hi, Luke! [1]",
          "Luke: Fine, thanks, just a bit tired. I've joined a climbing club.",
          "Kate: Climbing? [2]",
          "Luke: I was, at first. But we climb inside a sports hall, and you always wear a rope.",
          "Kate: That sounds safer than I imagined. [3]",
          "Luke: Twice a week, on Mondays and Thursdays.",
          "Kate: And is it expensive?",
          "Luke: [4] After that you pay thirty pounds a month.",
          "Kate: I see. Do I need to buy special shoes?",
          "Luke: [5] They have all sizes there.",
          "Kate: Great. Shall we go together on Thursday?",
          "Luke: [6] Let's meet outside the hall at half past five.",
          "Kate: Perfect. See you then!",
        ],
        items: [
          pick("How are you?", "ლუკი პასუხობს: Fine, thanks."),
          pick("Weren't you afraid?", "პასუხი I was (afraid) მხოლოდ ამ კითხვას ერგება."),
          pick("How often do you train?", "Twice a week პასუხობს კითხვას „რამდენად ხშირად?“."),
          pick("The first lesson is free.", "After that you pay: ჯერ უფასოა, მერე იხდი."),
          pick("No, you can borrow them.", "borrow: თხოვება. ყიდვა საჭირო არ არის, ადგილზე ყველა ზომა აქვთ."),
          pick("Yes, I'd love that.", "Shall we…? შეთავაზებაა. ასე თანხმდებიან."),
        ],
      },
      {
        n: 7, points: 16, titleKa: "ესე", aboutKa: "დაწერე ესე მოცემულ თემაზე, 120-170 სიტყვა.",
        items: [],
        essay: {
          topic: "Some people think that students should have a part-time job while they study. Do you agree or disagree? Give reasons and examples.",
          min: 120, max: 170,
          sample: "Many students work for a few hours a week while they study. In my opinion, a part-time job is a good idea, but only if it does not take too much time.\n\nFirst of all, work teaches us things that we cannot learn from books. For example, my cousin works in a café on Saturdays. She has learned to talk to different people and to stay calm when somebody is rude. Secondly, students who earn their own money usually spend it more carefully, because they know how hard it was to get.\n\nOn the other hand, a job can become a problem. If students work every evening, they are tired in class and their marks get worse. Some of them even give up sport and friends.\n\nTo sum up, I believe that a part-time job helps young people to become independent. However, studying should come first, so eight or ten hours a week is enough.",
        },
      },
    ],
  },
];

export const EXAM_POINTS = 70;
export const EXAM_MINUTES = 150;

export const examClip = (task: ExamTask) => (task.script ? clip(task.script, "GB", "narrator") : undefined);
export const findTask = (paper: string, n: number) => EXAM_PAPERS.find((p) => p.id === paper)?.tasks.find((t) => t.n === n);
/** What the learner picks from, in an order that does not give the answer away. */
export const optionsOf = (task: ExamTask, item: ExamItem) => (item.options ? [...item.options].sort((a, b) => a.localeCompare(b, "en")) : task.bank!);
