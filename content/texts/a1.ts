import type { ReadingContent } from "../types";

export const A1_TEXTS: ReadingContent[] = [
  {
    slug: "my-family", kind: "STORY", cefr: "A1", en: "My family", ka: "ჩემი ოჯახი",
    body: `My name is Salome. I am ten years old. I live in Rustavi with my family.

My mother is a doctor. She works in a big hospital. My father is a driver. He drives a yellow bus. I have one brother. His name is Luka, and he is four.

My grandmother lives with us too. She cooks very well. On Sundays we all sit in the kitchen, eat khachapuri and talk.`,
    bodyKa: `მე სალომე მქვია. ათი წლის ვარ. რუსთავში ჩემს ოჯახთან ერთად ვცხოვრობ.

დედაჩემი ექიმია. ის დიდ საავადმყოფოში მუშაობს. მამაჩემი მძღოლია. ის ყვითელ ავტობუსს მართავს. ერთი ძმა მყავს. მას ლუკა ჰქვია და ოთხი წლისაა.

ბებიაჩემიც ჩვენთან ცხოვრობს. ის ძალიან გემრიელად ამზადებს. კვირაობით ყველანი სამზარეულოში ვსხდებით, ხაჭაპურს ვჭამთ და ვსაუბრობთ.`,
    grammar: "ზმნა **to be**: *I **am** ten, he **is** four*. ასაკზე ინგლისურად ვამბობთ *I **am** ten*, არა *I have ten*. კუთვნილება: ***my** mother, **his** name*.",
    questions: [["How old is Salome?", "ten", "four", "twelve", "I am ten years old."], ["What is her father's job?", "He is a driver.", "He is a doctor.", "He is a cook.", "My father is a driver."], ["What does the family do on Sundays?", "They eat and talk together.", "They go to the hospital.", "They take a bus.", "On Sundays we all sit in the kitchen, eat khachapuri and talk."]],
    words: ["mother", "father", "brother", "grandmother", "doctor", "driver"],
  },
  {
    slug: "a-day-with-nino", kind: "STORY", cefr: "A1", en: "Nino's day", ka: "ნინოს დღე",
    body: `Nino wakes up at seven o'clock. She takes a shower and has breakfast. She always drinks green tea and eats an egg.

At half past eight she goes to work. She walks because the office is near. She works on a computer and talks to customers on the phone.

She finishes work at six. In the evening she goes to the gym or meets her friends. She never watches TV. At eleven she reads a book in bed, and then she sleeps.`,
    bodyKa: `ნინო შვიდ საათზე იღვიძებს. შხაპს იღებს და საუზმობს. ის ყოველთვის მწვანე ჩაის სვამს და კვერცხს ჭამს.

ცხრის ნახევარზე სამსახურში მიდის. ფეხით დადის, რადგან ოფისი ახლოსაა. ის კომპიუტერთან მუშაობს და მომხმარებლებს ტელეფონით ესაუბრება.

მუშაობას ექვსზე ამთავრებს. საღამოს სპორტდარბაზში მიდის ან მეგობრებს ხვდება. ტელევიზორს არასოდეს უყურებს. თერთმეტზე საწოლში წიგნს კითხულობს და შემდეგ იძინებს.`,
    grammar: "**always** და **never** ძირითადი ზმნის წინ დგას: *She **always** drinks, she **never** watches*. *never*-თან მეორე უარყოფა აღარ გვჭირდება. საათთან ვიყენებთ **at**-ს: *at seven*.",
    questions: [["How does Nino go to work?", "She walks.", "She takes a bus.", "She drives.", "She walks because the office is near."], ["When does she finish work?", "at six", "at seven", "at half past eight", "She finishes work at six."], ["What does she never do?", "watch TV", "drink tea", "read books", "She never watches TV."]],
    words: ["wake up", "breakfast", "shower", "office", "always", "never", "evening"],
  },
  {
    slug: "at-the-cafe", kind: "DIALOGUE", cefr: "A1", en: "At the café", ka: "კაფეში",
    body: `Waiter: Good morning! What would you like?

Ana: Good morning. A coffee with milk, please.

Waiter: Big or small?

Ana: Small, please. Do you have any cakes?

Waiter: Yes, we do. We have apple cake and chocolate cake.

Ana: I'd like some apple cake, please. How much is it?

Waiter: The coffee is five lari and the cake is seven. That's twelve lari.

Ana: Here you are. Can I sit near the window?

Waiter: Of course. Enjoy your breakfast!`,
    bodyKa: `მიმტანი: დილა მშვიდობისა! რას ინებებთ?

ანა: დილა მშვიდობისა. რძიანი ყავა, თუ შეიძლება.

მიმტანი: დიდი თუ პატარა?

ანა: პატარა, თუ შეიძლება. ნამცხვრები გაქვთ?

მიმტანი: დიახ, გვაქვს. გვაქვს ვაშლის ნამცხვარი და შოკოლადის ნამცხვარი.

ანა: ვაშლის ნამცხვარს ავიღებ, თუ შეიძლება. რა ღირს?

მიმტანი: ყავა ხუთი ლარია, ნამცხვარი კი შვიდი. სულ თორმეტი ლარი.

ანა: ინებეთ. შეიძლება ფანჯარასთან დავჯდე?

მიმტანი: რა თქმა უნდა. გემრიელად მიირთვით!`,
    grammar: "**I'd like** (= I would like) უფრო თავაზიანია, ვიდრე *I want*. კითხვაში ვიყენებთ **any**-ს: *Do you have **any** cakes?*, დადებით პასუხში კი **some**-ს: ***some** apple cake*.",
    questions: [["What does Ana drink?", "a small coffee with milk", "a big coffee", "tea", "A coffee with milk ... Small, please."], ["How much does Ana pay?", "twelve lari", "five lari", "seven lari", "That's twelve lari."], ["Where does she want to sit?", "near the window", "near the door", "in the garden", "Can I sit near the window?"]],
    words: ["coffee", "milk", "apple", "window", "enjoy", "breakfast"],
  },
  {
    slug: "my-new-flat", kind: "ARTICLE", cefr: "A1", en: "My new flat", ka: "ჩემი ახალი ბინა",
    body: `I have a new flat! It is on the third floor of an old house. It isn't big, but I love it.

There are two rooms, a kitchen and a bathroom. In my bedroom there is a bed, a desk and a lamp. There isn't a TV. The kitchen is small, but there is a big window. From the window I can see the river and an old bridge.

There are two problems. The street isn't quiet, and there is no lift. My bicycle is heavy!`,
    bodyKa: `ახალი ბინა მაქვს! ის ძველი სახლის მესამე სართულზეა. დიდი არ არის, მაგრამ ძალიან მიყვარს.

ორი ოთახია, სამზარეულო და აბაზანა. ჩემს საძინებელში საწოლი, საწერი მაგიდა და სანათი დგას. ტელევიზორი არ არის. სამზარეულო პატარაა, მაგრამ დიდი ფანჯარა აქვს. ფანჯრიდან მდინარესა და ძველ ხიდს ვხედავ.

ორი პრობლემაა. ქუჩა წყნარი არ არის და ლიფტი არ გვაქვს. ჩემი ველოსიპედი კი მძიმეა!`,
    grammar: "**There is / there are** ამბობს, რომ სადღაც რაღაც არის: ***There is** a bed* (ერთი), ***there are** two rooms* (ბევრი). უარყოფა: ***There isn't** a TV* ან *there is **no** lift*.",
    questions: [["Where is the flat?", "on the third floor", "on the first floor", "near a hospital", "It is on the third floor of an old house."], ["What can the writer see from the window?", "a river and a bridge", "a garden", "a school", "I can see the river and an old bridge."], ["What is one of the problems?", "There is no lift.", "There is no kitchen.", "The rooms are cold.", "ლიფტი არ არის და ველოსიპედი მძიმეა."]],
    words: ["house", "kitchen", "bed", "window", "quiet", "street", "bridge", "river", "bicycle"],
  },
  {
    slug: "snow-in-the-mountains", kind: "NEWS", cefr: "A1", en: "Snow in the mountains", ka: "თოვლი მთაში",
    body: `It is snowing in the mountains today. In Gudauri the snow is one metre deep, and it is minus ten degrees.

Many tourists are happy. They are skiing and taking photos. "The snow is beautiful," says a tourist from Poland. "My children don't want to go home!"

But the road is dangerous. Please drive slowly, wear warm clothes and take some water and food. Tomorrow it is sunny.`,
    bodyKa: `დღეს მთაში თოვს. გუდაურში თოვლის სიღრმე ერთი მეტრია და მინუს ათი გრადუსია.

ბევრი ტურისტი ბედნიერია. ისინი თხილამურებით სრიალებენ და ფოტოებს იღებენ. „თოვლი ულამაზესია, - ამბობს ტურისტი პოლონეთიდან. - ჩემს შვილებს სახლში წასვლა არ უნდათ!“

მაგრამ გზა საშიშია. გთხოვთ, ნელა იაროთ, თბილად ჩაიცვათ და თან წყალი და საკვები წაიღოთ. ხვალ მზიანი ამინდია.`,
    grammar: "**Present Continuous** აღწერს იმას, რაც ახლა ხდება: *It **is snowing**, they **are skiing***. ბრძანებითში ზმნა მარტო დგას: ***Drive** slowly, **wear** warm clothes*.",
    questions: [["How is the weather in Gudauri?", "cold and snowy", "warm and sunny", "rainy", "one metre deep ... minus ten degrees."], ["What are the tourists doing?", "skiing", "swimming", "driving home", "They are skiing and taking photos."], ["What is the problem?", "The road is dangerous.", "There is no snow.", "There are no hotels.", "But the road is dangerous."]],
    words: ["snow", "happy", "water", "tomorrow"],
  },
  {
    slug: "buying-a-coat", kind: "DIALOGUE", cefr: "A1", en: "Buying a coat", ka: "პალტოს ყიდვა",
    body: `Shop assistant: Hello. Can I help you?

Giorgi: Yes, please. I'm looking for a winter coat.

Shop assistant: What size are you?

Giorgi: Large, I think.

Shop assistant: How about this black coat? It's very warm.

Giorgi: It's nice, but I don't like black. Do you have it in blue?

Shop assistant: Yes, here you are. The mirror is on the left.

Giorgi: It's perfect! How much is it?

Shop assistant: It's two hundred lari.

Giorgi: Oh, that's expensive.

Shop assistant: Today it's half price. You pay one hundred.

Giorgi: Great! I'll take it.`,
    bodyKa: `გამყიდველი: გამარჯობა. შემიძლია დაგეხმაროთ?

გიორგი: დიახ, თუ შეიძლება. ზამთრის პალტოს ვეძებ.

გამყიდველი: რა ზომა გაცვიათ?

გიორგი: მგონი, დიდი.

გამყიდველი: ეს შავი პალტო როგორია? ძალიან თბილია.

გიორგი: კარგია, მაგრამ შავი არ მიყვარს. ლურჯი გაქვთ?

გამყიდველი: დიახ, ინებეთ. სარკე მარცხნივაა.

გიორგი: იდეალურია! რა ღირს?

გამყიდველი: ორასი ლარი.

გიორგი: ოჰ, ძვირია.

გამყიდველი: დღეს ნახევარ ფასადაა. ას ლარს გადაიხდით.

გიორგი: შესანიშნავია! ვიყიდი.`,
    grammar: "გადაწყვეტილებას, რომელსაც ლაპარაკის დროს ვიღებთ, **will** გამოხატავს: ***I'll take** it.* ფასს ვკითხულობთ ასე: ***How much** is it?*",
    questions: [["What does Giorgi want?", "a winter coat", "a hat", "black shoes", "I'm looking for a winter coat."], ["What colour does he choose?", "blue", "black", "yellow", "Do you have it in blue?"], ["How much does he pay?", "one hundred lari", "two hundred lari", "fifty lari", "ნახევარ ფასად: You pay one hundred."]],
    words: ["coat", "expensive", "left", "buy"],
  },
  {
    slug: "first-day-at-work", kind: "BUSINESS", cefr: "A1", en: "Your first day at work", ka: "შენი პირველი სამუშაო დღე",
    body: `Subject: Welcome to the team!

Hello Mariam,

Welcome to our company! Your first day is Monday, 5 May. We start work at nine o'clock.

Our office is at 12 Rose Street, next to the bank. Your desk is on the second floor. Please bring your passport.

You have lunch with the team at one o'clock. We go to a small restaurant, and the food is very good.

Do you have any questions? Call me or write to me.

See you on Monday!

David`,
    bodyKa: `თემა: კეთილი იყოს შენი მობრძანება გუნდში!

გამარჯობა, მარიამ,

კეთილი იყოს შენი მობრძანება ჩვენს კომპანიაში! შენი პირველი დღე ორშაბათი, 5 მაისია. მუშაობას ცხრა საათზე ვიწყებთ.

ჩვენი ოფისი ვარდების ქუჩის 12 ნომერშია, ბანკის გვერდით. შენი მაგიდა მეორე სართულზეა. გთხოვ, პასპორტი წამოიღო.

პირველ საათზე გუნდთან ერთად სადილობ. პატარა რესტორანში დავდივართ და საჭმელი ძალიან კარგია.

კითხვები გაქვს? დამირეკე ან მომწერე.

ორშაბათამდე!

დავითი`,
    grammar: "დროის წინდებულები: **on** დღესთან (***on** Monday*), **at** საათთან (***at** nine o'clock*). ადგილი: ***next to** the bank, **on** the second floor*.",
    questions: [["When does Mariam start?", "on Monday", "on Friday", "tomorrow", "Your first day is Monday, 5 May."], ["Where is the office?", "next to the bank", "next to the station", "in a restaurant", "at 12 Rose Street, next to the bank."], ["What does she need to bring?", "her passport", "her lunch", "a computer", "Please bring your passport."]],
    words: ["office", "bank", "work", "passport"],
  },
  {
    slug: "lion-and-mouse", kind: "STORY", cefr: "A1", en: "The lion and the mouse", ka: "ლომი და თაგვი",
    body: `A big lion is sleeping under a tree. A little mouse runs over his nose. The lion wakes up and catches the mouse.

"Please don't eat me!" says the mouse. "One day I can help you." The lion laughs. "You? You are very small!" But he isn't hungry, and he opens his hand.

The next week the lion walks into a net. He can't move. He is afraid, and he cries for help. The mouse hears him. She comes and cuts the net with her teeth.

"Thank you," says the lion. "Now I know. Small friends can be great friends."

(A fable by Aesop)`,
    bodyKa: `დიდ ლომს ხის ქვეშ სძინავს. პატარა თაგვი მის ცხვირზე გადაირბენს. ლომი იღვიძებს და თაგვს იჭერს.

„გთხოვ, არ შემჭამო!“ - ამბობს თაგვი. „ერთ დღეს შეიძლება დაგეხმარო“. ლომი იცინის. „შენ? შენ ხომ ძალიან პატარა ხარ!“ მაგრამ მას არ შია და თათს ხსნის.

შემდეგ კვირას ლომი ბადეში ებმება. მოძრაობა არ შეუძლია. ეშინია და შველას ითხოვს. თაგვს მისი ხმა ესმის. ის მოდის და ბადეს კბილებით ჭრის.

„გმადლობ, - ამბობს ლომი. - ახლა ვიცი. პატარა მეგობრები შეიძლება დიდი მეგობრები იყვნენ“.

(ეზოპეს იგავი)`,
    grammar: "**can / can't**-ის შემდეგ ზმნა უცვლელია: *I **can help** you, he **can't move***. აკრძალვა ან თხოვნა: ***Don't eat** me!*",
    questions: [["Why does the lion laugh?", "The mouse is very small.", "The mouse is funny.", "He is happy.", "You are very small!"], ["What happens to the lion?", "He walks into a net.", "He loses his teeth.", "He sleeps for a week.", "The next week the lion walks into a net."], ["How does the mouse help?", "She cuts the net.", "She brings food.", "She calls a man.", "She comes and cuts the net with her teeth."]],
    words: ["sleep", "friend", "hungry", "wake up"],
  },
];
