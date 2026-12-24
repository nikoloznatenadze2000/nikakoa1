import type { Accent, Cefr } from "../src/generated/prisma/enums";
import { clip, type Clip } from "./audio";

/**
 * Conversations that branch: what the learner says decides what happens next.
 * Every wrong reply is a mistake Georgian speakers really make, and says how to put it right.
 */
export interface SceneReply {
  en: string;
  ka: string;
  /** The step this reply leads to. Without one the reply does not work, and `note` says why. */
  next?: string;
  note?: string;
}

export interface SceneStep {
  en: string;
  ka: string;
  /** Empty when the conversation ends here. */
  replies: SceneReply[];
}

export interface Scene {
  id: string;
  emoji: string;
  cefr: Cefr;
  titleKa: string;
  /** What the learner has come for. */
  taskKa: string;
  partnerKa: string;
  /** The conversation begins at "start". */
  steps: Record<string, SceneStep>;
}

const go = (next: string, en: string, ka: string): SceneReply => ({ en, ka, next });
const no = (en: string, ka: string, note: string): SceneReply => ({ en, ka, note });
const say = (en: string, ka: string, ...replies: SceneReply[]): SceneStep => ({ en, ka, replies });

export const SCENES: Scene[] = [
  {
    id: "cafe", emoji: "☕", cefr: "A1", titleKa: "კაფეში", partnerKa: "მიმტანი", taskKa: "შეუკვეთე რამე და გადაიხადე.",
    steps: {
      start: say("Good morning! What can I get you?", "დილა მშვიდობისა! რას მიირთმევთ?",
        go("coffee", "I'd like a coffee, please.", "ყავას დავლევდი, თუ შეიძლება."),
        go("menu", "Could I see the menu, please?", "შეიძლება მენიუ ვნახო?"),
        no("Give me coffee.", "მომეცი ყავა.", "გაგიგებენ, მაგრამ უხეშად ჟღერს. შეკვეთისას თქვი: I'd like a coffee, please.")),
      menu: say("Of course, here you are. The apple cake is very good today.", "რა თქმა უნდა, ინებეთ. დღეს ვაშლის ნამცხვარი ძალიან კარგია.",
        go("cake", "I'll have the apple cake and a tea, please.", "ვაშლის ნამცხვარს და ჩაის ავიღებ."),
        go("coffee", "Just a coffee, please.", "მხოლოდ ყავა, თუ შეიძლება."),
        no("I take apple cake.", "ვიღებ ვაშლის ნამცხვარს.", "შეკვეთისას ამბობენ I'll have, cake-ს კი აქ the სჭირდება: I'll have the apple cake.")),
      coffee: say("With milk or without?", "რძით თუ ურძეოდ?",
        go("where", "With milk, please.", "რძით, თუ შეიძლება."),
        go("where", "No milk, thank you.", "რძის გარეშე, გმადლობთ."),
        no("Yes, please.", "დიახ, თუ შეიძლება.", "კითხვა „ან ერთი, ან მეორე“ იყო. აირჩიე: With milk, please. ან No milk, thank you.")),
      cake: say("Good choice! Would you like the cake warm?", "კარგი არჩევანია! ნამცხვარი თბილი გნებავთ?",
        go("where", "Yes, please.", "დიახ, თუ შეიძლება."),
        go("where", "No, thanks. Cold is fine.", "არა, გმადლობთ. ცივიც კარგია."),
        no("Yes, I like.", "დიახ, მომწონს.", "Would you like…? შეთავაზებაა და პასუხია Yes, please. თანაც like მარტო არ გამოიყენება: I like it.")),
      where: say("Is that for here or to take away?", "აქ მიირთმევთ თუ წაიღებთ?",
        go("pay", "For here, please.", "აქ, თუ შეიძლება."),
        go("price", "To take away, please.", "წავიღებ."),
        no("I go home.", "სახლში მივდივარ.", "პასუხი აცდენილია. თუ თან მიგაქვს, თქვი: To take away, please. ამერიკაში: To go, please.")),
      pay: say("Great. You can pay now or when you leave.", "კარგი. შეგიძლიათ ახლა გადაიხადოთ ან წასვლისას.",
        go("price", "I'll pay now. How much is it?", "ახლა გადავიხდი. რა ღირს?"),
        go("endStay", "I'll pay when I leave, thanks.", "წასვლისას გადავიხდი, გმადლობთ."),
        no("How much it costs?", "რა ღირს?", "კითხვაში does გჭირდება: How much does it cost? უფრო მოკლედ: How much is it?")),
      price: say("It's four pounds fifty. Cash or card?", "ოთხი ფუნტი და ორმოცდაათი პენსი. ნაღდით თუ ბარათით?",
        go("endPaid", "Card, please.", "ბარათით."),
        go("endPaid", "Cash. Here you are.", "ნაღდით. ინებეთ."),
        no("With the card of bank.", "ბანკის ბარათით.", "სიტყვასიტყვითი თარგმანია. ინგლისურად მოკლედ ამბობენ: Card, please.")),
      endPaid: say("Thank you! Have a lovely day.", "გმადლობთ! კარგ დღეს გისურვებთ."),
      endStay: say("Of course. Take a seat and I'll bring it over.", "რა თქმა უნდა. დაბრძანდით და მოგიტანთ."),
    },
  },
  {
    id: "airport", emoji: "✈️", cefr: "A2", titleKa: "აეროპორტში", partnerKa: "რეგისტრაციის თანამშრომელი", taskKa: "გაიარე რეგისტრაცია და იპოვე შენი გასასვლელი.",
    steps: {
      start: say("Good afternoon. May I see your passport, please?", "გამარჯობა. შეიძლება თქვენი პასპორტი ვნახო?",
        go("bags", "Here you are.", "ინებეთ."),
        go("bags", "Sure, just a moment. Here it is.", "დიახ, ერთი წუთით. აი, ისიც."),
        no("Take.", "აიღე.", "უხეშად ჟღერს. როცა რამეს აწვდი, თქვი: Here you are.")),
      bags: say("Thank you. Are you checking any bags today?", "გმადლობთ. ბარგს აბარებთ?",
        go("heavy", "Yes, one suitcase.", "დიახ, ერთ ჩემოდანს."),
        go("seat", "No, only hand luggage.", "არა, მხოლოდ ხელბარგი მაქვს."),
        no("Yes, I have one luggage.", "დიახ, ერთი ბარგი მაქვს.", "luggage უთვლადი სახელია და one-ს ვერ დაურთავ. თქვი: one suitcase ან one piece of luggage.")),
      heavy: say("Please put it on the scale. I'm afraid it's three kilos over the limit.", "სასწორზე დადგით, გთხოვთ. სამწუხაროდ, ლიმიტს სამი კილოთი აჭარბებს.",
        go("repack", "Can I take some things out?", "შეიძლება რამდენიმე ნივთი ამოვიღო?"),
        go("fee", "How much do I have to pay?", "რამდენი უნდა გადავიხადო?"),
        no("It's not my problem.", "ეს ჩემი პრობლემა არ არის.", "ასე კამათი დაიწყება. ჰკითხე თავაზიანად: Is there anything I can do?")),
      repack: say("Of course, take your time. Perfect, now it's under the limit.", "რა თქმა უნდა, ნუ იჩქარებთ. შესანიშნავია, ახლა ლიმიტშია.",
        go("seat", "Great, thank you.", "ძალიან კარგი, გმადლობთ."),
        go("seat", "Sorry for the wait.", "ბოდიში, რომ გალოდინეთ."),
        no("Sorry that you waited me.", "ბოდიში, რომ მელოდეთ.", "wait-ს for სჭირდება: You waited for me. უფრო ბუნებრივია: Sorry for the wait.")),
      fee: say("It's thirty euros. You can pay by card here.", "ოცდაათი ევრო. აქვე შეგიძლიათ ბარათით გადაიხადოთ.",
        go("seat", "OK, I'll pay by card.", "კარგი, ბარათით გადავიხდი."),
        go("repack", "That's a lot. I'd rather take something out.", "ბევრია. მირჩევნია რამე ამოვიღო."),
        no("I am agree.", "თანახმა ვარ.", "agree ზმნაა და am არ სჭირდება: I agree. აქ უბრალოდ თქვი: OK.")),
      seat: say("Would you like a window seat or an aisle seat?", "ფანჯარასთან გნებავთ ადგილი თუ გასასვლელთან?",
        go("gate", "A window seat, please.", "ფანჯარასთან, თუ შეიძლება."),
        go("gate", "An aisle seat, if possible.", "გასასვლელთან, თუ შესაძლებელია."),
        no("I want near window.", "ფანჯარასთან მინდა.", "I want მოთხოვნას ჰგავს, window-ს კი არტიკლი აკლია. თქვი: A window seat, please.")),
      gate: say("Here is your boarding pass. Boarding starts at ten forty at gate twelve.", "აი, თქვენი ჩასხდომის ბარათი. ჩასხდომა 10:40-ზე იწყება, მეთორმეტე გასასვლელთან.",
        go("late", "Is the flight on time?", "რეისი დროულად გადის?"),
        go("endGate", "Thank you. Where is gate twelve?", "გმადლობთ. სად არის მეთორმეტე გასასვლელი?"),
        no("Where gate twelve is?", "სად არის მეთორმეტე გასასვლელი?", "კითხვაში is წინ გადადის: Where is gate twelve?")),
      late: say("There's a short delay, about twenty minutes.", "ცოტათი იგვიანებს, დაახლოებით ოცი წუთით.",
        go("endWait", "OK. Where can I wait?", "კარგი. სად შემიძლია დაველოდო?"),
        go("endThanks", "No problem. Thanks for telling me.", "არა უშავს. გმადლობთ, რომ მითხარით."),
        no("Why it is late?", "რატომ იგვიანებს?", "კითხვაში is წინ გადადის: Why is it late?")),
      endGate: say("Go through security, then turn left. Have a good flight!", "გაიარეთ უსაფრთხოების შემოწმება, მერე მარცხნივ. კარგ ფრენას გისურვებთ!"),
      endWait: say("There's a café next to the gate. Have a good flight!", "გასასვლელთან კაფეა. კარგ ფრენას გისურვებთ!"),
      endThanks: say("You're welcome. Have a good flight!", "არაფრის. კარგ ფრენას გისურვებთ!"),
    },
  },
  {
    id: "doctor", emoji: "🩺", cefr: "A2", titleKa: "ექიმთან", partnerKa: "ექიმი", taskKa: "აუხსენი ექიმს, რა გაწუხებს.",
    steps: {
      start: say("Hello, come in. What seems to be the problem?", "გამარჯობა, მობრძანდით. რა გაწუხებთ?",
        go("throat", "I have a sore throat.", "ყელი მტკივა."),
        go("back", "My back hurts.", "ზურგი მტკივა."),
        no("Me hurts the throat.", "მე მტკივა ყელი.", "ქართულის სიტყვასიტყვითი თარგმანია. თქვი: My throat hurts. ან I have a sore throat.")),
      throat: say("I see. How long have you had it?", "გასაგებია. რამდენი ხანია?",
        go("fever", "For three days.", "სამი დღეა."),
        go("fever", "Since Monday.", "ორშაბათიდან."),
        no("Three days ago.", "სამი დღის წინ.", "ago ნიშნავს, როდის მოხდა რამე. როცა გეკითხებიან How long…?, თქვი: For three days.")),
      fever: say("Do you have a fever?", "სიცხე გაქვთ?",
        go("rest", "Yes, thirty-eight degrees.", "დიახ, ოცდათვრამეტი გრადუსი."),
        go("mild", "No, I don't think so.", "არა მგონია."),
        no("Yes, I have temperature.", "დიახ, სიცხე მაქვს.", "აქ არტიკლი აუცილებელია: I have a temperature. ან I have a fever.")),
      rest: say("You should rest and drink plenty of water. Are you allergic to any medicine?", "დაისვენეთ და ბევრი წყალი დალიეთ. რომელიმე წამალზე ალერგია ხომ არ გაქვთ?",
        go("endMedicine", "No, I'm not.", "არა, არ მაქვს."),
        go("endAllergy", "Yes, to penicillin.", "დიახ, პენიცილინზე."),
        no("No, I haven't.", "არა, არ მაქვს.", "კითხვა Are you…-თი იწყებოდა, ამიტომ პასუხიც იმავე ზმნითაა: No, I'm not.")),
      mild: say("That's good. Warm drinks will help. Come back if it gets worse.", "ეს კარგია. თბილი სასმელი გიშველით. თუ გაგიუარესდებათ, კიდევ მოდით.",
        go("endHome", "Should I stay at home?", "სახლში უნდა დავრჩე?"),
        go("endMild", "I will. Thank you, doctor.", "აუცილებლად. გმადლობთ, ექიმო."),
        no("If it will get worse, I'll come.", "თუ გამიუარესდება, მოვალ.", "if-ის შემდეგ will არ გამოიყენება: If it gets worse, I'll come back.")),
      back: say("When did it start?", "როდის დაიწყო?",
        go("backAdvice", "Two days ago, after I carried some heavy boxes.", "ორი დღის წინ, მძიმე ყუთები რომ ვატარე."),
        go("backAdvice", "It started yesterday.", "გუშინ დაიწყო."),
        no("It has started yesterday.", "გუშინ დაიწყო.", "yesterday დასრულებული დროა, ამიტომ Past Simple გჭირდება: It started yesterday.")),
      backAdvice: say("Don't lift anything heavy this week. Do you need a note for work?", "ამ კვირაში მძიმე არაფერი აწიოთ. სამსახურისთვის ცნობა გჭირდებათ?",
        go("endNote", "Yes, please.", "დიახ, თუ შეიძლება."),
        go("endBack", "No, thanks. I work from home.", "არა, გმადლობთ. სახლიდან ვმუშაობ."),
        no("Yes, I need note.", "დიახ, ცნობა მჭირდება.", "ერთ საგანზე a გჭირდება: Yes, I need a note.")),
      endMedicine: say("Good. Take this prescription to the pharmacy. Get well soon!", "კარგი. ეს რეცეპტი აფთიაქში მიიტანეთ. მალე გამოჯანმრთელდით!"),
      endAllergy: say("Thank you for telling me. I'll write down something else. Get well soon!", "გმადლობთ, რომ მითხარით. სხვა რამეს გამოგიწერთ. მალე გამოჯანმრთელდით!"),
      endHome: say("Yes, for a day or two. Get well soon!", "დიახ, ერთი ან ორი დღე. მალე გამოჯანმრთელდით!"),
      endMild: say("You're welcome. Take care!", "არაფრის. თავს გაუფრთხილდით!"),
      endNote: say("Here you are. Take care of your back!", "ინებეთ. ზურგს გაუფრთხილდით!"),
      endBack: say("Good. Take short breaks and move a little. Take care!", "კარგი. ხანდახან შეისვენეთ და ცოტა იმოძრავეთ. თავს გაუფრთხილდით!"),
    },
  },
  {
    id: "interview", emoji: "💼", cefr: "B1", titleKa: "გასაუბრება", partnerKa: "დამსაქმებელი", taskKa: "მოუყევი შენზე და დატოვე კარგი შთაბეჭდილება.",
    steps: {
      start: say("Thanks for coming in. Could you tell me a little about yourself?", "გმადლობთ, რომ მობრძანდით. ცოტას მომიყვებით თქვენზე?",
        go("job", "I've worked in sales for three years.", "სამი წელია გაყიდვებში ვმუშაობ."),
        go("student", "I've just finished university, and I'm looking for my first job.", "ახლახან დავამთავრე უნივერსიტეტი და პირველ სამსახურს ვეძებ."),
        no("I have 25 years.", "25 წლის ვარ.", "ასაკზე have არ ითქმის: I'm 25. გასაუბრებაზე კი სჯობს, გამოცდილებით ან სწავლით დაიწყო.")),
      job: say("What do you enjoy most about that job?", "ყველაზე მეტად რა მოგწონთ ამ სამუშაოში?",
        go("weakness", "Talking to customers and solving their problems.", "მომხმარებლებთან ურთიერთობა და მათი პრობლემების მოგვარება."),
        go("weakness", "Working in a team and reaching our targets.", "გუნდში მუშაობა და მიზნების მიღწევა."),
        no("I enjoy to talk with people.", "ხალხთან ლაპარაკი მომწონს.", "enjoy-ს შემდეგ -ing ფორმა მოდის: I enjoy talking to people.")),
      student: say("Congratulations! What experience did you get as a student?", "გილოცავთ! სტუდენტობისას რა გამოცდილება მიიღეთ?",
        go("weakness", "I did a summer internship at a bank.", "ზაფხულში ბანკში სტაჟირება გავიარე."),
        go("weakness", "I organised events for our student club.", "ჩვენი სტუდენტური კლუბისთვის ღონისძიებებს ვაწყობდი."),
        no("I made experience in a bank.", "ბანკში გამოცდილება მივიღე.", "გამოცდილებაზე make არ ითქმის: I got some experience in a bank.")),
      weakness: say("What would you say is your biggest weakness?", "რას იტყოდით, რა არის თქვენი მთავარი სისუსტე?",
        go("when", "I used to say yes to everything, but now I plan my time better.", "ადრე ყველაფერზე თანხმობას ვამბობდი, ახლა კი დროს უკეთ ვგეგმავ."),
        go("when", "I get nervous when I speak in public, so I'm taking a course.", "საჯაროდ ლაპარაკისას ვნერვიულობ, ამიტომ კურსზე დავდივარ."),
        no("I don't have any weaknesses.", "სისუსტეები არ მაქვს.", "გრამატიკა სწორია, მაგრამ პასუხი გულწრფელად არ ჟღერს. დაასახელე პატარა სისუსტე და თქვი, როგორ ებრძვი.")),
      when: say("Good answer. When could you start?", "კარგი პასუხია. როდის შეძლებდით დაწყებას?",
        go("questions", "I could start next Monday.", "მომავალი ორშაბათიდან შემიძლია დავიწყო."),
        go("questions", "I'd need about two weeks.", "დაახლოებით ორი კვირა დამჭირდება."),
        no("I can to start tomorrow.", "ხვალ შემიძლია დავიწყო.", "can-ის შემდეგ to არ გამოიყენება: I can start tomorrow.")),
      questions: say("Great. Do you have any questions for us?", "შესანიშნავია. ჩვენთან კითხვები ხომ არ გაქვთ?",
        go("endDay", "Yes. What does a typical day look like?", "დიახ. როგორია ჩვეულებრივი სამუშაო დღე?"),
        go("endSteps", "Yes. What are the next steps?", "დიახ. რა არის შემდეგი ეტაპი?"),
        no("No, everything is clear.", "არა, ყველაფერი გასაგებია.", "შეცდომა არ არის, მაგრამ ისე ჩანს, თითქოს არ გაინტერესებს. ერთი კითხვა ყოველთვის მოამზადე: What are the next steps?")),
      endDay: say("Calls in the morning and meetings after lunch. We'll be in touch. Thank you!", "დილით ზარები, შუადღის შემდეგ შეხვედრები. დაგიკავშირდებით. გმადლობთ!"),
      endSteps: say("We'll call you by Friday. It was nice to meet you!", "პარასკევამდე დაგირეკავთ. სასიამოვნო იყო თქვენი გაცნობა!"),
    },
  },
];

/** A recording for every line worth hearing: the partner in a man's voice, the learner's good replies in a woman's. */
export function sceneClips(scene: Scene, accent: Accent): Record<string, Clip> {
  const steps = Object.values(scene.steps);
  return Object.fromEntries([
    ...steps.map((s) => [s.en, clip(`Partner: ${s.en}`, accent)] as const),
    ...steps.flatMap((s) => s.replies.filter((r) => r.next).map((r) => [r.en, clip(r.en, accent)] as const)),
  ]);
}
